/** Circular icon-only button. Default "glass" = liquid glass pill for toolbars/topbars; "glass-dark" over black surfaces. */
export interface IconButtonProps {
  /** Lucide icon name. */
  icon: string;
  /** "frost" is kept as an alias of "glass". */
  variant?: 'glass' | 'glass-dark' | 'frost' | 'solid' | 'dark' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  /** Accessible label + tooltip text (required for a11y). */
  label?: string;
  /** Shows a red notification dot. */
  dot?: boolean;
  disabled?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  style?: React.CSSProperties;
}
export declare function IconButton(props: IconButtonProps): JSX.Element;
