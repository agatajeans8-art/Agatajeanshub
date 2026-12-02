/** Surface container with optional header (title left, action right). The base of every dashboard panel. */
export interface CardProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Right side of the header — Select pill, IconButton, Button. */
  action?: React.ReactNode;
  /** default = white card; sunken = gray tile; outline; inverse = black; frost = showcase gradient panel (28px radius); glass = liquid glass (floating panels). */
  variant?: 'default' | 'sunken' | 'outline' | 'inverse' | 'frost' | 'glass';
  padding?: number | string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
  bodyStyle?: React.CSSProperties;
}
export declare function Card(props: CardProps): JSX.Element;
