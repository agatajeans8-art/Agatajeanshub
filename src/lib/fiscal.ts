/**
 * Integração fiscal (NFC-e / NF-e) — FORA DO ESCOPO AGORA (ver PENDENCIAS.md).
 * A interface fica pronta para plugar um emissor (Focus NFe, eNotas, PlugNotas…).
 */
export interface FiscalItem {
  sku: string;
  description: string;
  ncm: string | null;
  qty: number;
  unit_price_cents: number;
  total_cents: number;
}

export interface FiscalDocumentRequest {
  orderId: string;
  orderCode: string;
  kind: 'nfce' | 'nfe';
  customer?: { name: string; document?: string | null; email?: string | null };
  items: FiscalItem[];
  discount_cents: number;
  shipping_cents: number;
  payments: { method: string; amount_cents: number }[];
}

export interface FiscalDocumentResult {
  status: 'nao_fiscal' | 'autorizada' | 'rejeitada' | 'pendente';
  number?: string;
  series?: string;
  accessKey?: string;
  pdfUrl?: string;
  xmlUrl?: string;
  message?: string;
}

export interface FiscalProvider {
  readonly name: string;
  issue(req: FiscalDocumentRequest): Promise<FiscalDocumentResult>;
  cancel(accessKey: string, reason: string): Promise<FiscalDocumentResult>;
}

/** Implementação padrão: comprovante NÃO fiscal (nada é transmitido à SEFAZ). */
export const nonFiscalProvider: FiscalProvider = {
  name: 'Comprovante não fiscal',
  async issue() {
    return { status: 'nao_fiscal', message: 'Documento sem valor fiscal' };
  },
  async cancel() {
    return { status: 'nao_fiscal' };
  },
};

export function getFiscalProvider(): FiscalProvider {
  return nonFiscalProvider;
}
