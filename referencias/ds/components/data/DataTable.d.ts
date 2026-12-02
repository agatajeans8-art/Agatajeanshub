/**
 * Data table with rounded grey header, hairline rows, optional row selection. The workhorse for pedidos, produtos, lançamentos, colaboradores.
 * @startingPoint section="Data" subtitle="Rounded-header table with status pills" viewport="700x320"
 */
export interface DataColumn<Row = any> {
  key: string;
  label: React.ReactNode;
  align?: 'left' | 'right' | 'center';
  width?: number | string;
  sortable?: boolean;
  /** Allow text wrap (default nowrap). */
  wrap?: boolean;
  render?: (row: Row) => React.ReactNode;
}
export interface DataTableProps<Row = any> {
  columns: DataColumn<Row>[];
  rows: Row[];
  /** Field used as row id. Default "id". */
  rowKey?: string;
  selectable?: boolean;
  selected?: Array<string | number>;
  onSelectChange?: (ids: Array<string | number>) => void;
  onRowClick?: (row: Row) => void;
  dense?: boolean;
  emptyText?: string;
  style?: React.CSSProperties;
}
export declare function DataTable(props: DataTableProps): JSX.Element;
