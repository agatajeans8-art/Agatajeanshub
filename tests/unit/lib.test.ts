import { describe, expect, it } from 'vitest';
import { applyDiscountBps, formatBRL, formatPct, parseBRL, pctChange } from '@/lib/money';
import {
  addMonths,
  businessDaysIn,
  formatDateBR,
  presetRange,
  previousRange,
  resolveComparison,
  startOfWeek,
  toLocalDate,
} from '@/lib/dates';
import { ean13CheckDigit, ean13Modules, internalEan13, isValidEan13 } from '@/lib/barcode';
import { buildSku, compareSizes, slugCode, variantMatrix } from '@/lib/sku';
import {
  applyScan,
  canTransition,
  checkMinimumOrder,
  closedGridsByColor,
  commissionCents,
  orderTotals,
  pickingComplete,
  priceRefLines,
  type CartLine,
} from '@/lib/orders';
import { goalProgress, monthCommission, splitGoal } from '@/lib/goals';
import { computeRfm, fillMessage, ntile5, segmentFor } from '@/lib/rfm';
import { formatPhoneBR, orderSummaryText, toE164BR, waLink } from '@/lib/whatsapp';
import { formatDocument, isValidCNPJ, isValidCPF } from '@/lib/doc';
import { can, homeFor } from '@/lib/roles';

describe('money', () => {
  it('formata centavos em BRL', () => {
    expect(formatBRL(123456)).toBe('R$ 1.234,56');
    expect(formatBRL(0)).toBe('R$ 0,00');
    expect(formatBRL(-990)).toBe('-R$ 9,90');
  });
  it('faz parse de valores brasileiros', () => {
    expect(parseBRL('1.234,56')).toBe(123456);
    expect(parseBRL('R$ 89,9')).toBe(8990);
    expect(parseBRL('1234.5')).toBe(123450);
    expect(parseBRL('1.234')).toBe(123400);
    expect(parseBRL('abc')).toBeNull();
  });
  it('variação percentual e desconto', () => {
    expect(pctChange(110, 100)).toBeCloseTo(10);
    expect(pctChange(0, 0)).toBe(0);
    expect(pctChange(10, 0)).toBeNull();
    expect(formatPct(12.345)).toBe('+12,3%');
    expect(formatPct(-3)).toBe('-3,0%');
    expect(applyDiscountBps(10000, 500)).toBe(9500);
  });
});

describe('datas no fuso de São Paulo', () => {
  it('converte instante UTC para data local', () => {
    // 02:30 UTC = 23:30 do dia anterior em SP
    expect(toLocalDate(new Date('2026-12-02T02:30:00Z'))).toBe('2026-12-01');
    expect(toLocalDate(new Date('2026-12-02T03:30:00Z'))).toBe('2026-12-02');
  });
  it('presets e comparações justas', () => {
    const ref = '2026-12-02'; // quarta
    expect(presetRange('hoje', ref)).toEqual({ from: ref, to: ref });
    expect(presetRange('ontem', ref)).toEqual({ from: '2026-12-01', to: '2026-12-01' });
    expect(startOfWeek(ref)).toBe('2026-11-30');
    const semana = presetRange('semana', ref);
    expect(previousRange('semana', semana)).toEqual({ from: '2026-11-23', to: '2026-11-25' });
    const mes = presetRange('mes', '2026-03-31');
    expect(previousRange('mes', mes)).toEqual({ from: '2026-02-01', to: '2026-02-28' });
    expect(previousRange('mes_passado', presetRange('mes_passado', ref))).toEqual({
      from: '2026-10-01',
      to: '2026-10-31',
    });
    expect(resolveComparison('ano', presetRange('ano', ref), 'anterior')).toEqual({
      from: '2025-01-01',
      to: '2025-12-02',
    });
    expect(resolveComparison('custom', { from: '2026-11-10', to: '2026-11-19' }, 'anterior')).toEqual({
      from: '2026-10-31',
      to: '2026-11-09',
    });
    expect(resolveComparison('mes', mes, 'ano_anterior')).toEqual({ from: '2025-03-01', to: '2025-03-31' });
  });
  it('soma de meses respeita o fim do mês', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2024-01-31', 1)).toBe('2024-02-29');
  });
  it('dias úteis (seg–sáb, feriados)', () => {
    expect(businessDaysIn({ from: '2026-12-01', to: '2026-12-31' })).toBe(27);
    expect(
      businessDaysIn(
        { from: '2026-12-01', to: '2026-12-31' },
        { workingWeekdays: [1, 2, 3, 4, 5, 6], holidays: ['2026-12-25'] },
      ),
    ).toBe(26);
  });
  it('formata dd/mm/aaaa', () => {
    expect(formatDateBR('2026-12-02')).toBe('02/12/2026');
  });
});

