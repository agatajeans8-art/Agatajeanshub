import React from 'react';
import { Icon } from '../icons/Icon.jsx';
const SZ = { sm: 32, md: 40, lg: 44 };
const V = {
  glass: { bg: 'var(--glass-bg)', hover: 'var(--glass-bg-hover)', fg: 'var(--neutral-950)', sh: 'var(--shadow-glass)', bd: '1px solid var(--glass-border)', glass: true },
  'glass-dark': { bg: 'var(--glass-dark-bg)', hover: 'var(--glass-dark-bg-hover)', fg: 'var(--neutral-0)', sh: 'var(--shadow-glass-dark)', bd: '1px solid var(--glass-dark-border)', glass: true },
  solid: { bg: 'var(--neutral-0)', hover: 'var(--neutral-50)', fg: 'var(--neutral-950)', sh: 'var(--shadow-xs)', bd: '1px solid var(--border-subtle)' },
  dark: { bg: 'var(--neutral-950)', hover: 'var(--neutral-800)', fg: 'var(--neutral-0)', sh: 'none', bd: '1px solid transparent' },
  ghost: { bg: 'transparent', hover: 'var(--neutral-100)', fg: 'var(--neutral-950)', sh: 'none', bd: '1px solid transparent' },
  outline: { bg: 'transparent', hover: 'var(--neutral-50)', fg: 'var(--neutral-950)', sh: 'none', bd: '1px solid var(--border-strong)' },
};
V.frost = V.glass;
export function IconButton({ icon, variant = 'glass', size = 'md', label, dot, disabled, onClick, style, ...rest }) {
  const [h, setH] = React.useState(false);
  const [p, setP] = React.useState(false);
  const v = V[variant] || V.glass;
  const d = SZ[size] || SZ.md;
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick}
      onMouseEnter={() => setH(true)} onMouseLeave={() => { setH(false); setP(false); }} onMouseDown={() => setP(true)} onMouseUp={() => setP(false)}
      style={{ position: 'relative', width: d, height: d, flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 'var(--radius-pill)', border: v.bd, background: h && !disabled ? v.hover : v.bg, color: v.fg, boxShadow: v.sh, backdropFilter: v.glass ? 'var(--glass-blur)' : undefined, WebkitBackdropFilter: v.glass ? 'var(--glass-blur)' : undefined, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.45 : 1, padding: 0, transform: p && !disabled ? 'scale(0.96)' : 'none', transition: 'background var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out)', ...style }} {...rest}>
      <Icon name={icon} size={d <= 32 ? 16 : 18} />
      {dot && <span style={{ position: 'absolute', top: d * 0.2, right: d * 0.22, width: 8, height: 8, borderRadius: 99, background: 'var(--red-500)', boxShadow: '0 0 0 2px var(--neutral-0)' }} />}
    </button>
  );
}
