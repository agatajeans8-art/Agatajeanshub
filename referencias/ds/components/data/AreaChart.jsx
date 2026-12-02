import React from 'react';
function smooth(pts) {
  if (pts.length < 2) return '';
  let d = 'M' + pts[0][0] + ',' + pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ' C' + c1x + ',' + c1y + ' ' + c2x + ',' + c2y + ' ' + p2[0] + ',' + p2[1];
  }
  return d;
}
export function AreaChart({ data = [], labels = [], height = 180, color = 'var(--neutral-950)', lineColor = 'var(--neutral-950)', formatY = (v) => v, formatValue, yTicks = 4, highlightIndex, style }) {
  const [hov, setHov] = React.useState(null);
  const gid = 'ag' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const W = 1000, H = 300;
  const max = Math.max(...data, 1) * 1.1, min = 0;
  const pts = data.map((v, i) => [data.length === 1 ? W / 2 : (i / (data.length - 1)) * W, H - ((v - min) / (max - min)) * H]);
  const line = smooth(pts);
  const area = line + ' L' + W + ',' + H + ' L0,' + H + ' Z';
  const ticks = Array.from({ length: yTicks + 1 }).map((_, i) => (max / yTicks) * i);
  const a = hov !== null ? hov : highlightIndex;
  const fv = formatValue || formatY;
  return (
    <div style={{ display: 'flex', gap: 8, minWidth: 0, ...style }}>
      <div style={{ position: 'relative', width: 40, height, flex: 'none' }}>
        {ticks.map((t, i) => <span key={i} style={{ position: 'absolute', right: 0, bottom: (t / max) * 100 + '%', transform: 'translateY(50%)', font: '400 11px/1 var(--font-ui)', color: 'var(--chart-axis)', whiteSpace: 'nowrap' }}>{formatY(Math.round(t))}</span>)}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ position: 'relative', height }} onMouseLeave={() => setHov(null)}>
          {ticks.map((t, i) => <div key={i} style={{ position: 'absolute', left: 0, right: 0, bottom: (t / max) * 100 + '%', borderTop: '1px dashed var(--chart-grid)' }} />)}
          <svg viewBox={'0 0 ' + W + ' ' + H} preserveAspectRatio="none" width="100%" height="100%" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
            <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" style={{ stopColor: color, stopOpacity: 0.2 }} /><stop offset="100%" style={{ stopColor: color, stopOpacity: 0 }} /></linearGradient></defs>
            <path d={area} fill={'url(#' + gid + ')'} />
            <path d={line} fill="none" stroke={lineColor} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex' }}>
            {data.map((_, i) => <div key={i} onMouseEnter={() => setHov(i)} style={{ flex: 1 }} />)}
          </div>
          {a !== null && a !== undefined && pts[a] && (
            <>
              <div style={{ position: 'absolute', left: (pts[a][0] / W) * 100 + '%', top: (pts[a][1] / H) * 100 + '%', bottom: 0, borderLeft: '1px dashed var(--neutral-400)', pointerEvents: 'none' }} />
              <div style={{ position: 'absolute', left: (pts[a][0] / W) * 100 + '%', top: (pts[a][1] / H) * 100 + '%', width: 12, height: 12, marginLeft: -6, marginTop: -6, borderRadius: 99, background: lineColor, boxShadow: '0 0 0 3px var(--neutral-0), 0 0 0 4px var(--neutral-300)', pointerEvents: 'none' }} />
              <div style={{ position: 'absolute', left: (pts[a][0] / W) * 100 + '%', top: (pts[a][1] / H) * 100 + '%', transform: 'translate(' + (a > data.length * 0.7 ? 'calc(-100% - 12px)' : '12px') + ', -50%)', padding: '8px 10px', background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', boxShadow: 'var(--shadow-md)', whiteSpace: 'nowrap', pointerEvents: 'none', zIndex: 2 }}>
                <div style={{ font: '400 11px/1 var(--font-ui)', color: 'var(--text-secondary)' }}>{labels[a]}</div>
                <div style={{ font: '600 14px/1.2 var(--font-display)', color: 'var(--text-primary)', marginTop: 4 }}>{fv(data[a])}</div>
              </div>
            </>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
          {labels.map((l, i) => <span key={i} style={{ font: '400 11px/1 var(--font-ui)', color: a === i ? 'var(--text-primary)' : 'var(--chart-axis)' }}>{l}</span>)}
        </div>
      </div>
    </div>
  );
}
