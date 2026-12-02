import React from 'react';
import { Icon } from '../icons/Icon.jsx';
export function SegmentedControl({ options = [], value, defaultValue, onChange, variant = 'light', size = 'md', fullWidth, style }) {
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const [inner, setInner] = React.useState(defaultValue !== undefined ? defaultValue : opts[0] && opts[0].value);
  const cur = value !== undefined ? value : inner;
  const pick = (v) => { if (value === undefined) setInner(v); onChange && onChange(v); };
  const h = size === 'sm' ? 28 : 34;
  const dark = variant === 'dark';
  return (
    <div role="radiogroup" style={{ display: fullWidth ? 'flex' : 'inline-flex', padding: 3, gap: 2, borderRadius: 'var(--radius-pill)', background: 'var(--neutral-150)', ...style }}>
      {opts.map((o) => {
        const on = o.value === cur;
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on} onClick={() => pick(o.value)}
            style={{ flex: fullWidth ? 1 : 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, height: h, padding: '0 ' + (size === 'sm' ? 10 : 14) + 'px', border: 0, borderRadius: 'var(--radius-pill)', background: on ? (dark ? 'var(--neutral-950)' : 'var(--glass-bg-hover)') : 'transparent', color: on ? (dark ? 'var(--neutral-0)' : 'var(--text-primary)') : 'var(--text-secondary)', boxShadow: on && !dark ? 'var(--shadow-glass)' : 'none', font: (on ? '600' : '500') + ' ' + (size === 'sm' ? 12 : 13) + 'px/1 var(--font-ui)', cursor: 'pointer', whiteSpace: 'nowrap', transition: 'background var(--dur-base) var(--ease-out), color var(--dur-base) var(--ease-out)' }}>
            {o.icon && <Icon name={o.icon} size={14} />}{o.label}
          </button>
        );
      })}
    </div>
  );
}
