import React from 'react';
export function Tabs({ items = [], value, defaultValue, onChange, fullWidth, style }) {
  const [inner, setInner] = React.useState(defaultValue !== undefined ? defaultValue : items[0] && items[0].id);
  const cur = value !== undefined ? value : inner;
  const pick = (id) => { if (value === undefined) setInner(id); onChange && onChange(id); };
  return (
    <div role="tablist" style={{ display: 'flex', gap: fullWidth ? 0 : 24, boxShadow: 'inset 0 -1px 0 var(--border-subtle)', overflowX: 'auto', overflowY: 'hidden', scrollbarWidth: 'none', ...style }}>
      {items.map((it) => {
        const on = it.id === cur;
        return (
          <button key={it.id} role="tab" aria-selected={on} type="button" onClick={() => pick(it.id)}
            style={{ flex: fullWidth ? 1 : 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '10px 2px', border: 0, borderBottom: '2px solid ' + (on ? 'var(--neutral-950)' : 'transparent'), background: 'transparent', color: on ? 'var(--text-primary)' : 'var(--text-secondary)', font: (on ? '600' : '500') + ' 13px/1.2 var(--font-ui)', cursor: 'pointer', whiteSpace: 'nowrap', transition: 'color var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out)' }}>
            {it.label}
            {it.meta !== undefined && <span style={{ font: '400 11px/1 var(--font-ui)', color: 'var(--text-tertiary)' }}>({it.meta})</span>}
            {it.count !== undefined && <span style={{ minWidth: 18, height: 18, padding: '0 5px', borderRadius: 99, background: on ? 'var(--neutral-950)' : 'var(--neutral-100)', color: on ? 'var(--neutral-0)' : 'var(--neutral-600)', font: '600 11px/18px var(--font-ui)' }}>{it.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
