export type MovementType =
  | 'entrada_compra'
  | 'entrada_faccao'
  | 'entrada_devolucao'
  | 'entrada_troca'
  | 'entrada_cancelamento'
  | 'entrada_ajuste'
  | 'saida_pdv'
  | 'saida_pedido'
  | 'saida_troca'
  | 'saida_avaria'
  | 'saida_ajuste'
  | 'saida_brinde';

export const MOVEMENT_LABELS: Record<MovementType, string> = {
  entrada_compra: 'Compra (NF)',
  entrada_faccao: 'Retorno de facção',
  entrada_devolucao: 'Devolução de cliente',
  entrada_troca: 'Troca (entrada)',
  entrada_cancelamento: 'Cancelamento',
  entrada_ajuste: 'Ajuste (+)',
  saida_pdv: 'Venda PDV',
  saida_pedido: 'Pedido WhatsApp',
  saida_troca: 'Troca (saída)',
  saida_avaria: 'Avaria',
  saida_ajuste: 'Ajuste (−)',
  saida_brinde: 'Brinde',
};

/** Tipos que podem ser lançados manualmente na tela de movimentação. */
export const MANUAL_ENTRY: MovementType[] = [
  'entrada_compra',
  'entrada_faccao',
  'entrada_devolucao',
  'entrada_ajuste',
];
export const MANUAL_EXIT: MovementType[] = ['saida_avaria', 'saida_brinde', 'saida_troca', 'saida_ajuste'];
export const MANAGER_ONLY: MovementType[] = ['entrada_ajuste', 'saida_ajuste'];

export const ALERT_LABELS: Record<string, { label: string; tone: 'danger' | 'warning' | 'info' }> = {
  esgotado: { label: 'Esgotado', tone: 'danger' },
  critico: { label: 'Abaixo do mínimo', tone: 'warning' },
  cobertura: { label: 'Cobertura baixa', tone: 'info' },
};
