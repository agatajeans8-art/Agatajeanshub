/** 10-dot ring meter for highlight metrics ("8 de 10 clientes voltaram"). */
export interface DotMeterProps {
  /** Filled dots. */
  value?: number;
  total?: number;
  tone?: 'ink' | 'success';
  /** Dot diameter in px. */
  size?: number;
  style?: React.CSSProperties;
}
export declare function DotMeter(props: DotMeterProps): JSX.Element;
