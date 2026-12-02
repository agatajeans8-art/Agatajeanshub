/**
 * EAN-13 interno. Prefixo 2 (faixa "uso interno/loja" do GS1), seguido de 11 dígitos
 * sequenciais e o dígito verificador.
 */
export function ean13CheckDigit(first12: string): number {
  if (!/^\d{12}$/.test(first12)) throw new Error('EAN-13 precisa de 12 dígitos antes do verificador');
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const n = Number(first12[i]);
    sum += i % 2 === 0 ? n : n * 3;
  }
  return (10 - (sum % 10)) % 10;
}

export function isValidEan13(code: string): boolean {
  if (!/^\d{13}$/.test(code)) return false;
  return ean13CheckDigit(code.slice(0, 12)) === Number(code[12]);
}

/** Gera EAN-13 interno a partir de um número sequencial (prefixo 2 + 11 dígitos). */
export function internalEan13(seq: number, prefix = '2'): string {
  const body = (prefix + String(seq).padStart(12 - prefix.length, '0')).slice(0, 12);
  return body + ean13CheckDigit(body);
}

const L = [
  '0001101',
  '0011001',
  '0010011',
  '0111101',
  '0100011',
  '0110001',
  '0101111',
  '0111011',
  '0110111',
  '0001011',
];
const G = [
  '0100111',
  '0110011',
  '0011011',
  '0100001',
  '0011101',
  '0111001',
  '0000101',
  '0010001',
  '0001001',
  '0010111',
];
const R = [
  '1110010',
  '1100110',
  '1101100',
  '1000010',
  '1011100',
  '1001110',
  '1010000',
  '1000100',
  '1001000',
  '1110100',
];
const PARITY = [
  'LLLLLL',
  'LLGLGG',
  'LLGGLG',
  'LLGGGL',
  'LGLLGG',
  'LGGLLG',
  'LGGGLL',
  'LGLGLG',
  'LGLGGL',
  'LGGLGL',
];

/** Retorna os 95 módulos (1 = barra) do EAN-13. */
export function ean13Modules(code: string): string {
  if (!isValidEan13(code)) throw new Error(`EAN-13 inválido: ${code}`);
  const d = code.split('').map(Number);
  const parity = PARITY[d[0]!]!;
  let bits = '101';
  for (let i = 1; i <= 6; i++) bits += (parity[i - 1] === 'L' ? L : G)[d[i]!];
  bits += '01010';
  for (let i = 7; i <= 12; i++) bits += R[d[i]!];
  bits += '101';
  return bits;
}

/** SVG simples do código de barras (para telas e impressão HTML). */
export function ean13Svg(code: string, opts: { height?: number; module?: number } = {}): string {
  const { height = 60, module = 2 } = opts;
  const bits = ean13Modules(code);
  const w = bits.length * module;
  let rects = '';
  let i = 0;
  while (i < bits.length) {
    if (bits[i] === '1') {
      let j = i;
      while (bits[j] === '1') j++;
      rects += `<rect x="${i * module}" y="0" width="${(j - i) * module}" height="${height}"/>`;
      i = j;
    } else i++;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${height}" width="${w}" height="${height}" fill="currentColor">${rects}</svg>`;
}

/** Normaliza o que vem de leitor USB / câmera. */
export function normalizeScan(raw: string): string {
  return raw.replace(/[\s\r\n]/g, '').trim();
}
