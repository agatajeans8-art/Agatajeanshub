import React from 'react';
const SRC = 'https://unpkg.com/lucide@0.469.0/dist/umd/lucide.min.js';
let tag = null;
const subs = new Set();
function ensure() {
  if (typeof window === 'undefined' || window.lucide || tag) return;
  tag = document.createElement('script');
  tag.src = SRC;
  tag.onload = () => subs.forEach((f) => f());
  document.head.appendChild(tag);
}
const pascal = (n) => String(n).replace(/(^|-)([a-z0-9])/g, (_, a, b) => b.toUpperCase());
export function Icon({ name, size = 20, strokeWidth = 1.75, color = 'currentColor', fill = 'none', style, ...rest }) {
  const [, force] = React.useState(0);
  React.useEffect(() => {
    if (window.lucide) return;
    const cb = () => force((x) => x + 1);
    subs.add(cb); ensure();
    return () => subs.delete(cb);
  }, []);
  const lib = typeof window !== 'undefined' ? window.lucide : null;
  const node = lib && ((lib.icons && lib.icons[pascal(name)]) || lib[pascal(name)]);
  const kids = node ? (node[0] === 'svg' ? node[2] : node) : [];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none', display: 'block', ...style }} {...rest}>
      {kids.map(([t, a], i) => React.createElement(t, { key: i, ...a }))}
    </svg>
  );
}
