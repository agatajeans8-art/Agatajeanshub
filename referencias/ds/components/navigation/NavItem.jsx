import React from 'react';
import { Icon } from '../icons/Icon.jsx';
export function NavItem({ icon, label, active, badge, collapsed, onClick, style }) {
  const [h, setH] = React.useState(false);
  return (
    <button type="button" onClick={onClick} title={collapsed ? label : undefined} aria-current={active ? 'page' : undefined}
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start', gap: 12, width: collapsed ? 44 : '100%', height: 40, padding: collapsed ? 0 : '0 12px', border: '1px solid ' + (active ? 'var(--glass-border)' : 'transparent'), borderRadius: 'var(--radius-md)', background: active ? 'var(--glass-bg-hover)' : h ? 'var(--neutral-100)' : 'transparent', boxShadow: active ? 'var(--shadow-glass)' : 'none', color: active ? 'var(--text-primary)' : 'var(--neutral-600)', font: (active ? '600' : '500') + ' 14px/1 var(--font-ui)', cursor: 'pointer', textAlign: 'left', transition: 'background var(--dur-fast) var(--ease-out)', position: 'relative', ...style }}>
      {icon && <Icon name={icon} size={18} strokeWidth={active ? 2 : 1.75} />}
      {!collapsed && <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</span>}
      {badge !== undefined && !collapsed && <span style={{ minWidth: 20, height: 20, padding: '0 6px', borderRadius: 99, background: 'var(--neutral-950)', color: 'var(--neutral-0)', font: '600 11px/20px var(--font-ui)', textAlign: 'center' }}>{badge}</span>}
      {badge !== undefined && collapsed && <span style={{ position: 'absolute', top: 7, right: 7, width: 8, height: 8, borderRadius: 99, background: 'var(--red-500)' }} />}
    </button>
  );
}
