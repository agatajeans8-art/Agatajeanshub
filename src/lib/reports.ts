import 'server-only';
import { createClient } from '@/lib/supabase/server';
import { localDayEndExclusiveUTC, localDayStartUTC, formatDateTimeBR } from '@/lib/dates';
import { CHANNEL_LABELS, ORIGIN_LABELS, PAYMENT_LABELS, SHIPPING_LABELS } from '@/lib/labels';
import { STATUS_LABELS, type OrderStatus } from '@/lib/orders';
import { MOVEMENT_LABELS, type MovementType } from '@/lib/stock';
import { SEGMENT_LABELS, type RfmSegment } from '@/lib/rfm';
import type { Permission } from '@/lib/roles';

export type Cell = string | number | null;
export interface Report {
  title: string;
  columns: { key: string; label: string; money?: boolean }[];
  rows: Record<string, Cell>[];
}

export const REPORTS: Record<string, { label: string; description: string; perm: Permission }> = {
  vendas: {
    label: 'Vendas',
    description: 'Pedidos pagos com cliente, canal, vendedora, valores e pagamento.',
    perm: 'reports',
  },
  itens: { label: 'Itens vendidos', description: 'Peças vendidas por REF, cor e tamanho.', perm: 'reports' },
  produtos: {
    label: 'Produtos',
    description: 'Desempenho por REF: vendas 30/90 dias, estoque, giro e cobertura.',
    perm: 'reports',
  },
  estoque: {
    label: 'Estoque',
    description: 'Saldo físico, reservado e disponível por variação.',
    perm: 'reports',
  },
  movimentacoes: {
    label: 'Movimentações',
    description: 'Ledger de entradas e saídas do período.',
    perm: 'reports',
  },
  clientes: {
    label: 'Clientes e RFM',
    description: 'Carteira com segmento RFM, valor e última compra.',
    perm: 'reports',
  },
  comissoes: { label: 'Comissões', description: 'Comissão por vendedora e pedido pago.', perm: 'reports' },
  meta: {
    label: 'Eventos do Meta',
    description: 'Fila da Conversions API com status e erros.',
    perm: 'reports',
  },
};

const c = (v: unknown) => Number(v ?? 0) / 100;

