import React from 'react';
import { Checkbox } from '../forms/Checkbox.jsx';
import { Icon } from '../icons/Icon.jsx';
export function DataTable({ columns = [], rows = [], rowKey = 'id', selectable, selected, onSelectChange, onRowClick, dense, emptyText = 'Nenhum registro encontrado.', style }) {
  const [inner, setInner] = React.useState([]);
  const [hover, setHover] = React.useState(null);
  const sel = selected !== undefined ? selected : inner;
  const setSel = (s) => { if (selected === undefined) setInner(s); onSelectChange && onSelectChange(s); };
  const ids = rows.map((r, i) => (r[rowKey] !== undefined ? r[rowKey] : i));
  const all = ids.length > 0 && ids.every((id) => sel.includes(id));
  const some = !all && ids.some((id) => sel.includes(id));
  const padY = dense ? 8 : 12;
  const th = { textAlign: 'left', padding: '0 12px', height: 36, background: 'var(--neutral-50)', color: 'var(--text-secondary)', font: '500 12px/1 var(--font-ui)', whiteSpace: 'nowrap', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' };
  return (
    <div style={{ width: '100%', overflowX: 'auto', ...style }}>
      <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, minWidth: 560 }}>
        <thead>
          <tr>
            {selectable && <th style={{ ...th, width: 40, borderLeft: '1px solid var(--border-subtle)', borderRadius: '10px 0 0 10px' }}><Checkbox checked={all} indeterminate={some} onChange={() => setSel(all ? [] : ids)} /></th>}
            {columns.map((c, i) => (
              <th key={c.key} style={{ ...th, textAlign: c.align || 'left', width: c.width, ...(i === 0 && !selectable ? { borderLeft: '1px solid var(--border-subtle)', borderRadius: '10px 0 0 10px' } : {}), ...(i === columns.length - 1 ? { borderRight: '1px solid var(--border-subtle)', borderRadius: '0 10px 10px 0' } : {}) }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>{c.label}{c.sortable && <Icon name="chevrons-up-down" size={12} />}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={columns.length + (selectable ? 1 : 0)} style={{ padding: '32px 12px', textAlign: 'center', font: 'var(--type-body-sm)', color: 'var(--text-secondary)' }}>{emptyText}</td></tr>}
          {rows.map((r, ri) => {
            const id = ids[ri];
            const on = sel.includes(id);
            const bg = on ? 'var(--neutral-50)' : hover === ri ? 'var(--neutral-25)' : 'transparent';
            return (
              <tr key={id} onClick={onRowClick ? () => onRowClick(r) : undefined} onMouseEnter={() => setHover(ri)} onMouseLeave={() => setHover(null)} style={{ cursor: onRowClick ? 'pointer' : 'default' }}>
                {selectable && <td style={{ padding: padY + 'px 12px', borderBottom: '1px solid var(--border-subtle)', background: bg }} onClick={(e) => e.stopPropagation()}><Checkbox checked={on} onChange={() => setSel(on ? sel.filter((x) => x !== id) : [...sel, id])} /></td>}
                {columns.map((c) => (
                  <td key={c.key} style={{ padding: padY + 'px 12px', borderBottom: '1px solid var(--border-subtle)', textAlign: c.align || 'left', font: '400 13px/1.35 var(--font-body)', color: 'var(--text-primary)', background: bg, whiteSpace: c.wrap ? 'normal' : 'nowrap', fontVariantNumeric: c.align === 'right' ? 'tabular-nums' : 'normal', transition: 'background var(--dur-fast) var(--ease-out)' }}>
                    {c.render ? c.render(r) : r[c.key]}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
