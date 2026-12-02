/** Dropdown action menu on a liquid-glass panel. Defaults to a ghost ⋯ IconButton trigger. */
export interface MenuItem {
  label?: React.ReactNode;
  /** Lucide icon name. */
  icon?: string;
  onClick?: () => void;
  /** Red destructive item. */
  danger?: boolean;
  disabled?: boolean;
  shortcut?: string;
  /** Render a separator line instead of an item. */
  divider?: boolean;
  /** Render an overline group label instead of an item. */
  header?: string;
}
export interface MenuProps {
  items: MenuItem[];
  /** Custom trigger (e.g. an Avatar). Default: IconButton with `icon`. */
  trigger?: React.ReactNode;
  icon?: string;
  label?: string;
  /** IconButton variant for the default trigger. */
  variant?: 'glass' | 'ghost' | 'solid' | 'outline';
  align?: 'left' | 'right';
  width?: number;
  style?: React.CSSProperties;
}
export declare function Menu(props: MenuProps): JSX.Element;
