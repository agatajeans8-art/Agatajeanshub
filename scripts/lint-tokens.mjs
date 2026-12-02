#!/usr/bin/env node
/**
 * Regras de aderência ao design system (adaptadas de referencias/_adherence.oxlintrc.json):
 * - nada de cor hex solta em TS/TSX (use tokens: var(--...) ou classes Tailwind mapeadas);
 * - nada de valor em px solto em strings/classes (use tokens de espaço/raio/tamanho);
 * - só as fontes do DS (Urbanist, Plus Jakarta Sans, Space Grotesk).
 * Exceções: tokens.css, /design, PDFs (pdf-lib usa unidades próprias), manifest/metadata.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const SRC = join(ROOT, 'src');
const ALLOW = [
  /src\/styles\//,
  /src\/app\/design\//,
  /src\/lib\/pdf\//,
  /src\/app\/manifest\.ts$/,
  /src\/app\/layout\.tsx$/,
  /src\/types\//,
  /\.css$/,
];

const rules = [
  {
    re: /['"`][^'"`\n]*#[0-9a-fA-F]{3,8}\b[^'"`\n]*['"`]/g,
    msg: 'Cor hex solta — use um token do design system',
  },
  { re: /['"`][^'"`\n]*(?<![\w.-])\d+(\.\d+)?px\b[^'"`\n]*['"`]/g, msg: 'Valor em px solto — use um token' },
  {
    re: /font-family\s*:\s*(?!['"]?(Urbanist|Plus Jakarta Sans|Space Grotesk|var\())/gi,
    msg: 'Fonte fora do design system',
  },
];

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|css)$/.test(f)) out.push(p);
  }
  return out;
}

let errors = 0;
for (const file of walk(SRC)) {
  const rel = relative(ROOT, file);
  if (ALLOW.some((a) => a.test(rel))) continue;
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, i) => {
    if (/lint-tokens-ignore/.test(line) || /^\s*(\/\/|\*)/.test(line)) return;
    for (const r of rules) {
      r.re.lastIndex = 0;
      if (r.re.test(line)) {
        errors++;
        console.error(`${rel}:${i + 1}  ${r.msg}\n    ${line.trim().slice(0, 140)}`);
      }
    }
  });
}
if (errors) {
  console.error(`\n${errors} violação(ões) do design system.`);
  process.exit(1);
}
console.log('Design tokens: ok');
