import React from 'react';
import { Icon } from '../icons/Icon.jsx';
import { Kbd } from './Kbd.jsx';
export function SearchInput({ placeholder = 'Buscar…', value, defaultValue, onChange, shortcut = ['⌘', 'F'], size = 'md', style, ...rest }) {
  const [f, setF] = React.useState(false);
  const h = size === 'sm' ? 34 : 40;
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 8, height: h, padding: '0 8px 0 12px', minWidth: 0, background: 'var(--surface-card)', border: '1px solid ' + (f ? 'var(--border-focus)' : 'var(--border-default)'), borderRadius: 'var(--radius-control)', boxShadow: f ? 'var(--shadow-focus)' : 'none', color: 'var(--text-secondary)', transition: 'border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out)', ...style }}>
      <Icon name="search" size={16} />
      <input type="search" value={value} defaultValue={defaultValue} onChange={onChange} placeholder={placeholder} onFocus={() => setF(true)} onBlur={() => setF(false)}
        style={{ flex: 1, minWidth: 0, border: 0, outline: 0, background: 'transparent', boxShadow: 'none', padding: 0, font: '400 13px/1 var(--font-ui)', color: 'var(--text-primary)' }} {...rest} />
      {shortcut && shortcut.length > 0 && <span style={{ display: 'flex', gap: 3 }}>{shortcut.map((k) => <Kbd key={k}>{k}</Kbd>)}</span>}
    </label>
  );
}
