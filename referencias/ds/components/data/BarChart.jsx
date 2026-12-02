import React from 'react';
export function BarChart({ data = [], series = [], height = 200, mode = 'stacked', yTicks, formatY = (v) => v, formatValue, barWidth = 18, highlightIndex, showLegend = true, style }) {
  const [hov, setHov] = React.useState(null);
  const totals = data.map((d) => (mode === 'stacked' ? series.reduce((s, se) => s + (+d[se.key] || 0), 0) : Math.max(...series.map((se) => +d[se.key] || 0))));
  const max = Math.max(1, ...totals);
  const ticks = yTicks || [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(max * f));
  const top = Math.max(max, ticks[ticks.length - 1]);
  const active = hov !== null ? hov : highlightIndex;
  const dim = hov !== null;
  const fv = formatValue || formatY;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0, ...style }}>
      {showLegend && series.length > 1 && (
        <div style={{ display: 'flex', gap: 16, justifyContent: 'flex-end' }}>
          {series.map((s) => <span key={s.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, font: '500 12px/1 var(--font-ui)', color: 'var(--text-primary)' }}><span style={{ width: 8, height: 8, borderRadius: 2, background: s.color }} />{s.label}</span>)}
        </div>
      )}
      <div style={{ display: 'flex', gap: 8 }}>
        <div style={{ position: 'relative', width: 36, height, flex: 'none' }}>
          {ticks.map((t) => <span key={t} style={{ position: 'absolute', right: 0, bottom: (t / top) * 100 + '%', transform: 'translateY(50%)', font: '400 11px/1 var(--font-ui)', color: 'var(--chart-axis)', whiteSpace: 'nowrap' }}>{formatY(t)}</span>)}
        </div>
        <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
          <div style={{ position: 'relative', height }}>
            {ticks.map((t) => <div key={t} style={{ position: 'absolute', left: 0, right: 0, bottom: (t / top) * 100 + '%', borderTop: '1px dashed var(--chart-grid)' }} />)}
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around' }}>
              {data.map((d, i) => (
                <div key={i} onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)} style={{ position: 'relative', height: '100%', flex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', cursor: 'default' }}>
                  <div style={{ display: 'flex', flexDirection: mode === 'stacked' ? 'column' : 'row', alignItems: 'flex-end', gap: 3, height: '100%', justifyContent: 'flex-end', opacity: dim && hov !== i ? 0.5 : 1, transition: 'opacity var(--dur-base) var(--ease-out)' }}>
                    {series.map((s) => {
                      const v = +d[s.key] || 0;
                      return <div key={s.key} style={{ width: mode === 'stacked' ? barWidth : Math.max(6, barWidth / series.length), height: 'calc(' + (v / top) * 100 + '% - ' + (mode === 'stacked' ? 3 : 0) + 'px)', minHeight: v > 0 ? 4 : 0, background: s.color, borderRadius: 5, transition: 'height var(--dur-slow) var(--ease-out)' }} />;
                    })}
                  </div>
                  {active === i && (
                    <div style={{ position: 'absolute', bottom: 'min(calc(' + (totals[i] / top) * 100 + '% - 24px), calc(100% - 64px))', left: i > data.length / 2 ? 'auto' : 'calc(50% + ' + (barWidth / 2 + 8) + 'px)', right: i > data.length / 2 ? 'calc(50% + ' + (barWidth / 2 + 8) + 'px)' : 'auto', zIndex: 2, padding: '8px 10px', background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', boxShadow: 'var(--shadow-md)', whiteSpace: 'nowrap', pointerEvents: 'none' }}>
                      <div style={{ font: '500 11px/1 var(--font-ui)', color: 'var(--text-secondary)', marginBottom: 6 }}>{d.label}</div>
                      {series.map((s) => <div key={s.key} style={{ display: 'flex', justifyContent: 'space-between', gap: 14, font: '400 11px/1.5 var(--font-ui)', color: 'var(--text-secondary)' }}><span>{s.label}</span><b style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{fv(+d[s.key] || 0)}</b></div>)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 8 }}>
            {data.map((d, i) => <span key={i} style={{ flex: 1, textAlign: 'center', font: '400 11px/1 var(--font-ui)', color: active === i ? 'var(--text-primary)' : 'var(--chart-axis)' }}>{d.label}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}
