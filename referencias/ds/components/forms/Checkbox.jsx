import React from 'react';
import { Icon } from '../icons/Icon.jsx';
export function Checkbox({ checked, defaultChecked, indeterminate, onChange, label, disabled, style }) {
  const [inner, setInner] = React.useState(!!defaultChecked);
  const on = checked !== undefined ? checked : inner;
  const active = on || indeterminate;
  const toggle = () => { if (disabled) return; if (checked === undefined) setInner(!on); onChange && onChange(!on); };
  return (
    <label onClick={(e) => { e.preventDefault(); toggle(); }} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.45 : 1, font: '500 14px/1.2 var(--font-ui)', color: 'var(--text-primary)', ...style }}>
      <span role="checkbox" aria-checked={indeterminate ? 'mixed' : on} style={{ width: 18, height: 18, flex: 'none', borderRadius: 5, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid ' + (active ? 'var(--neutral-950)' : 'var(--neutral-300)'), background: active ? 'var(--neutral-950)' : 'var(--neutral-0)', color: 'var(--neutral-0)', transition: 'background var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out)' }}>
        {indeterminate ? <Icon name="minus" size={12} strokeWidth={3} /> : on ? <Icon name="check" size={12} strokeWidth={3} /> : null}
      </span>
      {label}
    </label>
  );
}
