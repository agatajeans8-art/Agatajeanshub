/** Radio dot; selected = lime fill with forest center. Controlled — group state lives in the parent. */
export interface RadioProps {
  checked?: boolean;
  /** Called with this radio's value when picked. */
  onChange?: (value: string) => void;
  value?: string;
  name?: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
  style?: React.CSSProperties;
}
export declare function Radio(props: RadioProps): JSX.Element;
