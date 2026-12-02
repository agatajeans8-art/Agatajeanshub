/** Text field with optional label, leading icon, suffix and hint/error line. */
export interface InputProps {
  label?: string;
  hint?: string;
  /** Error message — turns the border red. */
  error?: string;
  /** Lucide icon name. */
  iconLeft?: string;
  /** Trailing unit/text, e.g. "un", "%". */
  suffix?: string;
  size?: 'sm' | 'md' | 'lg';
  type?: string;
  value?: string | number;
  defaultValue?: string | number;
  placeholder?: string;
  disabled?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  id?: string;
  style?: React.CSSProperties;
  inputStyle?: React.CSSProperties;
}
export declare function Input(props: InputProps): JSX.Element;
