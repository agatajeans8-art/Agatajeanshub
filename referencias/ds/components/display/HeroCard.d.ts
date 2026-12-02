/**
 * Hero card for the single most important number on a screen (faturamento, saldo). Black by default with liquid-glass actions; "light" = frost gray. Max one per view.
 * @startingPoint section="Data display" subtitle="Black hero KPI with glass actions" viewport="700x240"
 */
export interface HeroCardProps {
  label: React.ReactNode;
  value: React.ReactNode;
  /** Default "R$". Pass "" for non-currency. */
  prefix?: string;
  /** Small unit/cents at the right of the value. */
  suffix?: string;
  caption?: React.ReactNode;
  /** Delta chip, e.g. "+12,4%" — the only green on the card. */
  delta?: string;
  deltaTone?: 'success' | 'danger' | 'warning' | 'neutral';
  /** Bottom row — on dark use Button variant="glass-dark" + "secondary". */
  actions?: React.ReactNode;
  /** Shows the round glass + button top-right. */
  onAdd?: () => void;
  tone?: 'dark' | 'light';
  style?: React.CSSProperties;
}
export declare function HeroCard(props: HeroCardProps): JSX.Element;
