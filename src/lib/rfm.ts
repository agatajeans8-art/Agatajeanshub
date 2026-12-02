/**
 * RFM — espelho em TypeScript da lógica SQL (mv_rfm), usado em testes e na UI.
 * R = dias desde a última compra (menor é melhor), F = pedidos em 12 meses, M = valor em 12 meses.
 * Notas 1–5 por quintil (ntile(5)).
 */
export type RfmSegment =
  | 'campeoes'
  | 'leais'
  | 'potenciais_leais'
  | 'novos'
  | 'promissores'
  | 'precisam_atencao'
  | 'quase_dormindo'
  | 'em_risco'
  | 'nao_pode_perder'
  | 'hibernando'
  | 'perdidos';

export const SEGMENT_LABELS: Record<RfmSegment, string> = {
  campeoes: 'Campeões',
  leais: 'Leais',
  potenciais_leais: 'Potenciais leais',
  novos: 'Novos',
  promissores: 'Promissores',
  precisam_atencao: 'Precisam de atenção',
  quase_dormindo: 'Quase dormindo',
  em_risco: 'Em risco',
  nao_pode_perder: 'Não pode perder',
  hibernando: 'Hibernando',
  perdidos: 'Perdidos',
};

export const SEGMENT_ORDER: RfmSegment[] = [
  'campeoes',
  'leais',
  'potenciais_leais',
  'novos',
  'promissores',
  'precisam_atencao',
  'quase_dormindo',
  'em_risco',
  'nao_pode_perder',
  'hibernando',
  'perdidos',
];

export const SEGMENT_TONE: Record<
  RfmSegment,
  'success' | 'info' | 'warning' | 'danger' | 'neutral' | 'brand'
> = {
  campeoes: 'success',
  leais: 'success',
  potenciais_leais: 'brand',
  novos: 'info',
  promissores: 'info',
  precisam_atencao: 'warning',
  quase_dormindo: 'warning',
  em_risco: 'danger',
  nao_pode_perder: 'danger',
  hibernando: 'neutral',
  perdidos: 'neutral',
};

/** Mensagens sugeridas por segmento ({nome} e {vendedora} são substituídos). */
export const SEGMENT_MESSAGES: Record<RfmSegment, string> = {
  campeoes:
    'Oi, {nome}! Aqui é a {vendedora}, da Agata Jeans. Separei a coleção nova em primeira mão para você, antes de abrir para todo mundo. Quer ver as fotos?',
  leais:
    'Oi, {nome}! Chegaram reposições das peças que mais giram na sua loja. Quer que eu monte uma grade para você?',
  potenciais_leais:
    'Oi, {nome}! Vi que suas últimas compras foram ótimas. Tenho uma condição especial na grade fechada para o seu próximo pedido. Posso te mandar?',
  novos:
    'Oi, {nome}! Seja muito bem-vinda à Agata Jeans. Como foi a venda das peças? Posso te mandar as novidades da semana?',
  promissores:
    'Oi, {nome}! Separei os modelos que mais vendem entre os lojistas este mês. Quer receber o catálogo atualizado?',
  precisam_atencao:
    'Oi, {nome}! Faz um tempinho que não conversamos. Chegaram lavagens novas e reposição da grade completa. Posso te mostrar?',
  quase_dormindo:
    'Oi, {nome}! Sentimos sua falta por aqui. Preparei uma seleção com o que está saindo mais nas lojas agora. Quer dar uma olhada?',
  em_risco:
    'Oi, {nome}! Aqui é a {vendedora}, da Agata Jeans. Quero muito te ter de volta: tenho uma condição especial para o seu próximo pedido. Posso te contar?',
  nao_pode_perder:
    'Oi, {nome}! Você é uma cliente muito especial para a Agata. Separei uma condição exclusiva e as peças que mais vendiam na sua loja. Podemos conversar?',
  hibernando:
    'Oi, {nome}! A Agata Jeans tem coleção nova, com modelagens que estão vendendo muito. Quer receber as fotos?',
  perdidos:
    'Oi, {nome}! Tudo bem? Faz tempo! A Agata Jeans renovou a coleção e as condições para lojistas. Posso te mandar as novidades?',
};

/**
 * Mapa de segmentos por (R, FM) — FM = média arredondada de F e M.
 * Inspirado no modelo clássico de 11 segmentos.
 */
export function segmentFor(r: number, f: number, m: number): RfmSegment {
  const fm = Math.round((f + m) / 2);
  if (r >= 4 && fm >= 4) return 'campeoes';
  if (r >= 3 && fm >= 4) return 'leais';
  if (r >= 4 && fm >= 2 && fm <= 3) return 'potenciais_leais';
  if (r >= 4 && fm <= 1) return 'novos';
  if (r === 3 && fm <= 1) return 'promissores';
  if (r === 3 && fm >= 2 && fm <= 3) return 'precisam_atencao';
  if (r === 2 && fm <= 2) return 'quase_dormindo';
  if (r <= 2 && fm >= 3 && fm <= 4) return 'em_risco';
  if (r <= 2 && fm >= 5) return 'nao_pode_perder';
  if (r === 2 && fm >= 2) return 'hibernando';
  if (r === 1 && fm === 2) return 'hibernando';
  return 'perdidos';
}

/** ntile(5) igual ao Postgres: divide n linhas ordenadas em 5 grupos (primeiros grupos maiores). */
export function ntile5<T>(sorted: T[]): Map<T, number> {
  const n = sorted.length;
  const out = new Map<T, number>();
  const base = Math.floor(n / 5);
  const extra = n % 5;
  let i = 0;
  for (let b = 1; b <= 5; b++) {
    const size = base + (b <= extra ? 1 : 0);
    for (let k = 0; k < size; k++) out.set(sorted[i++]!, b);
  }
  return out;
}

export interface RfmInput {
  id: string;
  recency_days: number;
  frequency: number;
  monetary_cents: number;
}

export interface RfmRow extends RfmInput {
  r: number;
  f: number;
  m: number;
  segment: RfmSegment;
}

export function computeRfm(rows: RfmInput[]): RfmRow[] {
  // R: mais recente = 5 → ordena por recência desc (mais dias primeiro = nota 1)
  const byR = [...rows].sort((a, b) => b.recency_days - a.recency_days || a.id.localeCompare(b.id));
  const byF = [...rows].sort((a, b) => a.frequency - b.frequency || a.id.localeCompare(b.id));
  const byM = [...rows].sort((a, b) => a.monetary_cents - b.monetary_cents || a.id.localeCompare(b.id));
  const R = ntile5(byR);
  const F = ntile5(byF);
  const M = ntile5(byM);
  return rows.map((x) => {
    const r = R.get(x)!;
    const f = F.get(x)!;
    const m = M.get(x)!;
    return { ...x, r, f, m, segment: segmentFor(r, f, m) };
  });
}

export function fillMessage(tpl: string, vars: { nome: string; vendedora?: string }): string {
  const first = vars.nome.split(' ')[0] ?? vars.nome;
  return tpl.replaceAll('{nome}', first).replaceAll('{vendedora}', vars.vendedora ?? 'equipe');
}
