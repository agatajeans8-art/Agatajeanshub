/** Modal dialog over a blurred forest overlay. Escape and backdrop click call onClose. */
export interface DialogProps {
  open: boolean;
  onClose?: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Lucide icon in a lime circle above the title. */
  icon?: string;
  children?: React.ReactNode;
  /** Right-aligned actions. */
  footer?: React.ReactNode;
  width?: number;
  /** Position absolute inside nearest positioned parent instead of the viewport. */
  contained?: boolean;
  style?: React.CSSProperties;
}
export declare function Dialog(props: DialogProps): JSX.Element | null;
