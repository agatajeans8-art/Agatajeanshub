import React from 'react';
import { Icon } from '../icons/Icon.jsx';
const SIZES = { sm: { h: 32, px: 14, fs: 13, ic: 16, gap: 6 }, md: { h: 40, px: 18, fs: 14, ic: 18, gap: 8 }, lg: { h: 48, px: 24, fs: 15, ic: 20, gap: 8 } };
const VARIANTS = {
  primary: { bg: 'var(--neutral-950)', hover: 'var(--neutral-800)', press: 'var(--black)', fg: 'var(--neutral-0)', bd: 'transparent' },
  secondary: { bg: 'var(--neutral-0)', hover: 'var(--neutral-50)', press: 'var(--neutral-100)', fg: 'var(--neutral-950)', bd: 'var(--border-strong)' },
  ghost: { bg: 'transparent', hover: 'var(--neutral-100)', press: 'var(--neutral-150)', fg: 'var(--neutral-950)', bd: 'transparent' },
  glass: { bg: 'var(--glass-bg)', hover: 'var(--glass-bg-hover)', press: 'var(--glass-bg)', fg: 'var(--neutral-950)', bd: 'var(--glass-border)', sh: 'var(--shadow-glass)', glass: true },
  'glass-dark': { bg: 'var(--glass-dark-bg)', hover: 'var(--glass-dark-bg-hover)', press: 'var(--glass-dark-bg)', fg: 'var(--neutral-0)', bd: 'var(--glass-dark-border)', sh: 'var(--shadow-glass-dark)', glass: true },
  success: { bg: 'var(--green-400)', hover: 'var(--green-500)', press: 'var(--green-600)', fg: 'var(--neutral-950)', bd: 'transparent' },
  danger: { bg: 'var(--red-500)', hover: 'var(--red-600)', press: 'var(--red-700)', fg: 'var(--neutral-0)', bd: 'transparent' },
};
VARIANTS.dark = VARIANTS.primary;
export function Button({ variant = 'primary', size = 'md', iconLeft, iconRight, fullWidth, disabled, children, style, onClick, type = 'button', ...rest }) {
  const [h, setH] = React.useState(false);
  const [p, setP] = React.useState(false);
  const v = VARIANTS[variant] || VARIANTS.primary;
  const s = SIZES[size] || SIZES.md;
  const bg = disabled ? v.bg : p ? v.press : h ? v.hover : v.bg;
  return (
    <button type={type} disabled={disabled} onClick={onClick}
      onMouseEnter={() => setH(true)} onMouseLeave={() => { setH(false); setP(false); }} onMouseDown={() => setP(true)} onMouseUp={() => setP(false)}
      style={{ display: fullWidth ? 'flex' : 'inline-flex', width: fullWidth ? '100%' : undefined, alignItems: 'center', justifyContent: 'center', gap: s.gap, height: s.h, padding: '0 ' + s.px + 'px', borderRadius: 'var(--radius-pill)', border: '1px solid ' + v.bd, background: bg, color: v.fg, boxShadow: v.sh || 'none', backdropFilter: v.glass ? 'var(--glass-blur)' : undefined, WebkitBackdropFilter: v.glass ? 'var(--glass-blur)' : undefined, font: '600 ' + s.fs + 'px/1 var(--font-ui)', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.45 : 1, transform: p && !disabled ? 'scale(0.98)' : 'none', transition: 'background var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out)', whiteSpace: 'nowrap', flex: fullWidth ? '1 1 auto' : 'none', ...style }} {...rest}>
      {iconLeft && <Icon name={iconLeft} size={s.ic} />}
      {children}
      {iconRight && <Icon name={iconRight} size={s.ic} />}
    </button>
  );
}
