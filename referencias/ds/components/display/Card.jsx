import React from 'react';
const V = {
  default: { background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-xs)', color: 'var(--text-primary)', radius: 'var(--radius-card)' },
  sunken: { background: 'var(--surface-sunken)', border: '1px solid transparent', boxShadow: 'none', color: 'var(--text-primary)', radius: 'var(--radius-card)' },
  outline: { background: 'transparent', border: '1px solid var(--border-default)', boxShadow: 'none', color: 'var(--text-primary)', radius: 'var(--radius-card)' },
  inverse: { background: 'var(--surface-inverse)', border: '1px solid transparent', boxShadow: 'none', color: 'var(--text-inverse)', radius: 'var(--radius-card)' },
  frost: { background: 'var(--gradient-frost)', border: '1px solid rgba(255,255,255,.7)', boxShadow: 'var(--shadow-inset-frost)', color: 'var(--text-primary)', radius: 'var(--radius-showcase)' },
  glass: { background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', boxShadow: 'var(--shadow-glass)', color: 'var(--text-primary)', radius: 'var(--radius-card)', blur: true },
};
export function Card({ title, subtitle, action, children, variant = 'default', padding = 20, style, bodyStyle, ...rest }) {
  const v = V[variant] || V.default;
  return (
    <section style={{ background: v.background, border: v.border, boxShadow: v.boxShadow, color: v.color, borderRadius: v.radius, backdropFilter: v.blur ? 'var(--glass-blur)' : undefined, WebkitBackdropFilter: v.blur ? 'var(--glass-blur)' : undefined, padding, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16, ...style }} {...rest}>
      {(title || action) && (
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 32 }}>
          <div style={{ minWidth: 0 }}>
            {title && <h3 style={{ margin: 0, font: 'var(--type-card-title)', color: 'inherit' }}>{title}</h3>}
            {subtitle && <div style={{ font: 'var(--type-caption)', color: variant === 'inverse' ? 'var(--neutral-400)' : 'var(--text-secondary)', marginTop: 2 }}>{subtitle}</div>}
          </div>
          {action && <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 'none' }}>{action}</div>}
        </header>
      )}
      {children !== undefined && <div style={{ minWidth: 0, ...bodyStyle }}>{children}</div>}
    </section>
  );
}
