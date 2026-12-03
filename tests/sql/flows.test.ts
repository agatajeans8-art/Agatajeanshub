import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import { asUser, bootstrapStore, createTestDb, pgArray, type DemoIds } from './db';

let db: PGlite;
let ids: DemoIds;
const today = new Date(Date.now() - 3 * 3600_000).toISOString().slice(0, 10); // ≈ data em SP

async function q<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  return (await db.query<T>(sql, params)).rows;
}
async function one<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T> {
  const r = await q<T>(sql, params);
  return r[0]!;
}

function addDays(d: string, n: number): string {
  const dt = new Date(d + 'T12:00:00Z');
  dt.setUTCDate(dt.getUTCDate() + n);
  return dt.toISOString().slice(0, 10);
}

beforeAll(async () => {
  db = await createTestDb();
  ids = await bootstrapStore(db);
  const start = addDays(today, -40);
  await db.query(`select public.seed_demo_catalog($1, $2, $3::date)`, [ids.store, ids.stock, start]);
  await db.query(`select public.seed_demo_customers($1, $2::uuid[], 40, $3::date)`, [
    ids.store,
    pgArray(ids.sellers),
    start,
  ]);
  for (let d = start; d <= today; d = addDays(d, 1)) {
    await db.query(`select public.seed_demo_day($1, $2::date, $3::uuid[], $4, $5, $6::date)`, [
      ids.store,
      d,
      pgArray(ids.sellers),
      ids.cashier,
      ids.stock,
      today,
    ]);
  }
  await db.query(`select public.seed_demo_finish($1, $2::uuid[], $3::date, $4::date)`, [
    ids.store,
    pgArray(ids.sellers),
    start,
    today,
  ]);
}, 600_000);

afterAll(async () => db?.close());

describe('seed de demonstração', () => {
  it('gera catálogo, clientes e pedidos', async () => {
    const c = await one<{ products: number; variants: number; customers: number; orders: number }>(`
      select (select count(*)::int from products) products, (select count(*)::int from product_variants) variants,
             (select count(*)::int from customers) customers, (select count(*)::int from orders) orders`);
    expect(c.products).toBe(40);
    expect(c.variants).toBeGreaterThan(400);
    expect(c.customers).toBe(40);
    expect(c.orders).toBeGreaterThan(100);
  });

  it('saldo = soma do ledger e nunca negativo', async () => {
    const bad = await q(`
      select b.variant_id from stock_balances b
       where b.on_hand <> coalesce((select sum(qty) from stock_movements m where m.variant_id = b.variant_id), 0)
          or b.on_hand < 0`);
    expect(bad).toEqual([]);
  });

  it('reservado = soma dos itens de pedidos em aberto', async () => {
    const bad = await q(`
      select b.variant_id from stock_balances b
       where b.reserved <> coalesce((select sum(oi.qty) from order_items oi join orders o on o.id = oi.order_id
                                     where oi.variant_id = b.variant_id and o.status in ('rascunho','aguardando_pagamento')), 0)`);
    expect(bad).toEqual([]);
  });
});

