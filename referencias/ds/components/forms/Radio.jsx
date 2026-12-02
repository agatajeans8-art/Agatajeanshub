import React from 'react';
export function Radio({ checked, onChange, label, description, disabled, name, value, style }) {
  return (
    <label onClick={(e) => { e.preventDefault(); if (!disabled && onChange) onChange(value); }} style={{ display: 'inline-flex', alignItems: description ? 'flex-start' : 'center', gap: 10, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.45 : 1, ...style }}>
      <span role="radio" aria-checked={!!checked} data-name={name} style={{ width: 18, height: 18, flex: 'none', marginTop: description ? 1 : 0, borderRadius: 99, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid ' + (checked ? 'var(--neutral-950)' : 'var(--neutral-300)'), background: checked ? 'var(--neutral-950)' : 'var(--neutral-0)', transition: 'background var(--dur-fast) var(--ease-out)' }}>
        {checked && <span style={{ width: 6, height: 6, borderRadius: 99, background: 'var(--neutral-0)' }} />}
      </span>
      {(label || description) && (
        <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {label && <span style={{ font: '500 14px/1.2 var(--font-ui)', color: 'var(--text-primary)' }}>{label}</span>}
          {description && <span style={{ font: 'var(--type-caption)', color: 'var(--text-secondary)' }}>{description}</span>}
        </span>
      )}
    </label>
  );
}
