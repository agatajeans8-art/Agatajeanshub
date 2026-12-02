/**
 * Pill button. primary = preto (ação principal), secondary = branco com borda, glass / glass-dark = liquid glass (sobre fundos claros / escuros), success = verde (só confirmação positiva).
 * @startingPoint section="Actions" subtitle="Pill buttons — black, outline, ghost, liquid glass" viewport="700x260"
 */
export interface ButtonProps {
  /** "dark" is kept as an alias of "primary". */
  variant?: 'primary' | 'dark' | 'secondary' | 'ghost' | 'glass' | 'glass-dark' | 'success' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  /** Lucide icon name rendered before the label. */
  iconLeft?: string;
  /** Lucide icon name after the label (e.g. "arrow-up-right" for navigation CTAs). */
  iconRight?: string;
  fullWidth?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  onClick?: (e: React.MouseEvent) => void;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
export declare function Button(props: ButtonProps): JSX.Element;
