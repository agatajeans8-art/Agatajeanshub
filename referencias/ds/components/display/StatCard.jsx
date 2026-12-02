import React from 'react';
import { Icon } from '../icons/Icon.jsx';
import { Badge } from './Badge.jsx';
export function StatCard({ label, value, prefix, suffix, delta, deltaTone, icon, caption, variant = 'tile', onClick, style }) {
  const tone = deltaTone || (delta && String(delta).trim().startsWith('-') ? 'danger' : 'success');
  const card = variant === 'card';
  return (
    <div onClick={onClick} style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0, padding: card ? 20 : 14, borderRadius: card ? 'var(--radius-card)' : 'var(--radius-md)', background: 'var(--surface-card)', border: '1px solid ' + (card ? 'var(--border-subtle)' : 'var(--border-default)'), boxShadow: card ? 'var(--shadow-xs)' : 'none', cursor: onClick ? 'pointer' : 'default', ...style }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {icon && <span style={{ width: 28, height: 28, borderRadius: 99, flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'var(--neutral-50)', border: '1px solid var(--border-default)', color: 'var(--neutral-950)' }}><Icon name={icon} size={15} /></span>}
        <span style={{ font: '500 13px/1.2 var(--font-ui)', color: 'var(--text-secondary)', minWidth: 0 }}>{label}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ font: '500 ' + (card ? 28 : 22) + 'px/1 var(--font-display)', letterSpacing: '-0.02em', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
          {prefix && <span style={{ fontSize: '0.62em', marginRight: 3 }}>{prefix}</span>}{value}{suffix && <span style={{ fontSize: '0.62em', color: 'var(--text-secondary)', marginLeft: 3 }}>{suffix}</span>}
        </span>
        {delta && <Badge tone={tone} dot={false} icon={tone === 'danger' ? 'trending-down' : 'trending-up'} size="sm">{delta}</Badge>}
      </div>
      {caption && <span style={{ font: 'var(--type-caption)', color: 'var(--text-secondary)' }}>{caption}</span>}
    </div>
  );
}
