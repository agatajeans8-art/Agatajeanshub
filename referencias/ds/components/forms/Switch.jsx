import React from 'react';
export function Switch({ checked, defaultChecked, onChange, label, disabled, size = 'md', style }) {
  const [inner, setInner] = React.useState(!!defaultChecked);
  const on = checked !== undefined ? checked : inner;
  const w = size === 'sm' ? 30 : 38, h = size === 'sm' ? 18 : 22, k = h - 4;
  const toggle = () => { if (disabled) return; if (checked === undefined) setInner(!on); onChange && onChange(!on); };
  return (
    <label onClick={(e) => { e.preventDefault(); toggle(); }} style={{ display: 'inline-flex', alignItems: 'center', gap: 10, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.45 : 1, font: '500 14px/1.2 var(--font-ui)', color: 'var(--text-primary)', ...style }}>
      <span role="switch" aria-checked={on} style={{ position: 'relative', width: w, height: h, flex: 'none', borderRadius: 99, background: on ? 'var(--neutral-950)' : 'var(--neutral-200)', transition: 'background var(--dur-base) var(--ease-out)' }}>
        <span style={{ position: 'absolute', top: 2, left: 2, width: k, height: k, borderRadius: 99, background: 'var(--neutral-0)', boxShadow: 'var(--shadow-sm)', transform: on ? 'translateX(' + (w - h) + 'px)' : 'none', transition: 'transform var(--dur-base) var(--ease-spring), background var(--dur-base) var(--ease-out)' }} />
      </span>
      {label}
    </label>
  );
}
