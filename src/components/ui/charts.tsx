'use client';

import { useId, useState } from 'react';
import { cn } from '@/lib/cn';

/** Formatos serializáveis (usáveis a partir de Server Components). */
export type ValueFormat = 'brl' | 'cents' | 'brl_compact' | 'int' | 'pcs';
const brlFmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export function formatChartValue(v: number, f: ValueFormat): string {
  switch (f) {
    case 'brl':
      return brlFmt.format(v).replace(/\u00a0/g, ' ');
    case 'cents':
      return brlFmt.format(v / 100).replace(/\u00a0/g, ' ');
    case 'brl_compact':
      return v >= 1000
        ? `${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}k`
        : String(Math.round(v));
    case 'pcs':
      return `${Math.round(v).toLocaleString('pt-BR')} pç`;
    default:
      return Math.round(v).toLocaleString('pt-BR');
  }
}

export const CHART_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
];

function Tip({
  children,
  className,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={style}
      className={cn(
        'pointer-events-none z-10 rounded-sm border border-line-subtle bg-card px-2.5 py-2 whitespace-nowrap shadow-md',
        className,
      )}
    >
      {children}
    </div>
  );
}

// ---------------- BarChart (barras empilhadas ou agrupadas) ----------------
export interface BarSeries {
  key: string;
  label: string;
  color: string;
}
export type BarDatum = { label: string } & Record<string, number | string>;