describe('KPIs conferidos contra o seed', () => {
  it('valor vendido do painel = soma dos pedidos pagos no período (fuso SP)', async () => {
    const from = addDays(today, -30);
    const expected = await one<{ revenue: string; orders: number; pieces: number }>(
      `select coalesce(sum(subtotal_cents - discount_cents),0)::text revenue, count(*)::int orders, coalesce(sum(items_count),0)::int pieces
         from orders where paid_at is not null and status <> 'cancelado'
          and (paid_at at time zone 'America/Sao_Paulo')::date between $1::date and $2::date`,
      [from, today],
    );
    const k = await asUser(db, ids.admin, () =>
      one<{
        s: {
          current: { revenue_cents: number; orders: number; pieces: number; margin_cents: number | null };
        };
      }>(`select public.kpi_summary($1, $2::date, $3::date, $4::date, $5::date) s`, [
        ids.store,
        from,
        today,
        addDays(from, -31),
        addDays(from, -1),
      ]),
    );
    expect(String(k.s.current.revenue_cents)).toBe(expected.revenue);
    expect(k.s.current.orders).toBe(expected.orders);
    expect(k.s.current.pieces).toBe(expected.pieces);
    expect(k.s.current.margin_cents).not.toBeNull();
  });

  it('soma da série diária = KPI do período', async () => {
    const from = addDays(today, -14);
    const series = await asUser(db, ids.gerente, () =>
      q<{ revenue_cents: string }>(`select * from public.sales_series($1, $2::date, $3::date, 'day')`, [
        ids.store,
        from,
        today,
      ]),
    );
    const total = series.reduce((s, r) => s + Number(r.revenue_cents), 0);
    const k = await asUser(db, ids.gerente, () =>
      one<{ p: { revenue_cents: number; margin_cents: number | null } }>(
        `select public.kpi_period($1, $2::date, $3::date) p`,
        [ids.store, from, today],
      ),
    );
    expect(total).toBe(Number(k.p.revenue_cents));
    // gerente não vê margem
    expect(k.p.margin_cents).toBeNull();
  });

  it('vendedora só recebe os próprios números', async () => {
    const seller = ids.sellers[0]!;
    const from = addDays(today, -30);
    const own = await one<{ revenue: string }>(
      `select coalesce(sum(subtotal_cents - discount_cents),0)::text revenue from orders
        where seller_id = $1 and paid_at is not null and status <> 'cancelado'
          and (paid_at at time zone 'America/Sao_Paulo')::date between $2::date and $3::date`,
      [seller, from, today],
    );
    // mesmo pedindo outra vendedora, o escopo força a própria
    const k = await asUser(db, seller, () =>
      one<{ p: { revenue_cents: number; margin_cents: number | null } }>(
        `select public.kpi_period($1, $2::date, $3::date, $4) p`,
        [ids.store, from, today, ids.sellers[1]],
      ),
    );
    expect(String(k.p.revenue_cents)).toBe(own.revenue);
    expect(k.p.margin_cents).toBeNull();
  });

  it('ranking esconde valores das outras vendedoras por padrão', async () => {
    const rows = await asUser(db, ids.sellers[0]!, () =>
      q<{ seller_id: string; revenue_cents: string | null; is_me: boolean }>(
        `select * from public.seller_ranking($1, $2::date, $3::date)`,
        [ids.store, addDays(today, -30), today],
      ),
    );
    expect(rows.length).toBe(3);
    for (const r of rows) {
      if (r.is_me) expect(r.revenue_cents).not.toBeNull();
      else expect(r.revenue_cents).toBeNull();
    }
  });
});

