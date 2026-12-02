/** Transient notification card (bottom-right desktop, top mobile). Position it yourself. */
export interface ToastProps {
  tone?: 'success' | 'warning' | 'danger' | 'info';
  title?: React.ReactNode;
  message?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  onClose?: () => void;
  /** Forest background variant. */
  dark?: boolean;
  style?: React.CSSProperties;
}
export declare function Toast(props: ToastProps): JSX.Element;
