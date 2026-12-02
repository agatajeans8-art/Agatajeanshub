import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import { createTestDb } from './db';

let db: PGlite;
beforeAll(async () => {
  db = await createTestDb();
});
afterAll(async () => db?.close());

describe('migrations', () => {
  it('aplicam sem erro e criam as tabelas principais', async () => {
    const r = await db.query<{ table_name: string }>(
      `select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE'`,
    );
    const names = r.rows.map((x) => x.table_name);
    for (const t of [
      'stores',
      'profiles',
      'suppliers',
      'categories',
      'collections',
      'size_grids',
      'products',
      'product_variants',
      'product_images',
      'stock_balances',
      'stock_movements',
      'inventory_counts',
      'inventory_count_items',
      'customers',
      'customer_consents',
      'attribution',
      'orders',
      'order_items',
      'order_status_history',
      'payments',
      'cash_sessions',
      'cash_movements',
      'goals',
      'commission_rules',
      'meta_events_queue',
      'campaign_spend',
      'audit_log',
      'settings',
    ]) {
      expect(names).toContain(t);
    }
  });

  it('RLS está habilitada em todas as tabelas do schema public', async () => {
    const r = await db.query<{ relname: string }>(
      `select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity`,
    );
    expect(r.rows.map((x) => x.relname)).toEqual([]);
  });

  it('toda tabela tem store_id, created_at e updated_at', async () => {
    const r = await db.query<{ table_name: string; cols: string[] }>(
      `select t.table_name, array_agg(c.column_name::text) cols
         from information_schema.tables t
         join information_schema.columns c on c.table_schema = t.table_schema and c.table_name = t.table_name
        where t.table_schema = 'public' and t.table_type = 'BASE TABLE'
        group by t.table_name`,
    );
    const missing = r.rows
      .filter((t) => !['store_id', 'created_at', 'updated_at'].every((c) => t.cols.includes(c)))
      .map((t) => t.table_name);
    expect(missing).toEqual([]);
  });

  it('dinheiro nunca é float', async () => {
    const r = await db.query<{ col: string }>(
      `select table_name || '.' || column_name col from information_schema.columns
        where table_schema = 'public' and data_type in ('real', 'double precision')`,
    );
    expect(r.rows).toEqual([]);
  });
});
