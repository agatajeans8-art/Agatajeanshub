import 'server-only';
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import { ean13Modules, isValidEan13 } from '@/lib/barcode';

export interface LabelItem {
  ref: string;
  name: string;
  color: string;
  size: string;
  sku: string;
  ean: string;
  price_cents: number;
  copies: number;
}

const MM = 72 / 25.4;
const NAVY = rgb(31 / 255, 36 / 255, 66 / 255);
const GRAY = rgb(0.45, 0.45, 0.45);

/** Converte texto para WinAnsi (fontes padrão do PDF não têm todos os glifos). */
function safe(s: string): string {
  return s
    .replace(/[–—]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
}

function drawEan(page: PDFPage, code: string, x: number, y: number, w: number, h: number, font: PDFFont) {
  if (!isValidEan13(code)) return;
  const bits = ean13Modules(code);
  const m = w / bits.length;
  for (let i = 0; i < bits.length; i++) {
    if (bits[i] === '1') {
      let j = i;
      while (bits[j] === '1') j++;
      const guard = i < 3 || (i >= 45 && i < 50) || i >= 92;
      page.drawRectangle({
        x: x + i * m,
        y: guard ? y : y + 2.2 * MM,
        width: (j - i) * m,
        height: guard ? h : h - 2.2 * MM,
        color: rgb(0, 0, 0),
      });
      i = j - 1;
    }
  }
  page.drawText(code, {
    x: x + w / 2 - font.widthOfTextAtSize(code, 6.5) / 2,
    y: y - 0.2 * MM,
    size: 6.5,
    font,
  });
}

/**
 * Etiquetas 50 × 30 mm (rolo térmico) — uma por página — ou folha A4 (3 × 9) com format = 'a4'.
 */
export async function buildLabelsPdf(
  items: LabelItem[],
  format: 'rolo' | 'a4' = 'rolo',
  storeName = 'Agata Jeans Wear',
) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const W = 50 * MM;
  const H = 30 * MM;
  const all = items.flatMap((it) => Array.from({ length: Math.max(0, it.copies) }, () => it));
  const price = (c: number) => 'R$ ' + (c / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 });

  const drawLabel = (page: PDFPage, it: LabelItem, ox: number, oy: number) => {
    page.drawText(safe(storeName.toUpperCase()), {
      x: ox + 2.5 * MM,
      y: oy + H - 4.5 * MM,
      size: 5.5,
      font: bold,
      color: NAVY,
    });
    page.drawText(safe(`${it.ref}  ${it.size}`), {
      x: ox + 2.5 * MM,
      y: oy + H - 8.5 * MM,
      size: 9,
      font: bold,
    });
    const p = price(it.price_cents);
    page.drawText(safe(p), {
      x: ox + W - 2.5 * MM - bold.widthOfTextAtSize(safe(p), 8),
      y: oy + H - 8.5 * MM,
      size: 8,
      font: bold,
    });
    page.drawText(safe(`${it.name} - ${it.color}`).slice(0, 42), {
      x: ox + 2.5 * MM,
      y: oy + H - 11.5 * MM,
      size: 5.5,
      font,
      color: GRAY,
    });
    drawEan(page, it.ean, ox + 4 * MM, oy + 3.2 * MM, W - 8 * MM, 11 * MM, font);
  };

  if (format === 'rolo') {
    for (const it of all) drawLabel(pdf.addPage([W, H]), it, 0, 0);
  } else {
    const A4: [number, number] = [210 * MM, 297 * MM];
    const cols = 3;
    const rows = 9;
    const mx = (210 * MM - cols * 63.5 * MM) / 2;
    const my = (297 * MM - rows * 30 * MM) / 2;
    for (let i = 0; i < all.length; i++) {
      const page = i % (cols * rows) === 0 ? pdf.addPage(A4) : pdf.getPage(pdf.getPageCount() - 1);
      const k = i % (cols * rows);
      const c = k % cols;
      const r = Math.floor(k / cols);
      drawLabel(page, all[i]!, mx + c * 63.5 * MM + 6.75 * MM, 297 * MM - my - (r + 1) * 30 * MM);
    }
  }
  if (!all.length) pdf.addPage([W, H]);
  return pdf.save();
}
