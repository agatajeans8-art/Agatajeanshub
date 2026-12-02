/** Pill segmented switch for period/view toggles (Dia · Semana · Mês). */
export interface SegmentOption { value: string; label: React.ReactNode; icon?: string; }
export interface SegmentedControlProps {
  options: Array<string | SegmentOption>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** light = white thumb; dark = forest thumb. */
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  style?: React.CSSProperties;
}
export declare function SegmentedControl(props: SegmentedControlProps): JSX.Element;
