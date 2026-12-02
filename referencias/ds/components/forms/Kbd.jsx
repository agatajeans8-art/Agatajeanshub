import React from 'react';
export function Kbd({ children, style }) {
  return <kbd style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 20, height: 20, padding: '0 5px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-default)', background: 'var(--neutral-0)', color: 'var(--text-secondary)', font: '500 11px/1 var(--font-mono)', ...style }}>{children}</kbd>;
}
