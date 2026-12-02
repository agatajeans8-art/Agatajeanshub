/** Ring chart with optional centre label/value. Pair with a legend list beside it. */
export interface DonutSegment { label?: string; value: number; color: string; }
export interface DonutChartProps {
  segments: DonutSegment[];
  size?: number;
  thickness?: number;
  /** Gap between segments in px of arc. */
  gap?: number;
  centerLabel?: React.ReactNode;
  centerValue?: React.ReactNode;
  style?: React.CSSProperties;
}
export declare function DonutChart(props: DonutChartProps): JSX.Element;
