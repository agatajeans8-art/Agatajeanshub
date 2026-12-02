import React from 'react';
import { IconButton } from '../actions/IconButton.jsx';
import { Badge } from './Badge.jsx';
export function HeroCard({ label, value, prefix = 'R$', suffix, caption, delta, deltaTone, actions, onAdd, tone = 'dark', style }) {
  const dark = tone !== 'light';
  const dt = deltaTone || (delta && String(delta).trim().startsWith('-') ? 'danger' : 'success');
  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16, minHeight: 168, padding: 20, borderRadius: 'var(--radius-xl)', background: dark ? 'var(--gradient-sheen-dark), var(--neutral-950)' : 'var(--gradient-frost)', border: dark ? '1px solid var(--neutral-900)' : '1px solid var(--neutral-0)', boxShadow: dark ? 'none' : 'var(--shadow-inset-frost)', color: dark ? 'var(--neutral-0)' : 'var(--neutral-950)', overflow: 'hidden', ...style }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <span style={{ font: '500 15px/1.2 var(--font-ui)' }}>{label}</span>
          {onAdd && <IconButton icon="plus" size="sm" variant={dark ? 'glass-dark' : 'glass'} label="Adicionar" onClick={onAdd} />}
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginTop: 10 }}>
          <span style={{ font: '500 40px/1 var(--font-display)', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
            {prefix && <span style={{ fontSize: 24, marginRight: 4 }}>{prefix}</span>}{value}
          </span>
          {suffix && <span style={{ font: '500 13px/1 var(--font-ui)', marginTop: 4, color: dark ? 'var(--neutral-400)' : 'var(--neutral-500)' }}>{suffix}</span>}
        </div>
        {(caption || delta) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
            {delta && <Badge tone={dt} variant={dark && dt === 'success' ? 'solid' : 'soft'} dot={false} icon={dt === 'danger' ? 'trending-down' : 'trending-up'} size="sm">{delta}</Badge>}
            {caption && <span style={{ font: 'var(--type-caption)', color: dark ? 'var(--neutral-400)' : 'var(--neutral-500)' }}>{caption}</span>}
          </div>
        )}
      </div>
      {actions && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{actions}</div>}
    </div>
  );
}