describe('RLS', () => {
  it('vendedora não vê pedidos nem clientes de outra vendedora', async () => {
    const seller = ids.sellers[0]!;
    const r = await asUser(db, seller, async () => ({
      foreignOrders: await q(`select id from orders where seller_id is distinct from $1`, [seller]),
      foreignCustomers: await q(`select id from customers where seller_id is distinct from $1`, [seller]),
      ownOrders: await q(`select id from orders where seller_id = $1`, [seller]),
    }));
    expect(r.foreignOrders).toEqual([]);
    expect(r.foreignCustomers).toEqual([]);
    expect(r.ownOrders.length).toBeGreaterThan(0);
  });

  it('vendedora e caixa nunca leem custo, fornecedor, ledger ou margem', async () => {
    for (const user of [ids.sellers[0]!, ids.cashier]) {
      const r = await asUser(db, user, async () => ({
        pc: await q(`select * from product_costs`),
        vc: await q(`select * from variant_costs`),
        oic: await q(`select * from order_item_costs`),
        sup: await q(`select * from suppliers`),
        mov: await q(`select * from stock_movements`),
        bal: await q(`select available from stock_balances limit 5`),
      }));
      expect(r.pc).toEqual([]);
      expect(r.vc).toEqual([]);
      expect(r.oic).toEqual([]);
      expect(r.sup).toEqual([]);
      expect(r.mov).toEqual([]);
      expect(r.bal.length).toBeGreaterThan(0); // disponível pode consultar
    }
  });

  it('nenhuma coluna de custo existe nas tabelas que a vendedora lê', async () => {
    const r = await q<{ col: string }>(
      `select table_name || '.' || column_name col from information_schema.columns
        where table_schema = 'public' and column_name ilike '%cost%'
          and table_name in ('products','product_variants','order_items','orders','stock_balances')`,
    );
    expect(r).toEqual([]);
  });

  it('caixa só vê pedidos do PDV; estoque não vê rascunhos', async () => {
    const c = await asUser(db, ids.cashier, () =>
      q<{ channel: string }>(`select distinct channel from orders`),
    );
    expect(c.map((x) => x.channel)).toEqual(['pdv']);
    const s = await asUser(db, ids.stock, () =>
      q(`select id from orders where status in ('rascunho','aguardando_pagamento')`),
    );
    expect(s).toEqual([]);
  });

  it('anônimo não lê nada, mas abre o link público pelo token', async () => {
    const token = await one<{ public_token: string }>(
      `select public_token from orders where channel = 'whatsapp' and status <> 'cancelado' limit 1`,
    );
    // sem grant em tabelas: leitura direta é recusada
    await expect(asUser(db, null, () => q(`select id from orders`))).rejects.toThrow(/permission denied/);
    await expect(asUser(db, null, () => q(`select id from customers`))).rejects.toThrow(/permission denied/);
    const r = await asUser(db, null, async () => ({
      pub: await one<{ o: { code: string; items: unknown[] } | null }>(
        `select public.get_public_order($1) o`,
        [token.public_token],
      ),
      bad: await one<{ o: unknown }>(`select public.get_public_order('x') o`),
    }));
    expect(r.pub.o?.code).toMatch(/^#\d+/);
    expect(r.pub.o?.items.length).toBeGreaterThan(0);
    expect(r.bad.o).toBeNull();
  });

  it('vendedora não altera a própria comissão nem o perfil', async () => {
    const seller = ids.sellers[0]!;
    await expect(
      asUser(db, seller, () =>
        db.query(`update profiles set commission_rate_bps = 9000 where id = $1`, [seller]),
      ),
    ).rejects.toThrow(/admin/);
  });

  it('ledger é imutável', async () => {
    await expect(
      db.query(`delete from stock_movements where id = (select id from stock_movements limit 1)`),
    ).rejects.toThrow(/imutável/);
  });
});

describe('fluxo do pedido do WhatsApp', () => {
  it('reserva, valida mínimo, paga com baixa de estoque e cancela com estorno', async () => {
    const seller = ids.sellers[1]!;
    const customer = await one<{ id: string }>(`select id from customers where seller_id = $1 limit 1`, [
      seller,
    ]);
    const variants = await q<{ id: string; available: number }>(
      `select v.id, b.available from product_variants v join stock_balances b on b.variant_id = v.id
        where b.available >= 3 order by v.sku limit 4`,
    );
    const before = await q<{ variant_id: string; on_hand: number; reserved: number }>(
      `select variant_id, on_hand, reserved from stock_balances where variant_id = any($1::uuid[])`,
      [pgArray(variants.map((v) => v.id))],
    );

    // pedido com 2 peças: abaixo do mínimo de 10
    const small = [{ variant_id: variants[0]!.id, qty: 2 }];
    await expect(
      asUser(db, seller, () =>
        db.query(`select public.save_order($1::jsonb)`, [
          { channel: 'whatsapp', customer_id: customer.id, status: 'aguardando_pagamento', items: small },
        ]),
      ),
    ).rejects.toThrow(/mínimo/);

    const items = variants.map((v) => ({ variant_id: v.id, qty: 3 })); // 12 peças
    const orderId = await asUser(db, seller, async () => {
      const r = await one<{ id: string }>(`select public.save_order($1::jsonb) id`, [
        { channel: 'whatsapp', customer_id: customer.id, status: 'aguardando_pagamento', items },
      ]);
      return r.id;
    });
    const reserved = await q<{ variant_id: string; reserved: number }>(
      `select variant_id, reserved from stock_balances where variant_id = any($1::uuid[])`,
      [pgArray(variants.map((v) => v.id))],
    );
    for (const r of reserved) {
      const b = before.find((x) => x.variant_id === r.variant_id)!;
      expect(r.reserved).toBe(b.reserved + 3);
    }

    // pagar sem pagamento registrado falha
    await expect(
      asUser(db, seller, () => db.query(`select public.change_order_status($1, 'pago')`, [orderId])),
    ).rejects.toThrow(/Pagamento/);

    const order = await one<{ total_cents: number }>(`select total_cents from orders where id = $1`, [
      orderId,
    ]);
    await asUser(db, seller, async () => {
      await db.query(`select public.add_payment($1, 'pix', $2)`, [orderId, order.total_cents]);
      await db.query(`select public.change_order_status($1, 'pago')`, [orderId]);
    });
    const afterPay = await q<{ variant_id: string; on_hand: number; reserved: number }>(
      `select variant_id, on_hand, reserved from stock_balances where variant_id = any($1::uuid[])`,
      [pgArray(variants.map((v) => v.id))],
    );
    for (const r of afterPay) {
      const b = before.find((x) => x.variant_id === r.variant_id)!;
      expect(r.on_hand).toBe(b.on_hand - 3);
      expect(r.reserved).toBe(b.reserved);
    }
    const purchase = await one<{ n: number; value_cents: string }>(
      `select count(*)::int n, max(value_cents)::text value_cents from meta_events_queue where event_id = $1`,
      ['purchase_' + orderId],
    );
    expect(purchase.n).toBe(1);
    const o = await one<{ subtotal_cents: string; discount_cents: string; commission_cents: string }>(
      `select subtotal_cents::text, discount_cents::text, commission_cents::text from orders where id = $1`,
      [orderId],
    );
    expect(purchase.value_cents).toBe(String(Number(o.subtotal_cents) - Number(o.discount_cents)));
    expect(Number(o.commission_cents)).toBe(
      Math.round((Number(o.subtotal_cents) - Number(o.discount_cents)) * 0.03),
    );

    // vendedora não cancela pedido pago; gerente cancela e o estoque volta
    await expect(
      asUser(db, seller, () =>
        db.query(`select public.change_order_status($1, 'cancelado', 'teste')`, [orderId]),
      ),
    ).rejects.toThrow(/gerência|negado/);
    await asUser(db, ids.gerente, () =>
      db.query(`select public.change_order_status($1, 'cancelado', 'teste')`, [orderId]),
    );
    const afterCancel = await q<{ variant_id: string; on_hand: number }>(
      `select variant_id, on_hand from stock_balances where variant_id = any($1::uuid[])`,
      [pgArray(variants.map((v) => v.id))],
    );
    for (const r of afterCancel) {
      expect(r.on_hand).toBe(before.find((x) => x.variant_id === r.variant_id)!.on_hand);
    }
    const audit = await q(`select 1 from audit_log where action = 'pedido_cancelado' and entity_id = $1`, [
      orderId,
    ]);
    expect(audit.length).toBe(1);
  });

  it('não deixa reservar mais do que o disponível', async () => {
    const seller = ids.sellers[2]!;
    const customer = await one<{ id: string }>(`select id from customers where seller_id = $1 limit 1`, [
      seller,
    ]);
    const v = await one<{ id: string; available: number }>(
      `select v.id, b.available from product_variants v join stock_balances b on b.variant_id = v.id order by b.available desc limit 1`,
    );
    await expect(
      asUser(db, seller, () =>
        db.query(`select public.save_order($1::jsonb)`, [
          {
            channel: 'whatsapp',
            customer_id: customer.id,
            items: [{ variant_id: v.id, qty: v.available + 1 }],
          },
        ]),
      ),
    ).rejects.toThrow(/Estoque insuficiente/);
  });

  it('desconto acima do limite exige gerente', async () => {
    const seller = ids.sellers[2]!;
    const customer = await one<{ id: string }>(`select id from customers where seller_id = $1 limit 1`, [
      seller,
    ]);
    const v = await one<{ id: string }>(
      `select v.id from product_variants v join stock_balances b on b.variant_id = v.id where b.available >= 12 limit 1`,
    );
    await expect(
      asUser(db, seller, () =>
        db.query(`select public.save_order($1::jsonb)`, [
          {
            channel: 'whatsapp',
            customer_id: customer.id,
            discount_cents: 500000,
            items: [{ variant_id: v.id, qty: 10 }],
          },
        ]),
      ),
    ).rejects.toThrow(/limite/);
  });

  it('preço de grade fechada aplica 5% de desconto só nas grades completas', async () => {
    const p = await one<{ id: string; price: string }>(
      `select id, wholesale_price_cents::text price from products order by ref limit 1`,
    );
    const vars = await q<{ id: string; color: string; size: string }>(
      `select id, color, size from product_variants where product_id = $1 order by color, size`,
      [p.id],
    );
    const color = vars[0]!.color;
    const grid = vars.filter((v) => v.color === color);
    // uma grade completa + 1 peça extra no 38
    const lines = grid.map((v) => ({ variant_id: v.id, qty: v.size === '38' ? 2 : 1 }));
    const priced = await q<{ variant_id: string; qty: number; closed_grid_qty: number; total_cents: string }>(
      `select * from public.price_ref_lines($1, $2::jsonb)`,
      [p.id, JSON.stringify(lines)],
    );
    const base = Number(p.price);
    const gridPrice = Math.round((base * 9500) / 10000);
    const total = priced.reduce((s, r) => s + Number(r.total_cents), 0);
    expect(total).toBe(gridPrice * grid.length + base);
    expect(priced.every((r) => r.closed_grid_qty === 1)).toBe(true);
  });
});

describe('PDV', () => {
  it('venda com pagamento múltiplo, troco e fechamento de caixa', async () => {
    const v = await q<{ id: string }>(
      `select v.id from product_variants v join stock_balances b on b.variant_id = v.id where b.available >= 2 order by v.sku desc limit 2`,
    );
    const rep = await asUser(db, ids.cashier, async () => {
      // fecha o caixa demo aberto de hoje, se houver
      await db
        .query(`update cash_sessions set status = 'fechado' where opened_by = $1 and status = 'aberto'`, [
          ids.cashier,
        ])
        .catch(() => {});
      return null;
    });
    expect(rep).toBeNull();
    await db.query(`update cash_sessions set status = 'fechado' where opened_by = $1 and status = 'aberto'`, [
      ids.cashier,
    ]);

    const orderId = await asUser(db, ids.cashier, async () => {
      await db.query(`select public.open_cash_session(10000)`);
      const items = v.map((x) => ({ variant_id: x.id, qty: 1 }));
      // calcula o total esperado
      const draft = await one<{ id: string }>(`select public.save_order($1::jsonb) id`, [
        { channel: 'pdv', items },
      ]);
      const t = await one<{ total_cents: number }>(`select total_cents from orders where id = $1`, [
        draft.id,
      ]);
      await db.query(`select public.change_order_status($1, 'cancelado', 'rascunho de teste')`, [draft.id]);
      const total = Number(t.total_cents);
      const pix = Math.floor(total / 2);
      const cash = total - pix + 5000; // paga a mais em dinheiro → troco
      const r = await one<{ id: string }>(`select public.pdv_sale($1::jsonb) id`, [
        {
          items,
          payments: [
            { method: 'pix', amount_cents: pix },
            { method: 'dinheiro', amount_cents: cash, change_cents: 5000 },
          ],
        },
      ]);
      return r.id;
    });
    const o = await one<{ status: string; paid_at: string | null; total_cents: string }>(
      `select status, paid_at, total_cents::text from orders where id = $1`,
      [orderId],
    );
    expect(o.status).toBe('entregue');
    expect(o.paid_at).not.toBeNull();

    const closed = await asUser(db, ids.cashier, async () => {
      await db.query(`select public.add_cash_movement('sangria', 2000, 'Depósito')`);
      const preview = await one<{ r: { expected_cash_cents: number } }>(
        `select public.cash_session_report((select id from cash_sessions where opened_by = $1 and status = 'aberto')) r`,
        [ids.cashier],
      );
      return one<{
        r: { expected_cash_cents: number; difference_cents: number; by_method: Record<string, number> };
      }>(`select public.close_cash_session($1) r`, [preview.r.expected_cash_cents]);
    });
    expect(closed.r.difference_cents).toBe(0);
    expect(Object.keys(closed.r.by_method).sort()).toEqual(['dinheiro', 'pix']);
  });

  it('troca devolve peças ao estoque', async () => {
    const o = await one<{ id: string; variant_id: string }>(
      `select o.id, oi.variant_id from orders o join order_items oi on oi.order_id = o.id
        where o.channel = 'pdv' and o.status = 'entregue' and oi.returned_qty = 0 limit 1`,
    );
    const before = await one<{ on_hand: number }>(
      `select on_hand from stock_balances where variant_id = $1`,
      [o.variant_id],
    );
    const credit = await asUser(db, ids.gerente, () =>
      one<{ v: string }>(`select public.register_return($1, $2::jsonb, 'troca') v`, [
        o.id,
        JSON.stringify([{ variant_id: o.variant_id, qty: 1 }]),
      ]),
    );
    expect(Number(credit.v)).toBeGreaterThan(0);
    const after = await one<{ on_hand: number }>(`select on_hand from stock_balances where variant_id = $1`, [
      o.variant_id,
    ]);
    expect(after.on_hand).toBe(before.on_hand + 1);
  });
});

describe('estoque e inventário', () => {
  it('entrada por grade e inventário com ajuste aprovado pelo gerente', async () => {
    const v = await one<{ id: string; on_hand: number }>(
      `select v.id, b.on_hand from product_variants v join stock_balances b on b.variant_id = v.id order by v.sku limit 1`,
    );
    await asUser(db, ids.stock, () =>
      db.query(`select public.register_stock_movements('entrada_compra', $1::jsonb, null, 'NF 999')`, [
        JSON.stringify([{ variant_id: v.id, qty: 5 }]),
      ]),
    );
    const a = await one<{ on_hand: number }>(`select on_hand from stock_balances where variant_id = $1`, [
      v.id,
    ]);
    expect(a.on_hand).toBe(v.on_hand + 5);

    // estoquista não faz ajuste manual
    await expect(
      asUser(db, ids.stock, () =>
        db.query(`select public.register_stock_movements('saida_ajuste', $1::jsonb)`, [
          JSON.stringify([{ variant_id: v.id, qty: 1 }]),
        ]),
      ),
    ).rejects.toThrow(/gerente/);

    const inv = await asUser(db, ids.stock, () =>
      one<{ id: string }>(
        `select public.open_inventory('Contagem teste', array[(select product_id from product_variants where id = $1)]) id`,
        [v.id],
      ),
    );
    await asUser(db, ids.stock, () =>
      db.query(
        `update inventory_count_items set counted = expected - 2 where inventory_id = $1 and variant_id = $2`,
        [inv.id, v.id],
      ),
    );
    await expect(
      asUser(db, ids.stock, () => db.query(`select public.approve_inventory($1)`, [inv.id])),
    ).rejects.toThrow(/negado/i);
    const n = await asUser(db, ids.gerente, () =>
      one<{ n: number }>(`select public.approve_inventory($1) n`, [inv.id]),
    );
    expect(n.n).toBe(1);
    const b = await one<{ on_hand: number }>(`select on_hand from stock_balances where variant_id = $1`, [
      v.id,
    ]);
    expect(b.on_hand).toBe(a.on_hand - 2);
  });

  it('views de alertas, ABC e desempenho respondem', async () => {
    const r = await asUser(db, ids.admin, async () => ({
      abc: await q<{ abc_class: string }>(`select abc_class from v_abc_curve`),
      perf: await q(`select * from v_product_performance limit 5`),
      alerts: await q(`select * from v_stock_alerts limit 5`),
      att: await one<{ a: Record<string, number> }>(`select public.attention_today($1) a`, [ids.store]),
      rfm: await q<{ segment: string }>(`select segment from v_rfm`),
    }));
    expect(new Set(r.abc.map((x) => x.abc_class))).toContain('A');
    expect(r.perf.length).toBe(5);
    expect(r.att.a).toHaveProperty('paid_waiting');
    // quantidade depende da hora do dia (pedidos de "hoje" só até agora): basta haver clientes no RFM
    expect(r.rfm.length).toBeGreaterThan(0);
  });

  it('RFM da vendedora só traz as clientes dela', async () => {
    const seller = ids.sellers[0]!;
    const rows = await asUser(db, seller, () => q<{ seller_id: string }>(`select seller_id from v_rfm`));
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((r) => r.seller_id === seller)).toBe(true);
  });
});

