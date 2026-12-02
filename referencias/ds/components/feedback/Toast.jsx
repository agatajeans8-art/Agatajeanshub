import React from 'react';
import { Icon } from '../icons/Icon.jsx';
const T = { success: ['check', 'var(--green-100)', 'var(--green-700)'], warning: ['triangle-alert', 'var(--amber-100)', 'var(--amber-700)'], danger: ['circle-x', 'var(--red-100)', 'var(--red-600)'], info: ['info', 'var(--sky-100)', 'var(--sky-600)'] };
export function Toast({ tone = 'success', title, message, actionLabel, onAction, onClose, dark, style }) {
  const [ic, bg, fg] = T[tone] || T.success;
  return (
    <div role="status" style={{ display: 'flex', alignItems: 'flex-start', gap: 12, width: 360, maxWidth: '100%', padding: '14px 14px 14px 16px', borderRadius: 'var(--radius-lg)', background: dark ? 'var(--neutral-950)' : 'var(--glass-panel)', backdropFilter: dark ? undefined : 'var(--glass-blur)', WebkitBackdropFilter: dark ? undefined : 'var(--glass-blur)', color: dark ? 'var(--neutral-0)' : 'var(--text-primary)', boxShadow: 'var(--shadow-lg)', border: dark ? 'none' : '1px solid var(--glass-border)', ...style }}>
      <span style={{ width: 32, height: 32, flex: 'none', borderRadius: 99, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: bg, color: fg }}><Icon name={ic} size={16} strokeWidth={2.25} /></span>
      <div style={{ flex: 1, minWidth: 0, paddingTop: 1 }}>
        {title && <div style={{ font: '600 14px/1.3 var(--font-ui)' }}>{title}</div>}
        {message && <div style={{ font: '400 13px/1.4 var(--font-body)', color: dark ? 'var(--neutral-400)' : 'var(--text-secondary)', marginTop: 2 }}>{message}</div>}
        {actionLabel && <button type="button" onClick={onAction} style={{ marginTop: 8, padding: 0, border: 0, background: 'transparent', color: dark ? 'var(--neutral-0)' : 'var(--neutral-950)', textDecoration: 'underline', textUnderlineOffset: 3, font: '600 13px/1 var(--font-ui)', cursor: 'pointer' }}>{actionLabel} →</button>}
      </div>
      {onClose && <button type="button" aria-label="Fechar" onClick={onClose} style={{ display: 'inline-flex', padding: 4, border: 0, borderRadius: 6, background: 'transparent', color: 'inherit', opacity: 0.6, cursor: 'pointer' }}><Icon name="x" size={14} /></button>}
    </div>
  );
}
