/** Search field with leading magnifier and ⌘F shortcut hint — the topbar search. */
export interface SearchInputProps {
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  /** Keys shown at the right. Pass [] to hide. Default ["⌘","F"]. */
  shortcut?: string[];
  size?: 'sm' | 'md';
  style?: React.CSSProperties;
}
export declare function SearchInput(props: SearchInputProps): JSX.Element;
