import React from 'react';
import { IconButton } from '../actions/IconButton.jsx';
import { Icon } from '../icons/Icon.jsx';
export function Dialog({ open, onClose, title, description, icon, children, footer, width = 480, contained, style }) {
  React.useEffect(() => {
    if (!open) return;
    const k = (e) => { if (e.key === 'Escape' && onClose) onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div onClick={onClose} style={{ position: contained ? 'absolute' : 'fixed', inset: 0, zIndex: 'var(--z-modal)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: 'var(--surface-overlay)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)' }}>
      <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} style={{ position: 'relative', width: '100%', maxWidth: width, maxHeight: '100%', overflow: 'auto', background: 'var(--surface-card)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-lg)', padding: 24, ...style }}>
        {onClose && <IconButton icon="x" variant="ghost" size="sm" label="Fechar" onClick={onClose} style={{ position: 'absolute', top: 16, right: 16 }} />}
        {icon && <span style={{ width: 44, height: 44, borderRadius: 99, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'var(--neutral-100)', color: 'var(--neutral-950)', marginBottom: 16 }}><Icon name={icon} size={20} /></span>}
        {title && <h2 style={{ margin: 0, font: '600 20px/1.25 var(--font-display)', paddingRight: 32 }}>{title}</h2>}
        {description && <p style={{ margin: '6px 0 0', font: 'var(--type-body-sm)', color: 'var(--text-secondary)' }}>{description}</p>}
        {children && <div style={{ marginTop: 20 }}>{children}</div>}
        {footer && <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>{footer}</div>}
      </div>
    </div>
  );
}
