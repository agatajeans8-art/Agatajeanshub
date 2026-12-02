/** Lucide outline icon (CDN substitute for the reference icon set). Loads lucide@0.469.0 on first use. */
export interface IconProps {
  /** Lucide icon name in kebab-case, e.g. "shopping-bag", "layout-dashboard". */
  name: string;
  /** Pixel size. 16 in tables, 20 in UI (default), 24 in mobile tab bar. */
  size?: number;
  /** Stroke width — brand standard 1.75. */
  strokeWidth?: number;
  color?: string;
  /** Use "currentColor" for a filled active-state icon. */
  fill?: string;
  style?: React.CSSProperties;
}
export declare function Icon(props: IconProps): JSX.Element;
