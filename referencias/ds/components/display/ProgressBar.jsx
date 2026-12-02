import React from 'react';
export function ProgressBar({ value = 0, max = 100, variant = 'ink', height = 8, label, valueLabel, style }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const head = (label || valueLabel) && (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, marginBottom: 8 }}>
      <span style={{ font: 'var(--type-caption)', color: 'var(--text-secondary)' }}>{label}</span>
      <span style={{ font: '600 13px/1 var(--font-ui)', color: 'var(--text-primary)' }}>{valueLabel !== undefined ? valueLabel : Math.round(pct) + '%'}</span>
    </div>
  );
  if (variant === 'split') {
    return (
      <div style={style}>
        {head}
        <div style={{ display: 'flex', gap: 4, height }}>
          <div style={{ width: pct + '%', background: 'var(--neutral-950)', borderRadius: 4, transition: 'width var(--dur-slow) var(--ease-out)' }} />
          <div style={{ flex: 1, background: 'var(--neutral-200)', borderRadius: 4 }} />
        </div>
      </div>
    );
  }
  const fill = variant === 'success' || variant === 'lime' ? 'var(--green-400)' : variant === 'warning' ? 'var(--amber-500)' : variant === 'danger' ? 'var(--red-500)' : variant === 'neutral' ? 'var(--neutral-400)' : 'var(--neutral-950)';
  return (
    <div style={style}>
      {head}
      <div role="progressbar" aria-valuenow={value} aria-valuemax={max} style={{ height, borderRadius: 99, background: 'var(--neutral-100)', overflow: 'hidden' }}>
        <div style={{ width: pct + '%', height: '100%', background: fill, borderRadius: 99, transition: 'width var(--dur-slow) var(--ease-out)' }} />
      </div>
    </div>
  );
}
