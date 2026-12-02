import React from 'react';
export function Avatar({ src, name = '', size = 32, status, ring, style }) {
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map((s) => s[0]).join('').toUpperCase();
  const sc = { online: 'var(--green-500)', away: 'var(--amber-500)', offline: 'var(--neutral-300)' }[status];
  return (
    <span title={name} style={{ position: 'relative', display: 'inline-flex', width: size, height: size, flex: 'none', ...style }}>
      <span style={{ width: '100%', height: '100%', borderRadius: 99, overflow: 'hidden', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'var(--neutral-150)', color: 'var(--neutral-950)', font: '600 ' + Math.round(size * 0.38) + 'px/1 var(--font-ui)', boxShadow: ring ? '0 0 0 2px var(--neutral-0)' : 'none' }}>
        {src ? <img src={src} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
      </span>
      {sc && <span style={{ position: 'absolute', right: 0, bottom: 0, width: Math.max(8, size * 0.28), height: Math.max(8, size * 0.28), borderRadius: 99, background: sc, boxShadow: '0 0 0 2px var(--neutral-0)' }} />}
    </span>
  );
}
