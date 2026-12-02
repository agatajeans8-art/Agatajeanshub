import React from 'react';
import { Icon } from '../icons/Icon.jsx';
export function Tag({ children, icon, selected, onClick, onRemove, style }) {
  const [h, setH] = React.useState(false);
  const clickable = !!onClick;
  return (
    <span onClick={onClick} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 28, padding: onRemove ? '0 6px 0 10px' : '0 10px', borderRadius: 'var(--radius-sm)', background: selected ? 'var(--neutral-950)' : h && clickable ? 'var(--neutral-150)' : 'var(--neutral-100)', color: selected ? 'var(--neutral-0)' : 'var(--text-primary)', font: '500 12px/1 var(--font-ui)', cursor: clickable ? 'pointer' : 'default', whiteSpace: 'nowrap', transition: 'background var(--dur-fast) var(--ease-out)', ...style }}>
      {icon && <Icon name={icon} size={14} />}
      {children}
      {onRemove && (
        <button type="button" aria-label="Remover" onClick={(e) => { e.stopPropagation(); onRemove(); }} style={{ display: 'inline-flex', border: 0, padding: 2, borderRadius: 4, background: 'transparent', color: 'inherit', cursor: 'pointer', opacity: 0.7 }}>
          <Icon name="x" size={12} strokeWidth={2.25} />
        </button>
      )}
    </span>
  );
}
