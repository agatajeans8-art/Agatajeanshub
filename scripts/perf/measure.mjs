#!/usr/bin/env node
/**
 * Mede cada tela em produção: carga completa (TTFB = tempo do servidor; DCL; load) e navegação pelo menu (RSC).
 * Uso: CHROME_PATH=... BASE=https://... USER=admin|vendedora node scripts/perf/measure.mjs > saida.json
 */
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const base = process.env.BASE ?? 'https://agatahub-jeans.vercel.app';
const who = process.env.USER_ROLE ?? 'admin';
const creds = JSON.parse(readFileSync('.demo-credentials.json', 'utf8')).find((u) => u.perfil === who);
const ADMIN = [
  '/painel',
  '/pedidos',
  '/pedidos?ver=lista',
  '/pedidos/novo',
  '/pdv',
  '/produtos',
  '/estoque',
  '/estoque?aba=saldo',
  '/estoque?aba=historico',
  '/estoque/analise',
  '/clientes',
  '/clientes/rfm',
  '/metas',
  '/marketing',
  '/relatorios',
  '/auditoria',
  '/configuracoes',
];
const SELLER = [
  '/vendedora',
  '/vendedora/pedidos',
  '/vendedora/clientes',
  '/vendedora/estoque',
  '/vendedora/novo',
];
const pages = who === 'vendedora' ? SELLER : ADMIN;
const RUNS = Number(process.env.RUNS ?? 2);

const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
await p.goto(base + '/login');
await p.getByLabel('E-mail').fill(creds.email);
await p.getByLabel('Senha').fill(creds.senha);
const t0 = Date.now();
await p.getByRole('button', { name: 'Entrar' }).click();
await p.waitForURL(/painel|vendedora/, { timeout: 60000 });
await p.waitForLoadState('load');
const loginMs = Date.now() - t0;

const result = { who, loginMs, hard: {}, soft: {} };
for (const path of pages) {
  const runs = [];
  for (let i = 0; i < RUNS; i++) {
    await p.goto(base + path, { waitUntil: 'load', timeout: 60000 });
    const nav = await p.evaluate(() => {
      const n = performance.getEntriesByType('navigation')[0];
      return {
        ttfb: Math.round(n.responseStart - n.requestStart),
        dcl: Math.round(n.domContentLoadedEventEnd - n.startTime),
        load: Math.round(n.loadEventEnd - n.startTime),
        kb: Math.round((n.transferSize || 0) / 1024),
      };
    });
    runs.push(nav);
  }
  // mediana simples
  const pick = (k) => runs.map((r) => r[k]).sort((a, b) => a - b)[Math.floor(runs.length / 2)];
  result.hard[path] = { ttfb: pick('ttfb'), dcl: pick('dcl'), load: pick('load'), kb: pick('kb') };
}
// navegação pelo menu (client-side): clica no link do menu e espera a tela trocar
const home = pages[0];
await p.goto(base + home, { waitUntil: 'load' });
const menu = await p.evaluate(() => [
  ...new Set(
    [...document.querySelectorAll('aside a[href^="/"], header nav a[href^="/"]')].map((a) =>
      a.getAttribute('href'),
    ),
  ),
]);
const targets = menu.filter((h) => pages.includes(h));
for (const path of targets) {
  const runs = [];
  for (let i = 0; i < RUNS; i++) {
    const other = targets.find((x) => x !== path);
    await p.locator(`a[href="${other}"]`).first().click();
    await p.waitForURL((u) => u.pathname === other, { timeout: 60000 });
    await p.waitForLoadState('load');
    const s = Date.now();
    const rsc = p
      .waitForResponse((r) => new URL(r.url()).pathname === path && r.request().headers()['rsc'] === '1', {
        timeout: 60000,
      })
      .catch(() => null);
    await p.locator(`a[href="${path}"]`).first().click();
    const resp = await rsc;
    await p.waitForURL((u) => u.pathname === path, { timeout: 60000 });
    if (resp) await resp.finished().catch(() => {});
    const total = Date.now() - s;
    const timing = resp ? resp.request().timing() : null;
    runs.push({ total, rscServer: timing ? Math.round(timing.responseStart - timing.requestStart) : null });
  }
  const pick = (k) => runs.map((r) => r[k] ?? 0).sort((a, b) => a - b)[Math.floor(runs.length / 2)];
  result.soft[path] = { total: pick('total'), rscServer: pick('rscServer') };
}
console.log(JSON.stringify(result, null, 1));
await b.close();
