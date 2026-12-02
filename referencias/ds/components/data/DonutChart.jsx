import React from 'react';
export function DonutChart({ segments = [], size = 160, thickness = 18, gap = 2, centerLabel, centerValue, style }) {
  const r = (size - thickness) / 2;
  const C = 2 * Math.PI * r;
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  let acc = 0;
  return (
    <div style={{ position: 'relative', width: size, height: size, flex: 'none', ...style }}>
      <svg width={size} height={size} viewBox={'0 0 ' + size + ' ' + size} style={{ transform: 'rotate(-90deg)', display: 'block' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--neutral-100)" strokeWidth={thickness} />
        {segments.map((s, i) => {
          const len = Math.max(0, (s.value / total) * C - gap);
          const el = <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={s.color} strokeWidth={thickness} strokeDasharray={len + ' ' + (C - len)} strokeDashoffset={-acc} style={{ transition: 'stroke-dasharray var(--dur-slow) var(--ease-out)' }} />;
          acc += (s.value / total) * C;
          return el;
        })}
      </svg>
      {(centerLabel || centerValue) && (
        <div style={{ position: 'absolute', inset: thickness, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          {centerLabel && <span style={{ font: '400 11px/1.2 var(--font-ui)', color: 'var(--text-secondary)' }}>{centerLabel}</span>}
          {centerValue && <span style={{ font: '500 ' + Math.round(size * 0.13) + 'px/1.1 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--text-primary)', marginTop: 2 }}>{centerValue}</span>}
        </div>
      )}
    </div>
  );
}
