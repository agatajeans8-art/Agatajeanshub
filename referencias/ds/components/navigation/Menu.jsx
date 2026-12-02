import React from 'react';
import { Icon } from '../icons/Icon.jsx';
import { IconButton } from '../actions/IconButton.jsx';
export function Menu({ items = [], trigger, icon = 'ellipsis', label = 'Mais opções', variant = 'ghost', align = 'right', width = 200, style }) {
  const [open, setOpen] = React.useState(false);
  const [hov, setHov] = React.useState(-1);
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    const d = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const k = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', d); document.addEventListener('keydown', k);
    return () => { document.removeEventListener('mousedown', d); document.removeEventListener('keydown', k); };
  }, [open]);
  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-flex', ...style }}>
      <span onClick={() => setOpen(!open)} style={{ display: 'inline-flex', cursor: 'pointer' }}>{trigger || <IconButton icon={icon} label={label} variant={variant} size="sm" />}</span>
      {open && (
        <div role="menu" style={{ position: 'absolute', top: '100%', marginTop: 6, [align === 'left' ? 'left' : 'right']: 0, width, zIndex: 'var(--z-dropdown)', padding: 6, borderRadius: 'var(--radius-lg)', background: 'var(--glass-panel)', border: '1px solid var(--glass-border)', boxShadow: 'var(--shadow-glass-panel)', backdropFilter: 'var(--glass-blur)', WebkitBackdropFilter: 'var(--glass-blur)', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {items.map((it, i) => it.divider ? <div key={i} style={{ height: 1, margin: '4px 6px', background: 'rgba(10,10,10,.08)' }} /> : it.header ? (
            <div key={i} style={{ padding: '6px 10px 4px', font: 'var(--type-overline)', letterSpacing: 'var(--tracking-caps)', color: 'var(--text-tertiary)' }}>{it.header}</div>
          ) : (
            <button key={i} type="button" role="menuitem" disabled={it.disabled} onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(-1)} onClick={() => { setOpen(false); it.onClick && it.onClick(); }}
              style={{ display: 'flex', alignItems: 'center', gap: 10, height: 36, padding: '0 10px', border: 0, borderRadius: 'var(--radius-sm)', background: hov === i ? (it.danger ? 'var(--red-50)' : 'rgba(10,10,10,.06)') : 'transparent', color: it.danger ? 'var(--red-600)' : 'var(--text-primary)', font: '500 13px/1 var(--font-ui)', cursor: it.disabled ? 'not-allowed' : 'pointer', opacity: it.disabled ? 0.45 : 1, textAlign: 'left', whiteSpace: 'nowrap' }}>
              {it.icon && <Icon name={it.icon} size={16} />}
              <span style={{ flex: 1 }}>{it.label}</span>
              {it.shortcut && <span style={{ font: '500 11px/1 var(--font-mono)', color: 'var(--text-tertiary)' }}>{it.shortcut}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
