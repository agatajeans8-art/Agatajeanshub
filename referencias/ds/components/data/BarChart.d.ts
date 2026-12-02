/**
 * Rounded bar chart — stacked (forest over lime) or grouped. Hover shows a white tooltip card.
 * @startingPoint section="Data" subtitle="Stacked forest/lime bars with tooltip" viewport="700x300"
 */
export interface BarSeries { key: string; label: string; /** CSS color, e.g. var(--chart-1). */ color: string; }
export interface BarChartProps {
  /** Each item: { label, [seriesKey]: number }. */
  data: Array<{ label: string; [k: string]: any }>;
  series: BarSeries[];
  height?: number;
  mode?: 'stacked' | 'grouped';
  yTicks?: number[];
  formatY?: (v: number) => string;
  /** Tooltip value formatter (defaults to formatY). */
  formatValue?: (v: number) => string;
  barWidth?: number;
  /** Bar kept highlighted when not hovering. */
  highlightIndex?: number;
  showLegend?: boolean;
  style?: React.CSSProperties;
}
export declare function BarChart(props: BarChartProps): JSX.Element;
