/** Smooth lime line + gradient area for trends (receita diária, saldo). Hover shows marker + tooltip. */
export interface AreaChartProps {
  data: number[];
  labels?: string[];
  height?: number;
  /** Fill colour (gradient from 38% to 0). */
  color?: string;
  lineColor?: string;
  formatY?: (v: number) => string;
  formatValue?: (v: number) => string;
  yTicks?: number;
  highlightIndex?: number;
  style?: React.CSSProperties;
}
export declare function AreaChart(props: AreaChartProps): JSX.Element;
