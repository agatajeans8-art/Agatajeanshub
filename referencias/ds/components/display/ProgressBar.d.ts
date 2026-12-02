/** Linear progress — meta de vendas, ocupação de estoque. "split" = forest done + lime remainder (score style). */
export interface ProgressBarProps {
  value?: number;
  max?: number;
  /** ink = preto (padrão); success = verde (meta batida); split = preto feito + cinza restante. */
  variant?: 'ink' | 'success' | 'neutral' | 'split' | 'warning' | 'danger';
  height?: number;
  label?: React.ReactNode;
  /** Right-hand value text; defaults to the percentage. */
  valueLabel?: React.ReactNode;
  style?: React.CSSProperties;
}
export declare function ProgressBar(props: ProgressBarProps): JSX.Element;
