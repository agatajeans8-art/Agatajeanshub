/** Underline tabs; active = forest text + 2px lime underline. Use inside cards and page headers. */
export interface TabItem { id: string; label: React.ReactNode; /** Grey parenthetical, e.g. "R$ 4.800". */ meta?: React.ReactNode; /** Count pill. */ count?: number; }
export interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** Stretch tabs to equal widths. */
  fullWidth?: boolean;
  style?: React.CSSProperties;
}
export declare function Tabs(props: TabsProps): JSX.Element;