describe('atribuição Meta', () => {
  it('referral de Click-to-WhatsApp vincula a cliente nova e gera Lead', async () => {
    const phone = '+5562911112222';
    await db.query(
      `insert into ctwa_referrals (store_id, phone_e164, ctwa_clid, source_id, headline) values ($1, $2, 'ARAtest123', '238400', 'Coleção nova')`,
      [ids.store, phone],
    );
    const seller = ids.sellers[0]!;
    const c = await asUser(db, seller, () =>
      one<{ id: string }>(
        `insert into customers (store_id, name, whatsapp, seller_id, marketing_consent) values ($1, 'Loja Teste CTWA', $2, $3, true) returning id`,
        [ids.store, phone, seller],
      ),
    );
    const cust = await one<{ origin: string }>(`select origin from customers where id = $1`, [c.id]);
    expect(cust.origin).toBe('click_to_whatsapp');
    const a = await one<{ ctwa_clid: string }>(`select ctwa_clid from attribution where customer_id = $1`, [
      c.id,
    ]);
    expect(a.ctwa_clid).toBe('ARAtest123');
    const lead = await q(`select 1 from meta_events_queue where event_id = $1`, ['lead_' + c.id]);
    expect(lead.length).toBe(1);
  });
});

describe('agregados diários', () => {
  it('sales_daily e sales_daily_items batem com os pedidos em todos os dias', async () => {
    const diff = await q(`
      with det as (
        select store_id, (paid_at at time zone 'America/Sao_Paulo')::date d, sum(subtotal_cents - discount_cents) rev, count(*) n, sum(items_count) pcs
          from orders where paid_at is not null and status <> 'cancelado' group by 1, 2),
      agg as (select store_id, day d, sum(revenue_cents) rev, sum(orders) n, sum(pieces) pcs from sales_daily group by 1, 2)
      select coalesce(det.d, agg.d) from det full join agg on agg.store_id = det.store_id and agg.d = det.d
       where det.rev is distinct from agg.rev or det.n is distinct from agg.n or det.pcs is distinct from agg.pcs`);
    expect(diff).toEqual([]);
    const items = await q(`
      select (select coalesce(sum(qty),0) from sales_daily_items)::int a,
             (select coalesce(sum(oi.qty),0) from order_items oi join orders o on o.id = oi.order_id
               where o.paid_at is not null and o.status <> 'cancelado')::int b`);
    expect((items[0] as { a: number; b: number }).a).toBe((items[0] as { a: number; b: number }).b);
  });

  it('vendedora só lê as próprias linhas agregadas', async () => {
    const seller = ids.sellers[0]!;
    const rows = await asUser(db, seller, () =>
      q<{ seller_key: string }>(`select distinct seller_key from sales_daily`),
    );
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((r) => r.seller_key === seller)).toBe(true);
  });
});

