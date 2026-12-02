import React from 'react';
export function DotMeter({ value = 0, total = 10, tone = 'ink', size = 20, style }) {
  const ok = tone === 'success' || tone === 'lime';
  const ring = ok ? 'var(--green-600)' : 'var(--neutral-950)';
  const fill = ok ? 'var(--green-400)' : 'var(--neutral-950)';
  return (
    <div role="meter" aria-valuenow={value} aria-valuemax={total} style={{ display: 'flex', gap: Math.round(size * 0.2), ...style }}>
      {Array.from({ length: total }).map((_, i) => {
        const on = i < Math.round(value);
        return (
          <span key={i} style={{ width: size, height: size, borderRadius: 99, flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '2px solid ' + (on ? ring : 'var(--neutral-200)'), background: 'var(--neutral-0)' }}>
            <span style={{ width: '62%', height: '62%', borderRadius: 99, background: on ? fill : 'var(--neutral-0)', boxShadow: on ? 'none' : 'inset 0 0 0 1px var(--neutral-200)' }} />
          </span>
        );
      })}
    </div>
  );
}