describe('código de barras EAN-13', () => {
  it('dígito verificador', () => {
    expect(ean13CheckDigit('400638133393')).toBe(1);
    expect(isValidEan13('4006381333931')).toBe(true);
    expect(isValidEan13('4006381333930')).toBe(false);
  });
  it('EAN interno com prefixo 2 bate com o gerador SQL', () => {
    const e = internalEan13(1);
    expect(e).toBe('2000000000015');
    expect(isValidEan13(e)).toBe(true);
    expect(ean13Modules(e)).toHaveLength(95);
  });
});

describe('SKU e grade', () => {
  it('gera códigos curtos e únicos por lavagem', () => {
    expect(slugCode('Azul claro')).toBe('AZUC');
    expect(slugCode('Azul médio')).toBe('AZUM');
    expect(slugCode('Black')).toBe('BLAC');
    expect(buildSku('ag-1024', 'Azul claro', '38')).toBe('AG1024-AZUC-38');
    const m = variantMatrix('AG1', ['Azul claro', 'Black'], ['36', '38', '40']);
    expect(m).toHaveLength(6);
    expect(new Set(m.map((x) => x.sku)).size).toBe(6);
  });
  it('ordena tamanhos', () => {
    expect(['G', 'PP', 'M'].sort(compareSizes)).toEqual(['PP', 'M', 'G']);
    expect(['40', '36', '38'].sort(compareSizes)).toEqual(['36', '38', '40']);
  });
});

describe('pedidos de atacado', () => {
  const grid = ['36', '38', '40', '42', '44', '46'];
  const line = (color: string, size: string, qty: number): CartLine => ({
    product_id: 'p',
    variant_id: `${color}-${size}`,
    color,
    size,
    qty,
  });
  it('identifica grades fechadas por cor', () => {
    const lines = [
      ...grid.map((s) => line('Azul', s, 2)),
      ...grid.slice(0, 5).map((s) => line('Black', s, 1)),
    ];
    const m = closedGridsByColor(lines, grid);
    expect(m.get('Azul')).toBe(2);
    expect(m.get('Black')).toBe(0);
  });
  it('aplica desconto de grade fechada só nas peças da grade', () => {
    const lines = grid.map((s) => line('Azul', s, s === '38' ? 2 : 1));
    const priced = priceRefLines(
      { wholesale_price_cents: 10000, closed_grid_discount_bps: 500, grid_sizes: grid },
      lines,
    );
    const total = priced.reduce((s, l) => s + l.total_cents, 0);
    expect(total).toBe(6 * 9500 + 10000);
  });
  it('faixa de quantidade', () => {
    const lines = [line('Azul', '38', 12)];
    const priced = priceRefLines(
      {
        wholesale_price_cents: 10000,
        closed_grid_discount_bps: 0,
        grid_sizes: grid,
        tiers: [{ min_qty: 10, price_cents: 9000 }],
      },
      lines,
    );
    expect(priced[0]!.total_cents).toBe(12 * 9000);
  });
  it('pedido mínimo por peças ou valor', () => {
    expect(checkMinimumOrder({ min_pieces: 10, min_value_cents: 0, mode: 'any' }, 9, 100000).ok).toBe(false);
    expect(checkMinimumOrder({ min_pieces: 10, min_value_cents: 50000, mode: 'any' }, 9, 60000).ok).toBe(
      true,
    );
    expect(checkMinimumOrder({ min_pieces: 10, min_value_cents: 50000, mode: 'all' }, 12, 40000)).toEqual({
      ok: false,
      missingPieces: 0,
      missingValueCents: 10000,
    });
  });
  it('totais, comissão e transições', () => {
    const t = orderTotals([{ qty: 2, total_cents: 20000 }], 30000, 1500);
    expect(t.discount_cents).toBe(20000);
    expect(t.total_cents).toBe(1500);
    expect(commissionCents(100000, 300)).toBe(3000);
    expect(canTransition('pago', 'em_separacao')).toBe(true);
    expect(canTransition('rascunho', 'pago')).toBe(false);
    expect(canTransition('enviado', 'cancelado')).toBe(false);
    expect(canTransition('em_separacao', 'pago')).toBe(true);
  });
  it('conferência por bipagem', () => {
    let lines = [{ variant_id: 'a', ean: '2000000000015', sku: 'A', qty: 2, picked: 0 }];
    let r = applyScan(lines, '2000000000015');
    expect(r.result.kind).toBe('ok');
    lines = r.lines;
    r = applyScan(lines, '2000000000015');
    lines = r.lines;
    expect(pickingComplete(lines)).toBe(true);
    expect(applyScan(lines, '2000000000015').result.kind).toBe('excess');
    expect(applyScan(lines, '999').result.kind).toBe('not_in_order');
  });
});

