#!/usr/bin/env node
/**
 * Gera src/types/database.ts a partir das migrations, usando PGlite (sem Docker).
 * Formato compatível com `supabase gen types typescript`. Quando o projeto remoto
 * estiver linkado, prefira `npm run db:types`.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const STUB = `
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth;
create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb not null default '{}'::jsonb, created_at timestamptz not null default now());
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
`;

const db = new PGlite({ extensions: { pg_trgm } });
await db.exec(STUB);
const dir = join(ROOT, 'supabase', 'migrations');
for (const f of readdirSync(dir)
  .filter((x) => x.endsWith('.sql'))
  .sort()) {
  await db.exec(readFileSync(join(dir, f), 'utf8'));
}

const enums = (
  await db.query(`select t.typname as name, array_agg(e.enumlabel order by e.enumsortorder) as labels
                    from pg_type t join pg_enum e on e.enumtypid = t.oid join pg_namespace n on n.oid = t.typnamespace
                   where n.nspname = 'public' group by t.typname order by t.typname`)
).rows;
const enumNames = new Set(enums.map((e) => e.name));

function tsType(udt, isArray = false) {
  let base = udt.replace(/^_/, '');
  const arr = isArray || udt.startsWith('_');
  let t;
  if (enumNames.has(base)) t = `Database["public"]["Enums"]["${base}"]`;
  else if (
    ['int2', 'int4', 'int8', 'float4', 'float8', 'numeric', 'integer', 'bigint', 'smallint'].includes(base)
  )
    t = 'number';
  else if (['bool', 'boolean'].includes(base)) t = 'boolean';
  else if (['json', 'jsonb'].includes(base)) t = 'Json';
  else if (base === 'void') t = 'undefined';
  else t = 'string';
  return arr ? `${t}[]` : t;
}

const cols = (
  await db.query(`select c.table_name, c.column_name, c.udt_name, c.is_nullable, c.column_default, c.is_generated, c.is_identity,
                         t.table_type, c.ordinal_position
                    from information_schema.columns c
                    join information_schema.tables t on t.table_schema = c.table_schema and t.table_name = c.table_name
                   where c.table_schema = 'public'
                   order by c.table_name, c.ordinal_position`)
).rows;
// materialized views não aparecem em information_schema
const mv = (
  await db.query(`select c.relname as table_name, a.attname as column_name, ty.typname as udt_name, 'YES' as is_nullable,
                         null as column_default, 'NEVER' as is_generated, 'NO' as is_identity, 'MATVIEW' as table_type
                    from pg_class c join pg_namespace n on n.oid = c.relnamespace
                    join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
                    join pg_type ty on ty.oid = a.atttypid
                   where n.nspname = 'public' and c.relkind = 'm' order by c.relname, a.attnum`)
).rows;

const tables = new Map();
for (const c of [...cols, ...mv]) {
  if (!tables.has(c.table_name)) tables.set(c.table_name, { type: c.table_type, cols: [] });
  tables.get(c.table_name).cols.push(c);
}

const fks = (
  await db.query(`select con.conname, cl.relname as tbl, array_agg(att.attname order by k.ord) as cols, rcl.relname as ref
                    from pg_constraint con
                    join pg_class cl on cl.oid = con.conrelid join pg_namespace n on n.oid = cl.relnamespace
                    join pg_class rcl on rcl.oid = con.confrelid
                    cross join lateral unnest(con.conkey) with ordinality k(attnum, ord)
                    join pg_attribute att on att.attrelid = con.conrelid and att.attnum = k.attnum
                   where con.contype = 'f' and n.nspname = 'public'
                   group by con.conname, cl.relname, rcl.relname`)
).rows;

function rel(table) {
  const r = fks.filter((f) => f.tbl === table);
  if (!r.length) return '[]';
  return `[\n${r
    .map(
      (f) =>
        `          {\n            foreignKeyName: "${f.conname}"\n            columns: [${f.cols.map((c) => `"${c}"`).join(', ')}]\n            isOneToOne: false\n            referencedRelation: "${f.ref}"\n            referencedColumns: ["id"]\n          },`,
    )
    .join('\n')}\n        ]`;
}

let out = `// Gerado por scripts/gen-types-pglite.mjs — não edite à mão.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
`;
const views = [];
for (const [name, t] of [...tables].sort()) {
  if (t.type !== 'BASE TABLE') {
    views.push([name, t]);
    continue;
  }
  const row = t.cols.map(
    (c) => `          ${c.column_name}: ${tsType(c.udt_name)}${c.is_nullable === 'YES' ? ' | null' : ''}`,
  );
  const ins = t.cols.map((c) => {
    if (c.is_generated === 'ALWAYS') return `          ${c.column_name}?: never`;
    const opt = c.is_nullable === 'YES' || c.column_default !== null || c.is_identity === 'YES';
    return `          ${c.column_name}${opt ? '?' : ''}: ${tsType(c.udt_name)}${c.is_nullable === 'YES' ? ' | null' : ''}`;
  });
  const upd = t.cols.map((c) =>
    c.is_generated === 'ALWAYS'
      ? `          ${c.column_name}?: never`
      : `          ${c.column_name}?: ${tsType(c.udt_name)}${c.is_nullable === 'YES' ? ' | null' : ''}`,
  );
  out += `      ${name}: {\n        Row: {\n${row.join('\n')}\n        }\n        Insert: {\n${ins.join('\n')}\n        }\n        Update: {\n${upd.join('\n')}\n        }\n        Relationships: ${rel(name)}\n      }\n`;
}
out += `    }\n    Views: {\n`;
for (const [name, t] of views) {
  const row = t.cols.map((c) => `          ${c.column_name}: ${tsType(c.udt_name)} | null`);
  out += `      ${name}: {\n        Row: {\n${row.join('\n')}\n        }\n        Relationships: []\n      }\n`;
}
out += `    }\n    Functions: {\n`;

const fns = (
  await db.query(`select p.proname, p.pronargs, p.pronargdefaults, p.proretset,
                         coalesce(p.proargnames, '{}') as argnames,
                         coalesce(p.proallargtypes::oid[], p.proargtypes::oid[]) as alltypes,
                         coalesce(p.proargmodes, '{}') as modes,
                         rt.typname as rettype, rt.typtype as rettyptype, rt.typrelid as retrel
                    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                    join pg_type rt on rt.oid = p.prorettype
                   where n.nspname = 'public' and p.prokind = 'f'
                     and rt.typname <> 'trigger'
                   order by p.proname`)
).rows;
const typeNames = new Map(
  (await db.query(`select oid::int as oid, typname from pg_type`)).rows.map((r) => [
    Number(r.oid),
    r.typname,
  ]),
);
const seen = new Set();
for (const f of fns) {
  if (seen.has(f.proname)) continue;
  seen.add(f.proname);
  const names = f.argnames;
  const types = f.alltypes.map((o) => typeNames.get(Number(o)) ?? 'text');
  const modes = f.modes.length ? f.modes : types.map(() => 'i');
  const inArgs = [];
  const outCols = [];
  types.forEach((t, i) => {
    const m = modes[i];
    if (m === 'i' || m === 'v' || m === 'b')
      inArgs.push({ name: names[i] || `arg${i}`, type: t, variadic: m === 'v' });
    if (m === 't' || m === 'o' || m === 'b') outCols.push({ name: names[i], type: t });
  });
  const firstDefault = inArgs.length - Number(f.pronargdefaults);
  const args = inArgs.length
    ? `{\n${inArgs.map((a, i) => `          ${a.name}${i >= firstDefault ? '?' : ''}: ${tsType(a.type, a.variadic)}`).join('\n')}\n        }`
    : 'Record<PropertyKey, never>';
  let ret;
  if (outCols.length) {
    ret = `{\n${outCols.map((c) => `          ${c.name}: ${tsType(c.type)}`).join('\n')}\n        }[]`;
  } else if (f.rettyptype === 'c' && tables.get(f.rettype)?.type === 'BASE TABLE') {
    ret = `Database["public"]["Tables"]["${f.rettype}"]["Row"]${f.proretset ? '[]' : ''}`;
  } else if (f.rettyptype === 'c' && tables.has(f.rettype)) {
    ret = `Database["public"]["Views"]["${f.rettype}"]["Row"]${f.proretset ? '[]' : ''}`;
  } else {
    ret = `${tsType(f.rettype)}${f.proretset ? '[]' : ''}`;
  }
  out += `      ${f.proname}: {\n        Args: ${args}\n        Returns: ${ret}\n      }\n`;
}
out += `    }\n    Enums: {\n`;
for (const e of enums) out += `      ${e.name}: ${e.labels.map((l) => `"${l}"`).join(' | ')}\n`;
out += `    }\n    CompositeTypes: {\n      [_ in never]: never\n    }\n  }\n}\n`;
out += `
type PublicSchema = Database["public"]
export type Tables<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Update"]
export type Views<T extends keyof PublicSchema["Views"]> = PublicSchema["Views"][T]["Row"]
export type Enums<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T]
`;
writeFileSync(join(ROOT, 'src', 'types', 'database.ts'), out);
await db.close();
console.log(`database.ts gerado: ${tables.size} tabelas/views, ${seen.size} funções, ${enums.length} enums`);
