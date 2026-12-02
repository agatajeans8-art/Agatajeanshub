/** SKU = REF-COR-TAM, ex.: "AG1024-AZCL-38". */

export function slugCode(s: string, max = 4): string {
  const clean = s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, ' ')
    .trim();
  if (!clean) return 'X';
  const words = clean.split(/\s+/);
  if (words.length === 1) return words[0]!.slice(0, max);
  // primeira letra de cada palavra + completa com a primeira palavra
  const initials = words.map((w) => w[0]).join('');
  if (initials.length >= max) return initials.slice(0, max);
  return (words[0]!.slice(0, max - initials.length + 1) + initials.slice(1)).slice(0, max);
}

export function buildSku(ref: string, color: string, size: string): string {
  const r = ref
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 12);
  return `${r}-${slugCode(color)}-${size.toUpperCase().replace(/\s+/g, '')}`;
}

export interface VariantSeed {
  color: string;
  size: string;
  sku: string;
}

/** Gera a matriz cor × tamanho. */
export function variantMatrix(ref: string, colors: string[], sizes: string[]): VariantSeed[] {
  const out: VariantSeed[] = [];
  const seen = new Set<string>();
  for (const color of colors) {
    for (const size of sizes) {
      let sku = buildSku(ref, color, size);
      let n = 2;
      while (seen.has(sku)) sku = `${buildSku(ref, color, size)}-${n++}`;
      seen.add(sku);
      out.push({ color, size, sku });
    }
  }
  return out;
}

/** Ordena tamanhos numéricos e letras (PP, P, M, G, GG, XG) de forma natural. */
const LETTER_ORDER = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'XXG', 'EXG', 'U'];
export function compareSizes(a: string, b: string): number {
  const na = Number(a);
  const nb = Number(b);
  if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
  const ia = LETTER_ORDER.indexOf(a.toUpperCase());
  const ib = LETTER_ORDER.indexOf(b.toUpperCase());
  if (ia >= 0 && ib >= 0) return ia - ib;
  return a.localeCompare(b, 'pt-BR');
}

export function gridSizes(from: number, to: number, step = 2): string[] {
  const out: string[] = [];
  for (let s = from; s <= to; s += step) out.push(String(s));
  return out;
}
