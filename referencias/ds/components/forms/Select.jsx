import React from 'react';
import { Icon } from '../icons/Icon.jsx';
export function Select({ options = [], value, defaultValue, onChange, label, variant = 'field', placeholder = 'Selecione', disabled, align = 'left', style, selectStyle }) {
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const [inner, setInner] = React.useState(defaultValue !== undefined ? defaultValue : value === undefined && variant === 'pill' && opts[0] ? opts[0].value : '');
  const cur = value !== undefined ? value : inner;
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
  const pick = (v) => { if (value === undefined) setInner(v); setOpen(false); onChange && onChange(v); };
  const pill = variant === 'pill';
  const sel = opts.find((o) => o.value === cur);
  return (
    <div ref={ref} style={{ position: 'relative', display: pill ? 'inline-flex' : 'flex', flexDirection: 'column', gap: 6, minWidth: 0, ...style }}>
      {label && <span style={{ font: 'var(--type-label)', color: 'var(--text-primary)' }}>{label}</span>}
      <button type="button" disabled={disabled} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}
        style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', height: pill ? 32 : 40, padding: pill ? '0 10px 0 14px' : '0 12px', borderRadius: pill ? 'var(--radius-pill)' : 'var(--radius-control)', border: '1px solid ' + (open ? 'var(--border-focus)' : pill ? 'var(--glass-border)' : 'var(--border-strong)'), background: disabled ? 'var(--surface-sunken)' : pill ? 'var(--glass-bg)' : 'var(--surface-card)', boxShadow: pill ? 'var(--shadow-glass)' : open ? 'var(--shadow-focus)' : 'none', backdropFilter: pill ? 'var(--glass-blur)' : undefined, WebkitBackdropFilter: pill ? 'var(--glass-blur)' : undefined, color: sel ? 'var(--text-primary)' : 'var(--text-tertiary)', font: pill ? '500 13px/1 var(--font-ui)' : '400 14px/1 var(--font-body)', cursor: disabled ? 'not-allowed' : 'pointer', textAlign: 'left', whiteSpace: 'nowrap', ...selectStyle }}>
        <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{sel ? sel.label : placeholder}</span>
        <Icon name="chevron-down" size={pill ? 14 : 16} color="var(--text-secondary)" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--dur-base) var(--ease-out)' }} />
      </button>
      {open && (
        <div role="listbox" style={{ position: 'absolute', top: '100%', marginTop: 6, [align === 'right' ? 'right' : 'left']: 0, minWidth: '100%', zIndex: 'var(--z-dropdown)', padding: 6, borderRadius: 'var(--radius-lg)', background: 'var(--glass-panel)', border: '1px solid var(--glass-border)', boxShadow: 'var(--shadow-glass-panel)', backdropFilter: 'var(--glass-blur)', WebkitBackdropFilter: 'var(--glass-blur)', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {opts.map((o, i) => {
            const on = o.value === cur;
            return (
              <button key={o.value} type="button" role="option" aria-selected={on} onClick={() => pick(o.value)} onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(-1)}
                style={{ display: 'flex', alignItems: 'center', gap: 10, height: 34, padding: '0 10px', border: 0, borderRadius: 'var(--radius-sm)', background: hov === i ? 'rgba(10,10,10,.06)' : 'transparent', color: 'var(--text-primary)', font: (on ? '600' : '500') + ' 13px/1 var(--font-ui)', cursor: 'pointer', textAlign: 'left', whiteSpace: 'nowrap' }}>
                <span style={{ flex: 1 }}>{o.label}</span>
                <Icon name="check" size={14} strokeWidth={2.25} style={{ opacity: on ? 1 : 0 }} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