describe('metas e comissão', () => {
  it('projeção pelo ritmo e meta diária necessária', () => {
    // dezembro/2026: 27 dias úteis (seg–sáb). Até 12/12 (sáb) = 11 dias úteis.
    const g = goalProgress(10_000_000, 4_400_000, '2026-12-12');
    expect(g.business_days_total).toBe(27);
    expect(g.business_days_elapsed).toBe(11);
    expect(g.business_days_left).toBe(16);
    expect(g.projection_cents).toBe(4_400_000 + 400_000 * 16);
    expect(g.on_track).toBe(true);
    expect(g.remaining_cents).toBe(5_600_000);
  });
  it('divide meta e calcula bônus', () => {
    expect(splitGoal(10_000_000, 3)).toEqual([3_333_334, 3_333_333, 3_333_333]);
    expect(
      monthCommission({ rate_bps: 300, goal_bonus_bps: 50, goal_bonus_fixed_cents: 0 }, 4_000_000, 3_333_333),
    ).toEqual({
      base_cents: 120_000,
      bonus_cents: 20_000,
      total_cents: 140_000,
      goal_hit: true,
    });
  });
});

describe('RFM', () => {
  it('ntile igual ao Postgres', () => {
    const m = ntile5(['a', 'b', 'c', 'd', 'e', 'f', 'g']);
    expect([...m.values()]).toEqual([1, 1, 2, 2, 3, 4, 5]);
  });
  it('segmentos principais', () => {
    expect(segmentFor(5, 5, 5)).toBe('campeoes');
    expect(segmentFor(5, 1, 1)).toBe('novos');
    expect(segmentFor(1, 5, 5)).toBe('nao_pode_perder');
    expect(segmentFor(1, 1, 1)).toBe('perdidos');
    expect(segmentFor(2, 4, 3)).toBe('em_risco');
  });
  it('calcula notas e mensagem', () => {
    const rows = computeRfm(
      Array.from({ length: 10 }, (_, i) => ({
        id: String(i),
        recency_days: i * 30,
        frequency: 10 - i,
        monetary_cents: (10 - i) * 1000,
      })),
    );
    expect(rows.find((r) => r.id === '0')!.segment).toBe('campeoes');
    expect(rows.find((r) => r.id === '9')!.segment).toBe('perdidos');
    expect(fillMessage('Oi, {nome}! Aqui é a {vendedora}.', { nome: 'Ana Paula', vendedora: 'Bia' })).toBe(
      'Oi, Ana! Aqui é a Bia.',
    );
  });
});

describe('WhatsApp e documentos', () => {
  it('normaliza telefone em E.164', () => {
    expect(toE164BR('(62) 99876-5432')).toBe('+5562998765432');
    expect(toE164BR('5562998765432')).toBe('+5562998765432');
    expect(toE164BR('123')).toBeNull();
    expect(formatPhoneBR('+5562998765432')).toBe('(62) 99876-5432');
    expect(waLink('62998765432', 'Oi')).toBe('https://wa.me/5562998765432?text=Oi');
  });
  it('resumo do pedido agrupa por REF e cor', () => {
    const t = orderSummaryText({
      code: '#1001',
      customerName: 'Boutique Bella',
      items: [
        { ref: 'AG1', name: 'Mom', color: 'Azul', size: '38', qty: 2, total_cents: 20000 },
        { ref: 'AG1', name: 'Mom', color: 'Azul', size: '40', qty: 1, total_cents: 10000 },
      ],
      subtotal_cents: 30000,
      discount_cents: 0,
      shipping_cents: 0,
      total_cents: 30000,
    });
    expect(t).toContain('AG1 Mom — Azul');
    expect(t).toContain('38×2  40×1  (3 pç) R$ 300,00');
    expect(t).toContain('*Total: R$ 300,00*');
  });
  it('valida CPF/CNPJ', () => {
    expect(isValidCPF('529.982.247-25')).toBe(true);
    expect(isValidCPF('111.111.111-11')).toBe(false);
    expect(isValidCNPJ('11.222.333/0001-81')).toBe(true);
    expect(formatDocument('11222333000181')).toBe('11.222.333/0001-81');
  });
});

describe('perfis', () => {
  it('permissões e rota inicial', () => {
    expect(can('vendedora', 'products.cost')).toBe(false);
    expect(can('caixa', 'margin')).toBe(false);
    expect(can('gerente', 'users')).toBe(false);
    expect(can('admin', 'margin')).toBe(true);
    expect(homeFor('vendedora')).toBe('/vendedora');
    expect(homeFor('caixa')).toBe('/pdv');
  });
});