export async function buildReport(tipo: string, from: string, to: string): Promise<Report | null> {
  const supabase = await createClient();
  const start = localDayStartUTC(from);
  const end = localDayEndExclusiveUTC(to);
  switch (tipo) {
    case 'vendas': {
      const { data } = await supabase
        .from('orders')
        .select(
          'code, channel, status, origin, created_at, paid_at, subtotal_cents, discount_cents, shipping_cents, total_cents, items_count, commission_cents, shipping_type, tracking_code, customers(name, trade_name, document, city, state), profiles(full_name), payments(method, amount_cents, status)',
        )
        .gte('paid_at', start)
        .lt('paid_at', end)
        .order('paid_at')
        .limit(20000);
      return {
        title: 'Vendas',
        columns: [
          { key: 'pedido', label: 'Pedido' },
          { key: 'pago_em', label: 'Pago em' },
          { key: 'canal', label: 'Canal' },
          { key: 'status', label: 'Status' },
          { key: 'cliente', label: 'Cliente' },
          { key: 'documento', label: 'CPF/CNPJ' },
          { key: 'cidade', label: 'Cidade/UF' },
          { key: 'vendedora', label: 'Vendedora' },
          { key: 'origem', label: 'Origem' },
          { key: 'pecas', label: 'Peças' },
          { key: 'subtotal', label: 'Subtotal', money: true },
          { key: 'desconto', label: 'Desconto', money: true },
          { key: 'liquido', label: 'Valor vendido', money: true },
          { key: 'frete', label: 'Frete', money: true },
          { key: 'total', label: 'Total', money: true },
          { key: 'comissao', label: 'Comissão', money: true },
          { key: 'pagamento', label: 'Pagamento' },
          { key: 'envio', label: 'Envio' },
          { key: 'rastreio', label: 'Rastreio' },
        ],
        rows: (data ?? []).map((o) => {
          const cu = o.customers as unknown as {
            name: string;
            trade_name: string | null;
            document: string | null;
            city: string | null;
            state: string | null;
          } | null;
          return {
            pedido: o.code,
            pago_em: formatDateTimeBR(o.paid_at),
            canal: CHANNEL_LABELS[o.channel] ?? o.channel,
            status: STATUS_LABELS[o.status as OrderStatus],
            cliente: cu ? cu.trade_name || cu.name : 'Consumidor',
            documento: cu?.document ?? '',
            cidade: cu?.city ? `${cu.city}/${cu.state}` : '',
            vendedora: (o.profiles as unknown as { full_name: string } | null)?.full_name ?? '',
            origem: ORIGIN_LABELS[o.origin] ?? o.origin,
            pecas: o.items_count,
            subtotal: c(o.subtotal_cents),
            desconto: c(o.discount_cents),
            liquido: c(Number(o.subtotal_cents) - Number(o.discount_cents)),
            frete: c(o.shipping_cents),
            total: c(o.total_cents),
            comissao: c(o.commission_cents),
            pagamento: (o.payments ?? [])
              .filter((p) => p.status === 'confirmado')
              .map((p) => `${PAYMENT_LABELS[p.method] ?? p.method} ${c(p.amount_cents).toFixed(2)}`)
              .join(' + '),
            envio: o.shipping_type ? (SHIPPING_LABELS[o.shipping_type] ?? o.shipping_type) : '',
            rastreio: o.tracking_code ?? '',
          };
        }),
      };
    }
    case 'itens': {
      const { data } = await supabase
        .from('v_sales_lines')
        .select('order_id, sale_date, channel, product_id, color, size, qty, net_cents, wash')
        .gte('paid_at', start)
        .lt('paid_at', end)
        .limit(50000);
      const { data: products } = await supabase.from('products').select('id, ref, name');
      const pm = new Map((products ?? []).map((p) => [p.id, p]));
      const agg = new Map<string, Record<string, Cell>>();
      for (const l of data ?? []) {
        const p = pm.get(l.product_id!);
        const k = `${p?.ref}|${l.color}|${l.size}`;
        const cur = agg.get(k) ?? {
          ref: p?.ref ?? '',
          produto: p?.name ?? '',
          cor: l.color,
          tamanho: l.size,
          pecas: 0,
          valor: 0,
          pedidos: 0,
        };
        cur.pecas = Number(cur.pecas) + Number(l.qty);
        cur.valor = Number(cur.valor) + c(l.net_cents);
        cur.pedidos = Number(cur.pedidos) + 1;
        agg.set(k, cur);
      }
      return {
        title: 'Itens vendidos',
        columns: [
          { key: 'ref', label: 'REF' },
          { key: 'produto', label: 'Produto' },
          { key: 'cor', label: 'Cor' },
          { key: 'tamanho', label: 'Tamanho' },
          { key: 'pecas', label: 'Peças' },
          { key: 'pedidos', label: 'Linhas de pedido' },
          { key: 'valor', label: 'Valor vendido', money: true },
        ],
        rows: [...agg.values()].sort((a, b) => Number(b.valor) - Number(a.valor)),
      };
    }
    case 'produtos': {
      const { data } = await supabase
        .from('v_product_performance')
        .select('*')
        .order('revenue_90d', { ascending: false });
      return {
        title: 'Produtos',
        columns: [
          { key: 'ref', label: 'REF' },
          { key: 'name', label: 'Produto' },
          { key: 'on_hand', label: 'Físico' },
          { key: 'reserved', label: 'Reservado' },
          { key: 'available', label: 'Disponível' },
          { key: 'qty_30d', label: 'Vendas 30d' },
          { key: 'qty_90d', label: 'Vendas 90d' },
          { key: 'revenue_90d', label: 'Faturamento 90d', money: true },
          { key: 'turnover_90d', label: 'Giro 90d' },
          { key: 'coverage_days', label: 'Cobertura (dias)' },
          { key: 'days_since_last_sale', label: 'Dias sem venda' },
        ],
        rows: (data ?? []).map(
          (p) => ({ ...p, revenue_90d: c(p.revenue_90d) }) as unknown as Record<string, Cell>,
        ),
      };
    }
    case 'estoque': {
      const { data } = await supabase
        .from('product_variants')
        .select(
          'sku, ean, color, size, min_stock, products(ref, name), stock_balances(on_hand, reserved, available)',
        )
        .order('sku')
        .limit(20000);
      return {
        title: 'Estoque',
        columns: [
          { key: 'sku', label: 'SKU' },
          { key: 'ean', label: 'EAN' },
          { key: 'ref', label: 'REF' },
          { key: 'produto', label: 'Produto' },
          { key: 'cor', label: 'Cor' },
          { key: 'tamanho', label: 'Tamanho' },
          { key: 'fisico', label: 'Físico' },
          { key: 'reservado', label: 'Reservado' },
          { key: 'disponivel', label: 'Disponível' },
          { key: 'minimo', label: 'Mínimo' },
        ],
        rows: (data ?? []).map((v) => {
          const b = (v.stock_balances as unknown as {
            on_hand: number;
            reserved: number;
            available: number;
          } | null) ?? { on_hand: 0, reserved: 0, available: 0 };
          const p = v.products as unknown as { ref: string; name: string };
          return {
            sku: v.sku,
            ean: v.ean,
            ref: p.ref,
            produto: p.name,
            cor: v.color,
            tamanho: v.size,
            fisico: b.on_hand,
            reservado: b.reserved,
            disponivel: b.available,
            minimo: v.min_stock,
          };
        }),
      };
    }
    case 'movimentacoes': {
      const { data } = await supabase
        .from('stock_movements')
        .select('created_at, type, qty, origin, reference, note, product_variants(sku), profiles(full_name)')
        .gte('created_at', start)
        .lt('created_at', end)
        .order('created_at')
        .limit(50000);
      return {
        title: 'Movimentações',
        columns: [
          { key: 'data', label: 'Data' },
          { key: 'tipo', label: 'Tipo' },
          { key: 'sku', label: 'SKU' },
          { key: 'qtd', label: 'Quantidade' },
          { key: 'origem', label: 'Origem' },
          { key: 'referencia', label: 'Referência' },
          { key: 'obs', label: 'Observação' },
          { key: 'usuario', label: 'Usuário' },
        ],
        rows: (data ?? []).map((m) => ({
          data: formatDateTimeBR(m.created_at),
          tipo: MOVEMENT_LABELS[m.type as MovementType],
          sku: (m.product_variants as unknown as { sku: string } | null)?.sku ?? '',
          qtd: m.qty,
          origem: m.origin,
          referencia: m.reference ?? '',
          obs: m.note ?? '',
          usuario: (m.profiles as unknown as { full_name: string } | null)?.full_name ?? '',
        })),
      };
    }
    case 'clientes': {
      const [{ data: cs }, { data: rfm }] = await Promise.all([
        supabase
          .from('customers')
          .select(
            'id, name, trade_name, document, whatsapp, email, city, state, origin, marketing_consent, created_at, profiles!customers_seller_id_fkey(full_name)',
          )
          .order('name')
          .limit(20000),
        supabase
          .from('v_rfm')
          .select(
            'customer_id, segment, r, f, m, recency_days, frequency, monetary_cents, lifetime_cents, last_order_at',
          ),
      ]);
      const rm = new Map((rfm ?? []).map((r) => [r.customer_id, r]));
      return {
        title: 'Clientes e RFM',
        columns: [
          { key: 'cliente', label: 'Cliente' },
          { key: 'razao', label: 'Nome / razão social' },
          { key: 'documento', label: 'CPF/CNPJ' },
          { key: 'whatsapp', label: 'WhatsApp' },
          { key: 'email', label: 'E-mail' },
          { key: 'cidade', label: 'Cidade' },
          { key: 'uf', label: 'UF' },
          { key: 'vendedora', label: 'Vendedora' },
          { key: 'origem', label: 'Origem' },
          { key: 'consentimento', label: 'LGPD' },
          { key: 'segmento', label: 'Segmento RFM' },
          { key: 'rfm', label: 'R F M' },
          { key: 'dias', label: 'Dias sem comprar' },
          { key: 'pedidos12', label: 'Pedidos 12m' },
          { key: 'valor12', label: 'Valor 12m', money: true },
          { key: 'total', label: 'Total comprado', money: true },
          { key: 'ultima', label: 'Última compra' },
        ],
        rows: (cs ?? []).map((x) => {
          const r = rm.get(x.id);
          return {
            cliente: x.trade_name || x.name,
            razao: x.name,
            documento: x.document ?? '',
            whatsapp: x.whatsapp ?? '',
            email: x.email ?? '',
            cidade: x.city ?? '',
            uf: x.state ?? '',
            vendedora: (x.profiles as unknown as { full_name: string } | null)?.full_name ?? '',
            origem: ORIGIN_LABELS[x.origin] ?? x.origin,
            consentimento: x.marketing_consent ? 'Sim' : 'Não',
            segmento: r ? SEGMENT_LABELS[r.segment as RfmSegment] : 'Sem compra',
            rfm: r ? `${r.r} ${r.f} ${r.m}` : '',
            dias: r?.recency_days ?? null,
            pedidos12: r?.frequency ?? 0,
            valor12: c(r?.monetary_cents),
            total: c(r?.lifetime_cents),
            ultima: r?.last_order_at ? formatDateTimeBR(r.last_order_at) : '',
          };
        }),
      };
    }
    case 'comissoes': {
      const { data } = await supabase
        .from('orders')
        .select(
          'code, paid_at, subtotal_cents, discount_cents, commission_rate_bps, commission_cents, profiles(full_name)',
        )
        .gte('paid_at', start)
        .lt('paid_at', end)
        .neq('status', 'cancelado')
        .gt('commission_cents', 0)
        .order('paid_at')
        .limit(20000);
      return {
        title: 'Comissões',
        columns: [
          { key: 'vendedora', label: 'Vendedora' },
          { key: 'pedido', label: 'Pedido' },
          { key: 'pago_em', label: 'Pago em' },
          { key: 'base', label: 'Base (mercadoria)', money: true },
          { key: 'taxa', label: 'Taxa %' },
          { key: 'comissao', label: 'Comissão', money: true },
        ],
        rows: (data ?? []).map((o) => ({
          vendedora: (o.profiles as unknown as { full_name: string } | null)?.full_name ?? '',
          pedido: o.code,
          pago_em: formatDateTimeBR(o.paid_at),
          base: c(Number(o.subtotal_cents) - Number(o.discount_cents)),
          taxa: o.commission_rate_bps / 100,
          comissao: c(o.commission_cents),
        })),
      };
    }
    case 'meta': {
      const { data } = await supabase
        .from('meta_events_queue')
        .select(
          'created_at, event_name, event_id, status, attempts, value_cents, last_error, sent_at, test_mode',
        )
        .gte('created_at', start)
        .lt('created_at', end)
        .order('created_at')
        .limit(50000);
      return {
        title: 'Eventos do Meta',
        columns: [
          { key: 'criado', label: 'Criado' },
          { key: 'evento', label: 'Evento' },
          { key: 'event_id', label: 'event_id' },
          { key: 'status', label: 'Status' },
          { key: 'tentativas', label: 'Tentativas' },
          { key: 'valor', label: 'Valor', money: true },
          { key: 'enviado', label: 'Enviado em' },
          { key: 'teste', label: 'Teste' },
          { key: 'erro', label: 'Erro' },
        ],
        rows: (data ?? []).map((e) => ({
          criado: formatDateTimeBR(e.created_at),
          evento: e.event_name,
          event_id: e.event_id,
          status: e.status,
          tentativas: e.attempts,
          valor: c(e.value_cents),
          enviado: e.sent_at ? formatDateTimeBR(e.sent_at) : '',
          teste: e.test_mode ? 'Sim' : 'Não',
          erro: e.last_error ?? '',
        })),
      };
    }
    default:
      return null;
  }
}

export function toCsv(r: Report): string {
  const esc = (v: Cell) => {
    if (v === null || v === undefined) return '';
    const s = typeof v === 'number' ? String(v).replace('.', ',') : String(v);
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const head = r.columns.map((col) => esc(col.label)).join(';');
  const body = r.rows.map((row) => r.columns.map((col) => esc(row[col.key] ?? null)).join(';')).join('\n');
  return '﻿' + head + '\n' + body; // BOM: Excel abre com acentos corretos
}

export async function toXlsx(r: Report): Promise<Buffer> {
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = 'AgataHub Jeans';
  const ws = wb.addWorksheet(r.title.slice(0, 31));
  ws.columns = r.columns.map((col) => ({
    header: col.label,
    key: col.key,
    width: Math.max(12, col.label.length + 4),
    style: col.money ? { numFmt: '"R$" #,##0.00' } : {},
  }));
  r.rows.forEach((row) => ws.addRow(row));
  ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F2442' } };
  ws.views = [{ state: 'frozen', ySplit: 1 }];
  return Buffer.from(await wb.xlsx.writeBuffer());
}
