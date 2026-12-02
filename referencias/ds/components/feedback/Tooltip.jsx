import React from 'react';
export function Tooltip({ label, children, side = 'top', open, style }) {
  const [h, setH] = React.useState(false);
  const show = open !== undefined ? open : h;
  const pos = side === 'bottom' ? { top: '100%', marginTop: 8 } : { bottom: '100%', marginBottom: 8 };
  return (
    <span onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)} onFocus={() => setH(true)} onBlur={() => setH(false)} style={{ position: 'relative', display: 'inline-flex', ...style }}>
      {children}
      <span role="tooltip" style={{ position: 'absolute', left: '50%', ...pos, transform: 'translateX(-50%) translateY(' + (show ? 0 : side === 'bottom' ? -3 : 3) + 'px)', opacity: show ? 1 : 0, pointerEvents: 'none', zIndex: 'var(--z-dropdown)', padding: '6px 10px', borderRadius: 'var(--radius-sm)', background: 'var(--neutral-950)', color: 'var(--neutral-0)', font: '500 12px/1.3 var(--font-ui)', whiteSpace: 'nowrap', boxShadow: 'var(--shadow-md)', transition: 'opacity var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out)' }}>{label}</span>
    </span>
  );
}