describe('limpeza do demo', () => {
  it('clear_demo remove tudo que é demo', async () => {
    await db.query(`select public.clear_demo($1)`, [ids.store]);
    // produtos demo usados em pedidos reais (criados neste teste) ficam inativos
    const c = await one<{ o: number; p: number; c: number }>(
      `select (select count(*)::int from orders where is_demo) o, (select count(*)::int from products where is_demo and active) p,
              (select count(*)::int from customers where is_demo) c`,
    );
    expect(c).toEqual({ o: 0, p: 0, c: 0 });
    const agg = await one<{ a: string; d: string }>(
      `select (select coalesce(sum(revenue_cents),0) from sales_daily)::text a,
              (select coalesce(sum(subtotal_cents - discount_cents),0) from orders where paid_at is not null and status <> 'cancelado')::text d`,
    );
    expect(agg.a).toBe(agg.d);
  });
});

describe('zerar a loja para uso real', () => {
  it('reset_store_data apaga a operação e mantém loja, configurações, grades e categorias', async () => {
    const r = await one<{ r: { pedidos_apagados: number } }>(`select public.reset_store_data($1) r`, [
      ids.store,
    ]);
    expect(r.r.pedidos_apagados).toBeGreaterThanOrEqual(0);
    const c = await one<Record<string, number>>(`
      select (select count(*)::int from orders) orders, (select count(*)::int from order_items) items,
             (select count(*)::int from products) products, (select count(*)::int from product_variants) variants,
             (select count(*)::int from customers) customers, (select count(*)::int from stock_movements) movs,
             (select count(*)::int from stock_balances) balances, (select count(*)::int from sales_daily) agg,
             (select count(*)::int from meta_events_queue) meta, (select count(*)::int from audit_log) audit,
             (select count(*)::int from cash_sessions) cash, (select count(*)::int from goals) goals,
             (select count(*)::int from mv_rfm) rfm,
             (select count(*)::int from stores) stores, (select count(*)::int from settings) settings,
             (select count(*)::int from size_grids) grids, (select count(*)::int from categories) cats,
             (select count(*)::int from profiles) profiles`);
    for (const k of [
      'orders',
      'items',
      'products',
      'variants',
      'customers',
      'movs',
      'balances',
      'agg',
      'meta',
      'audit',
      'cash',
      'goals',
      'rfm',
    ])
      expect(c[k], k).toBe(0);
    expect(c.stores).toBe(1);
    expect(c.settings).toBe(1);
    expect(c.grids).toBeGreaterThan(0);
    expect(c.cats).toBeGreaterThan(0);
    expect(c.profiles).toBeGreaterThan(0);
    const seq = await one<{ n: string }>(`select nextval('order_number_seq')::text n`);
    expect(seq.n).toBe('1001');
  });
});
