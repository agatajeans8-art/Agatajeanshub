#!/usr/bin/env node
/**
 * Dados de demonstração (tudo marcado is_demo, removível).
 *   npm run seed:demo           → cria usuários demo + catálogo + 150 lojistas + 6 meses de pedidos
 *   npm run seed:clear          → remove tudo que é demo (inclusive os usuários demo)
 * Requer NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY e NEXT_PUBLIC_STORE_ID no .env.local.
 */
import { randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const store = process.env.NEXT_PUBLIC_STORE_ID;
if (!url || !key || !store) {
  console.error(
    'Faltam NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY ou NEXT_PUBLIC_STORE_ID no .env.local',
  );
  process.exit(1);
}
const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const DOMAIN = 'demo.agatahub.com.br';
const USERS = [
  { key: 'admin', full_name: 'Admin Agata', role: 'admin', phone: '+5562990000001' },
  { key: 'gerente', full_name: 'Gerente Loja', role: 'gerente', phone: '+5562990000002' },
  { key: 'bianca', full_name: 'Bianca Souza', role: 'vendedora', phone: '+5562990000003' },
  { key: 'carla', full_name: 'Carla Mendes', role: 'vendedora', phone: '+5562990000004' },
  { key: 'duda', full_name: 'Duda Lima', role: 'vendedora', phone: '+5562990000005' },
  { key: 'caixa', full_name: 'Caixa Loja', role: 'caixa', phone: '+5562990000006' },
  { key: 'estoque', full_name: 'Estoque Expedição', role: 'estoque', phone: '+5562990000007' },
];

const today = () => new Date(Date.now() - 3 * 3600_000).toISOString().slice(0, 10);
const addDays = (d, n) => {
  const x = new Date(d + 'T12:00:00Z');
  x.setUTCDate(x.getUTCDate() + n);
  return x.toISOString().slice(0, 10);
};
const rpc = async (fn, args) => {
  const { data, error } = await sb.rpc(fn, args);
  if (error) throw new Error(`${fn}: ${error.message}`);
  return data;
};

async function listDemoUsers() {
  const out = [];
  for (let page = 1; page < 20; page++) {
    const { data, error } = await sb.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    out.push(...data.users.filter((u) => u.email?.endsWith('@' + DOMAIN)));
    if (data.users.length < 200) break;
  }
  return out;
}

async function clear() {
  console.log('→ Removendo dados demo…');
  console.log(await rpc('clear_demo', { p_store: store }));
  const users = await listDemoUsers();
  for (const u of users) await sb.auth.admin.deleteUser(u.id);
  console.log(`→ ${users.length} usuários demo removidos`);
}

async function seed() {
  // o banco de produção agora tem dados reais: popular com dados fictícios exige confirmação
  if (!process.argv.includes('--sim')) {
    const { createInterface } = await import('node:readline/promises');
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    const a = await rl.question(
      `Isto cria dados FICTÍCIOS (pedidos, clientes, produtos) no banco ${url}. Digite POPULAR para continuar: `,
    );
    rl.close();
    if (a.trim() !== 'POPULAR') {
      console.log('Cancelado.');
      return;
    }
  }
  await rpc('bootstrap_store', { p_store: store, p_name: 'Agata Jeans Wear' });
  await sb
    .from('stores')
    .update({ phone: '+5562990000000', legal_name: 'Agata Jeans Wear Ltda' })
    .eq('id', store);
  await sb
    .from('settings')
    .update({
      pix_key: 'financeiro@agatajeans.com.br',
      payment_instructions: 'Envie o comprovante para sua vendedora pelo WhatsApp.',
    })
    .eq('store_id', store);

  const existing = await listDemoUsers();
  const ids = {};
  const creds = [];
  for (const u of USERS) {
    const email = `${u.key}@${DOMAIN}`;
    const password = `Agata-${randomBytes(4).toString('hex')}`;
    const found = existing.find((x) => x.email === email);
    if (found) {
      await sb.auth.admin.updateUserById(found.id, { password });
      ids[u.key] = found.id;
    } else {
      const { data, error } = await sb.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { store_id: store, full_name: u.full_name, role: u.role, phone: u.phone },
      });
      if (error) throw error;
      ids[u.key] = data.user.id;
    }
    await sb.from('profiles').update({ is_demo: true, phone: u.phone }).eq('id', ids[u.key]);
    creds.push({ perfil: u.role, nome: u.full_name, email, senha: password });
  }
  const sellers = [ids.bianca, ids.carla, ids.duda];

  const { count } = await sb
    .from('products')
    .select('id', { count: 'exact', head: true })
    .eq('is_demo', true);
  const start = addDays(today(), -182);
  if (!count) {
    console.log('→ Catálogo (40 REFs com grade e lavagens)…');
    await rpc('seed_demo_catalog', { p_store: store, p_stock_user: ids.estoque, p_start: start });
    console.log('→ 150 lojistas…');
    await rpc('seed_demo_customers', { p_store: store, p_sellers: sellers, p_n: 150, p_start: start });
    console.log('→ 6 meses de pedidos (PDV e WhatsApp)…');
    let total = 0;
    for (let d = start; d <= today(); d = addDays(d, 1)) {
      total += Number(
        await rpc('seed_demo_day', {
          p_store: store,
          p_day: d,
          p_sellers: sellers,
          p_cashier: ids.caixa,
          p_stock_user: ids.estoque,
          p_today: today(),
        }),
      );
      if (d.endsWith('01')) process.stdout.write(`  ${d.slice(0, 7)} · ${total} pedidos\n`);
    }
    console.log(`  total: ${total} pedidos`);
    await rpc('seed_demo_finish', { p_store: store, p_sellers: sellers, p_start: start, p_today: today() });
  } else {
    console.log('→ Catálogo demo já existe — só atualizei as senhas. Use --clear para recriar.');
  }
  writeFileSync('.demo-credentials.json', JSON.stringify(creds, null, 2));
  console.log('\nUsuários de demonstração (também em .demo-credentials.json, fora do Git):');
  console.table(creds);
}

async function clearConfirmed() {
  // Ação irreversível: exige confirmação explícita (--sim) ou digitar REMOVER
  if (!process.argv.includes('--sim')) {
    const { createInterface } = await import('node:readline/promises');
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    const a = await rl.question(
      'Isto apaga TODOS os dados de demonstração e os usuários @' +
        DOMAIN +
        '. Digite REMOVER para confirmar: ',
    );
    rl.close();
    if (a.trim() !== 'REMOVER') {
      console.log('Cancelado.');
      return;
    }
  }
  await clear();
}

const run = process.argv.includes('--clear') ? clearConfirmed : seed;
run().catch((e) => {
  console.error(e.message ?? e);
  process.exit(1);
});
