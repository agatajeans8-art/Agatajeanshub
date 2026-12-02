/** Round avatar — photo or initials on lime-200. */
export interface AvatarProps {
  src?: string;
  /** Full name — used for initials and title. */
  name?: string;
  size?: number;
  status?: 'online' | 'away' | 'offline';
  /** White 2px ring (for stacked groups). */
  ring?: boolean;
  style?: React.CSSProperties;
}
export declare function Avatar(props: AvatarProps): JSX.Element;