export function BarChart({
  data,
  series,
  height = 200,
  mode = 'stacked',
  formatY: formatYFn,
  formatValue: formatValueFn,
  yFormat = 'int',
  valueFormat,
  barWidth = 18,
  showLegend = true,
  className,
  emptyText = 'Sem dados no período.',
}: {
  data: BarDatum[];
  series: BarSeries[];
  height?: number;
  mode?: 'stacked' | 'grouped';
  formatY?: (v: number) => string;
  formatValue?: (v: number) => string;
  yFormat?: ValueFormat;
  valueFormat?: ValueFormat;
  barWidth?: number;
  showLegend?: boolean;
  className?: string;
  emptyText?: string;
}) {
  const [hov, setHov] = useState<number | null>(null);
  const formatY = formatYFn ?? ((v: number) => formatChartValue(v, yFormat));
  const formatValue =
    formatValueFn ?? (valueFormat ? (v: number) => formatChartValue(v, valueFormat) : undefined);
  const totals = data.map((d) =>
    mode === 'stacked'
      ? series.reduce((s, se) => s + (Number(d[se.key]) || 0), 0)
      : Math.max(0, ...series.map((se) => Number(d[se.key]) || 0)),
  );
  const max = Math.max(1, ...totals);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => max * f);
  const fv = formatValue ?? formatY;
  const many = data.length > 16;
  const bw = many ? Math.max(6, Math.min(barWidth, Math.floor(600 / data.length))) : barWidth;
  if (!data.length || totals.every((t) => t === 0)) {
    return (
      <div className="flex items-center justify-center type-caption text-fg-muted" style={{ height }}>
        {emptyText}
      </div>
    );
  }
  return (
    <div className={cn('flex min-w-0 flex-col gap-3', className)}>
      {showLegend && series.length > 1 && (
        <div className="flex flex-wrap justify-end gap-4">
          {series.map((s) => (
            <span
              key={s.key}
              className="inline-flex items-center gap-1.5 font-ui text-xs font-medium text-fg"
            >
              <span className="size-2 rounded-[var(--radius-swatch)]" style={{ background: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <div className="relative w-12 flex-none" style={{ height }}>
          {ticks.map((t, i) => (
            <span
              key={i}
              className="absolute right-0 translate-y-1/2 font-ui text-2xs whitespace-nowrap text-[var(--chart-axis)]"
              style={{ bottom: `${(t / max) * 100}%` }}
            >
              {formatY(t)}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="relative" style={{ height }}>
            {ticks.map((t, i) => (
              <div
                key={i}
                className="absolute right-0 left-0 border-t border-dashed border-[var(--chart-grid)]"
                style={{ bottom: `${(t / max) * 100}%` }}
              />
            ))}
            <div
              className="absolute inset-0 flex items-end justify-around"
              role="img"
              aria-label="Gráfico de barras"
            >
              {data.map((d, i) => (
                <div
                  key={i}
                  onMouseEnter={() => setHov(i)}
                  onMouseLeave={() => setHov(null)}
                  onTouchStart={() => setHov(i)}
                  className="relative flex h-full flex-1 items-end justify-center"
                >
                  <div
                    className={cn(
                      'flex h-full items-end justify-end gap-0.5 transition-opacity duration-[var(--dur-base)]',
                      mode === 'stacked' ? 'flex-col-reverse' : 'flex-row',
                      hov !== null && hov !== i && 'opacity-50',
                    )}
                  >
                    {series.map((s) => {
                      const v = Number(d[s.key]) || 0;
                      return (
                        <div
                          key={s.key}
                          style={{
                            width: mode === 'stacked' ? bw : Math.max(5, bw / series.length),
                            height: `${(v / max) * 100}%`,
                            minHeight: v > 0 ? 3 : 0,
                            background: s.color,
                          }}
                          className="rounded-[var(--radius-mark)] transition-[height] duration-[var(--dur-slow)] ease-out"
                        />
                      );
                    })}
                  </div>
                  {hov === i && (
                    <Tip
                      className={cn('absolute', i > data.length / 2 ? 'right-1/2 mr-3' : 'left-1/2 ml-3')}
                      style={{
                        bottom: `min(calc(${((totals[i] ?? 0) / max) * 100}% - 1.5rem), calc(100% - 4rem))`,
                      }}
                    >
                      <div className="mb-1.5 font-ui text-2xs font-medium text-fg-muted">{d.label}</div>
                      {series.map((s) => (
                        <div
                          key={s.key}
                          className="flex justify-between gap-3.5 font-ui text-2xs leading-normal text-fg-muted"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <span className="size-1.5 rounded-pill" style={{ background: s.color }} />
                            {s.label}
                          </span>
                          <b className="font-semibold text-fg">{fv(Number(d[s.key]) || 0)}</b>
                        </div>
                      ))}
                      {series.length > 1 && mode === 'stacked' && (
                        <div className="mt-1 flex justify-between gap-3.5 border-t border-line-subtle pt-1 font-ui text-2xs text-fg-muted">
                          <span>Total</span>
                          <b className="font-semibold text-fg">{fv(totals[i] ?? 0)}</b>
                        </div>
                      )}
                    </Tip>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 flex justify-around">
            {data.map((d, i) => (
              <span
                key={i}
                className={cn(
                  'flex-1 text-center font-ui text-2xs',
                  hov === i ? 'text-fg' : 'text-[var(--chart-axis)]',
                  many && i % Math.ceil(data.length / 10) !== 0 && 'invisible',
                )}
              >
                {d.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------- AreaChart ----------------
function smooth(pts: [number, number][]): string {
  if (pts.length < 2) return pts.length ? `M${pts[0]![0]},${pts[0]![1]}` : '';
  let d = `M${pts[0]![0]},${pts[0]![1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
  }
  return d;
}

export function AreaChart({
  data,
  labels,
  compare,
  compareLabel = 'Período anterior',
  seriesLabel = 'Período atual',
  height = 180,
  color = 'var(--chart-1)',
  formatY: formatYFn,
  formatValue: formatValueFn,
  yFormat = 'int',
  valueFormat,
  yTicks = 4,
  className,
}: {
  data: number[];
  labels: string[];
  compare?: number[];
  compareLabel?: string;
  seriesLabel?: string;
  height?: number;
  color?: string;
  formatY?: (v: number) => string;
  formatValue?: (v: number) => string;
  yFormat?: ValueFormat;
  valueFormat?: ValueFormat;
  yTicks?: number;
  className?: string;
}) {
  const [hov, setHov] = useState<number | null>(null);
  const formatY = formatYFn ?? ((v: number) => formatChartValue(v, yFormat));
  const formatValue =
    formatValueFn ?? (valueFormat ? (v: number) => formatChartValue(v, valueFormat) : undefined);
  const gid = 'ag' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const W = 1000;
  const H = 300;
  const max = Math.max(1, ...data, ...(compare ?? [])) * 1.1;
  const x = (i: number, n: number) => (n === 1 ? W / 2 : (i / (n - 1)) * W);
  const pts: [number, number][] = data.map((v, i) => [x(i, data.length), H - (v / max) * H]);
  const cpts: [number, number][] = (compare ?? []).map((v, i) => [x(i, compare!.length), H - (v / max) * H]);
  const line = smooth(pts);
  const area = line ? `${line} L${W},${H} L0,${H} Z` : '';
  const ticks = Array.from({ length: yTicks + 1 }).map((_, i) => (max / yTicks) * i);
  const fv = formatValue ?? formatY;
  const step = Math.ceil(labels.length / 8);
  return (
    <div className={cn('flex min-w-0 flex-col gap-3', className)}>
      {compare && (
        <div className="flex flex-wrap justify-end gap-4">
          <span className="inline-flex items-center gap-1.5 font-ui text-xs font-medium text-fg">
            <span className="h-0.5 w-3 rounded-pill" style={{ background: color }} />
            {seriesLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 font-ui text-xs font-medium text-fg">
            <span className="h-0 w-3 border-t-2 border-dashed border-neutral-400" />
            {compareLabel}
          </span>
        </div>
      )}
      <div className="flex gap-2">
        <div className="relative w-12 flex-none" style={{ height }}>
          {ticks.map((t, i) => (
            <span
              key={i}
              className="absolute right-0 translate-y-1/2 font-ui text-2xs whitespace-nowrap text-[var(--chart-axis)]"
              style={{ bottom: `${(t / max) * 100}%` }}
            >
              {formatY(t)}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div
            className="relative"
            style={{ height }}
            onMouseLeave={() => setHov(null)}
            role="img"
            aria-label="Gráfico de área"
          >
            {ticks.map((t, i) => (
              <div
                key={i}
                className="absolute right-0 left-0 border-t border-dashed border-[var(--chart-grid)]"
                style={{ bottom: `${(t / max) * 100}%` }}
              />
            ))}
            <svg
              viewBox={`0 0 ${W} ${H}`}
              preserveAspectRatio="none"
              width="100%"
              height="100%"
              className="absolute inset-0 overflow-visible"
            >
              <defs>
                <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" style={{ stopColor: color, stopOpacity: 0.2 }} />
                  <stop offset="100%" style={{ stopColor: color, stopOpacity: 0 }} />
                </linearGradient>
              </defs>
              {cpts.length > 1 && (
                <path
                  d={smooth(cpts)}
                  fill="none"
                  stroke="var(--neutral-400)"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  vectorEffect="non-scaling-stroke"
                />
              )}
              <path d={area} fill={`url(#${gid})`} />
              <path
                d={line}
                fill="none"
                stroke={color}
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex">
              {data.map((_, i) => (
                <div
                  key={i}
                  onMouseEnter={() => setHov(i)}
                  onTouchStart={() => setHov(i)}
                  className="flex-1"
                />
              ))}
            </div>
            {hov !== null && pts[hov] && (
              <>
                <div
                  className="pointer-events-none absolute bottom-0 border-l border-dashed border-neutral-400"
                  style={{ left: `${(pts[hov][0] / W) * 100}%`, top: 0 }}
                />
                <div
                  className="pointer-events-none absolute -mt-1.5 -ml-1.5 size-3 rounded-pill [box-shadow:0_0_0_3px_var(--neutral-0),0_0_0_4px_var(--neutral-300)]"
                  style={{
                    left: `${(pts[hov][0] / W) * 100}%`,
                    top: `${(pts[hov][1] / H) * 100}%`,
                    background: color,
                  }}
                />
                <div
                  className="pointer-events-none absolute z-10 rounded-sm border border-line-subtle bg-card px-2.5 py-2 whitespace-nowrap shadow-md"
                  style={{
                    left: `${(pts[hov][0] / W) * 100}%`,
                    top: `${Math.min(70, (pts[hov][1] / H) * 100)}%`,
                    transform: `translate(${hov > data.length * 0.6 ? 'calc(-100% - var(--space-3))' : 'var(--space-3)'}, -50%)`,
                  }}
                >
                  <div className="font-ui text-2xs text-fg-muted">{labels[hov]}</div>
                  <div className="mt-1 font-display text-md leading-tight font-semibold text-fg">
                    {fv(data[hov] ?? 0)}
                  </div>
                  {compare && compare[hov] !== undefined && (
                    <div className="mt-0.5 font-ui text-2xs text-fg-muted">
                      {compareLabel}: <b className="font-semibold text-fg">{fv(compare[hov] ?? 0)}</b>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
          <div className="mt-2 flex justify-between">
            {labels.map((l, i) => (
              <span
                key={i}
                className={cn(
                  'font-ui text-2xs',
                  hov === i ? 'text-fg' : 'text-[var(--chart-axis)]',
                  i % step !== 0 && i !== labels.length - 1 && 'hidden',
                )}
              >
                {l}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------- DonutChart (com legenda/valores = codificação secundária) ----------------
export interface DonutSegment {
  label: string;
  value: number;
  color?: string;
}

export function DonutChart({
  segments,
  size = 160,
  thickness = 18,
  centerLabel,
  centerValue,
  formatValue: formatValueFn,
  valueFormat = 'int',
  showLegend = true,
  maxSlices = 5,
  className,
}: {
  segments: DonutSegment[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
  formatValue?: (v: number) => string;
  valueFormat?: ValueFormat;
  showLegend?: boolean;
  maxSlices?: number;
  className?: string;
}) {
  const [hov, setHov] = useState<number | null>(null);
  const formatValue = formatValueFn ?? ((v: number) => formatChartValue(v, valueFormat));
  // dobra o excedente em "Outras" — nunca gera cor nova
  const sorted = [...segments].filter((s) => s.value > 0).sort((a, b) => b.value - a.value);
  const head = sorted.slice(0, maxSlices - (sorted.length > maxSlices ? 1 : 0));
  const rest = sorted.slice(head.length);
  const segs = [
    ...head,
    ...(rest.length ? [{ label: 'Outras', value: rest.reduce((s, x) => s + x.value, 0) }] : []),
  ].map((s, i) => ({
    ...s,
    color: s.color ?? CHART_COLORS[i % CHART_COLORS.length]!,
  }));
  const r = (size - thickness) / 2;
  const C = 2 * Math.PI * r;
  const total = segs.reduce((s, x) => s + x.value, 0) || 1;
  const gap = segs.length > 1 ? 2 : 0;
  let acc = 0;
  return (
    <div className={cn('flex flex-wrap items-center gap-5', className)}>
      <div className="relative flex-none" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="block -rotate-90"
          role="img"
          aria-label="Gráfico de rosca"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--neutral-100)"
            strokeWidth={thickness}
          />
          {segs.map((s, i) => {
            const len = Math.max(0, (s.value / total) * C - gap);
            const el = (
              <circle
                key={i}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={hov === i ? thickness + 4 : thickness}
                strokeDasharray={`${len} ${C - len}`}
                strokeDashoffset={-acc}
                onMouseEnter={() => setHov(i)}
                onMouseLeave={() => setHov(null)}
                className="cursor-default transition-[stroke-width] duration-[var(--dur-base)]"
                opacity={hov !== null && hov !== i ? 0.5 : 1}
              />
            );
            acc += (s.value / total) * C;
            return el;
          })}
        </svg>
        <div
          className="pointer-events-none absolute flex flex-col items-center justify-center text-center"
          style={{ inset: thickness }}
        >
          <span className="font-ui text-2xs leading-tight text-fg-muted">
            {hov !== null ? segs[hov]!.label : centerLabel}
          </span>
          <span
            className="mt-0.5 font-display leading-tight font-medium tracking-tight text-fg"
            style={{ fontSize: Math.round(size * 0.12) }}
          >
            {hov !== null ? formatValue(segs[hov]!.value) : centerValue}
          </span>
        </div>
      </div>
      {showLegend && (
        <ul className="m-0 flex min-w-40 flex-1 list-none flex-col gap-2 p-0">
          {segs.map((s, i) => (
            <li
              key={s.label}
              onMouseEnter={() => setHov(i)}
              onMouseLeave={() => setHov(null)}
              className="flex items-center gap-2 font-ui text-sm"
            >
              <span
                className="size-2.5 flex-none rounded-[var(--radius-swatch)]"
                style={{ background: s.color }}
              />
              <span className="min-w-0 flex-1 truncate text-fg">{s.label}</span>
              <span className="tnum text-fg-muted">{Math.round((s.value / total) * 100)}%</span>
              <span className="tnum font-semibold text-fg">{formatValue(s.value)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ---------------- Sparkline / barras horizontais simples ----------------
export function HBarList({
  items,
  formatValue: formatValueFn,
  valueFormat = 'int',
  color = 'var(--chart-1)',
}: {
  items: { label: string; value: number; sub?: string }[];
  formatValue?: (v: number) => string;
  valueFormat?: ValueFormat;
  color?: string;
}) {
  const formatValue = formatValueFn ?? ((v: number) => formatChartValue(v, valueFormat));
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="m-0 flex list-none flex-col gap-3 p-0">
      {items.map((it) => (
        <li key={it.label} className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-2 font-ui text-sm">
            <span className="min-w-0 truncate font-medium text-fg">{it.label}</span>
            <span className="tnum flex-none font-semibold text-fg">
              {formatValue(it.value)}
              {it.sub && <span className="ml-1.5 font-normal text-fg-muted">{it.sub}</span>}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-pill bg-neutral-100">
            <div
              className="h-full rounded-pill"
              style={{ width: `${(it.value / max) * 100}%`, background: color }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
