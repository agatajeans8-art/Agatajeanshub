import React from 'react';
import { Icon } from '../icons/Icon.jsx';
export function Input({ label, hint, error, iconLeft, suffix, size = 'md', value, defaultValue, onChange, placeholder, type = 'text', disabled, style, inputStyle, id, ...rest }) {
  const [f, setF] = React.useState(false);
  const auto = React.useId();
  const iid = id || auto;
  const h = size === 'sm' ? 32 : size === 'lg' ? 48 : 40;
  const bd = error ? 'var(--red-500)' : f ? 'var(--border-focus)' : 'var(--border-strong)';
  return (
    <label htmlFor={iid} style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0, ...style }}>
      {label && <span style={{ font: 'var(--type-label)', color: 'var(--text-primary)' }}>{label}</span>}
      <span style={{ display: 'flex', alignItems: 'center', gap: 8, height: h, padding: '0 12px', background: disabled ? 'var(--surface-sunken)' : 'var(--surface-card)', border: '1px solid ' + bd, borderRadius: 'var(--radius-control)', boxShadow: f ? (error ? '0 0 0 3px rgba(229,72,77,.18)' : 'var(--shadow-focus)') : 'none', color: 'var(--text-secondary)', transition: 'border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out)' }}>
        {iconLeft && <Icon name={iconLeft} size={18} />}
        <input id={iid} type={type} value={value} defaultValue={defaultValue} onChange={onChange} placeholder={placeholder} disabled={disabled}
          onFocus={() => setF(true)} onBlur={() => setF(false)}
          style={{ flex: 1, minWidth: 0, height: '100%', border: 0, outline: 0, background: 'transparent', boxShadow: 'none', padding: 0, font: '400 14px/1 var(--font-body)', color: 'var(--text-primary)', ...inputStyle }} {...rest} />
        {suffix && <span style={{ font: 'var(--type-caption)', color: 'var(--text-secondary)', flex: 'none' }}>{suffix}</span>}
      </span>
      {(error || hint) && <span style={{ font: 'var(--type-caption)', color: error ? 'var(--red-500)' : 'var(--text-secondary)' }}>{error || hint}</span>}
    </label>
  );
}
