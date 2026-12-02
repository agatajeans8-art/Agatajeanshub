/** Custom select with a liquid-glass dropdown panel. "pill" = glass period picker in card headers ("Este mês ⌄"); "field" in forms. */
export interface SelectOption { value: string; label: string; }
export interface SelectProps {
  options: Array<string | SelectOption>;
  value?: string;
  defaultValue?: string;
  /** Receives the selected value. */
  onChange?: (value: string) => void;
  label?: string;
  variant?: 'field' | 'pill';
  placeholder?: string;
  disabled?: boolean;
  /** Panel alignment relative to the trigger. */
  align?: 'left' | 'right';
  style?: React.CSSProperties;
  selectStyle?: React.CSSProperties;
}
export declare function Select(props: SelectProps): JSX.Element;
