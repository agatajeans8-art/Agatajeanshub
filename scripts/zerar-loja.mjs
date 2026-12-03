#!/usr/bin/env node
/**
 * Zera os dados de operação da loja (pedidos, produtos, estoque, clientes, metas…), mantendo
 * loja, configurações, grades, categorias e usuários. IRREVERSÍVEL — pede confirmação.
 *   npm run loja:zerar
 */
import { createInterface } from 'node:readline/promises';
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const store = process.env.NEXT_PUBLIC_STORE_ID;
const sb = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const rl = createInterface({ input: process.stdin, output: process.stdout });
const a = await rl.question(
  `Isto APAGA todos os pedidos, produtos, estoque e clientes da loja em ${url}. Digite ZERAR para confirmar: `,
);
rl.close();
if (a.trim() !== 'ZERAR') {
  console.log('Cancelado.');
  process.exit(0);
}
const { data, error } = await sb.rpc('reset_store_data', { p_store: store });
if (error) {
  console.error(error.message);
  process.exit(1);
}
console.log('Pronto:', data);
