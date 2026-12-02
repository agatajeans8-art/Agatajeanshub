import React from 'react';
import { Icon } from '../icons/Icon.jsx';
export function Badge({ tone = 'success', variant = 'soft', dot = true, icon, size = 'md', children, style }) {
  const fg = 'var(--status-' + tone + '-fg)';
  const bg = 'var(--status-' + tone + '-bg)';
  const solid = variant === 'solid';
  const solidBg = tone === 'success' ? 'var(--green-400)' : tone === 'neutral' ? 'var(--neutral-950)' : fg;
  const solidFg = tone === 'success' ? 'var(--neutral-950)' : 'var(--neutral-0)';
  const h = size === 'sm' ? 20 : 24;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: h, padding: '0 ' + (size === 'sm' ? 6 : 8) + 'px', borderRadius: 'var(--radius-xs)', background: solid ? solidBg : variant === 'outline' ? 'transparent' : bg, border: variant === 'outline' ? '1px solid currentColor' : '1px solid transparent', color: solid ? solidFg : fg, font: '600 ' + (size === 'sm' ? 11 : 12) + 'px/1 var(--font-ui)', whiteSpace: 'nowrap', flex: 'none', ...style }}>
      {icon ? <Icon name={icon} size={12} strokeWidth={2.25} /> : dot ? <span style={{ width: 6, height: 6, borderRadius: 99, background: 'currentColor' }} /> : null}
      {children}
    </span>
  );
}
