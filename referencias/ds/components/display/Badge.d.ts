/** Status pill (Pago, Pendente, Baixo estoque…) and delta chip (+12,4%). */
export interface BadgeProps {
  tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  variant?: 'soft' | 'solid' | 'outline';
  /** Leading dot (default true). Ignored when icon is set. */
  dot?: boolean;
  /** Lucide icon instead of the dot, e.g. "arrow-up-right" for deltas. */
  icon?: string;
  size?: 'sm' | 'md';
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
export declare function Badge(props: BadgeProps): JSX.Element;
