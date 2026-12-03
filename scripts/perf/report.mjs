import { readFileSync } from 'node:fs';
for (const f of process.argv.slice(2)) {
  const r = JSON.parse(readFileSync(f, 'utf8'));
  console.log(`== ${r.who} · login ${r.loginMs} ms`);
  for (const [k, v] of Object.entries(r.hard))
    console.log(
      `${k.padEnd(24)} servidor ${String(v.ttfb).padStart(5)} | DCL ${String(v.dcl).padStart(5)} | load ${String(v.load).padStart(5)} | menu ${r.soft[k] ? `${String(r.soft[k].total).padStart(5)} (servidor ${r.soft[k].rscServer})` : '    -'}`,
    );
}
