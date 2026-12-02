/**
 * Banco de teste em memória (PGlite = Postgres real em WASM) com um stub mínimo do Supabase:
 * schema auth, auth.uid() lendo request.jwt.claim.sub, papéis anon/authenticated/service_role.
 * Carrega TODAS as migrations de supabase/migrations em ordem.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';

const ROOT = join(__dirname, '..', '..');

const STUB = `
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
create table auth.users (
  id uuid primary key default gen_random_uuid(),
  email text,
  raw_user_meta_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
grant usage on schema public, auth to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
`;

export function migrationFiles(): string[] {
  const dir = join(ROOT, 'supabase', 'migrations');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort()
    .map((f) => join(dir, f));
}

export async function createTestDb(): Promise<PGlite> {
  const db = new PGlite({ extensions: { pg_trgm } });
  await db.exec(STUB);
  for (const file of migrationFiles()) {
    try {
      await db.exec(readFileSync(file, 'utf8'));
    } catch (e) {
      throw new Error(`Falha na migration ${file}: ${(e as Error).message}`);
    }
  }
  return db;
}

/** Executa fn como usuário autenticado (RLS ativa). */
export async function asUser<T>(db: PGlite, userId: string | null, fn: () => Promise<T>): Promise<T> {
  await db.exec(`select set_config('request.jwt.claim.sub', '${userId ?? ''}', false)`);
  await db.exec(userId ? 'set role authenticated' : 'set role anon');
  try {
    return await fn();
  } finally {
    await db.exec('reset role');
    await db.exec(`select set_config('request.jwt.claim.sub', '', false)`);
  }
}

export interface DemoIds {
  store: string;
  admin: string;
  gerente: string;
  sellers: string[];
  cashier: string;
  stock: string;
}

/** Cria loja + usuários de cada perfil (via trigger handle_new_user). */
export async function bootstrapStore(db: PGlite): Promise<DemoIds> {
  const store = '11111111-1111-4111-8111-111111111111';
  await db.query(`select public.bootstrap_store($1, 'Agata Jeans Wear')`, [store]);
  const mk = async (name: string, role: string) => {
    const r = await db.query<{ id: string }>(
      `insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id`,
      [`${name.toLowerCase().replace(/\s+/g, '.')}@agata.test`, { store_id: store, full_name: name, role }],
    );
    return r.rows[0]!.id;
  };
  const admin = await mk('Admin Agata', 'admin');
  const gerente = await mk('Gerente Loja', 'gerente');
  const sellers = [
    await mk('Vendedora Um', 'vendedora'),
    await mk('Vendedora Dois', 'vendedora'),
    await mk('Vendedora Tres', 'vendedora'),
  ];
  const cashier = await mk('Caixa Loja', 'caixa');
  const stock = await mk('Estoque Loja', 'estoque');
  return { store, admin, gerente, sellers, cashier, stock };
}

export function pgArray(ids: string[]): string {
  return `{${ids.join(',')}}`;
}
