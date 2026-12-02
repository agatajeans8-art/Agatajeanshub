/** Sidebar navigation row. Active = white raised pill. collapsed = icon-only 44px. */
export interface NavItemProps {
  /** Lucide icon name. */
  icon?: string;
  label: string;
  active?: boolean;
  /** Count shown as a lime pill (or dot when collapsed). */
  badge?: number | string;
  collapsed?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
}
export declare function NavItem(props: NavItemProps): JSX.Element;
