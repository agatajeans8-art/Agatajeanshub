/** Hover/focus label in a forest bubble. Wrap any trigger. */
export interface TooltipProps {
  label: React.ReactNode;
  children: React.ReactNode;
  side?: 'top' | 'bottom';
  /** Force visible (docs/screenshots). */
  open?: boolean;
  style?: React.CSSProperties;
}
export declare function Tooltip(props: TooltipProps): JSX.Element;
