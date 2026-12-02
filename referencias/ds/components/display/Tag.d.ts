/** Neutral chip for filters, categories and prompt suggestions. selected = forest fill. */
export interface TagProps {
  children?: React.ReactNode;
  icon?: string;
  selected?: boolean;
  onClick?: () => void;
  /** Shows an × and calls back on click. */
  onRemove?: () => void;
  style?: React.CSSProperties;
}
export declare function Tag(props: TagProps): JSX.Element;
