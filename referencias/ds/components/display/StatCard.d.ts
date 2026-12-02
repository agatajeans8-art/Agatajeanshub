/**
 * KPI tile: icon + label, big number, delta chip, caption. "tile" sits inside a Card; "card" stands alone.
 * @startingPoint section="Data display" subtitle="KPI tiles with delta chips" viewport="700x220"
 */
export interface StatCardProps {
  label: React.ReactNode;
  value: React.ReactNode;
  /** Smaller leading unit, e.g. "R$". */
  prefix?: string;
  /** Smaller trailing unit, e.g. "un", "%". */
  suffix?: string;
  /** Delta text, e.g. "+12,4%". Leading "-" auto-switches to danger tone. */
  delta?: string;
  deltaTone?: 'success' | 'danger' | 'warning' | 'neutral';
  /** Lucide icon name. */
  icon?: string;
  caption?: React.ReactNode;
  variant?: 'tile' | 'card';
  onClick?: () => void;
  style?: React.CSSProperties;
}
export declare function StatCard(props: StatCardProps): JSX.Element;
