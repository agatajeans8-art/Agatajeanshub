/** Resultado padrão de Server Actions. */
export type ActionResult<T = undefined> =
  { ok: true; data?: T; message?: string } | { ok: false; error: string };

/** Traduz erros do Postgres/Supabase para mensagens amigáveis em PT-BR. */
export function friendlyError(e: unknown): string {
  const msg =
    typeof e === 'object' && e && 'message' in e ? String((e as { message: unknown }).message) : String(e);
  if (/Acesso negado|42501|permission denied|row-level security/i.test(msg))
    return 'Você não tem permissão para esta ação.';
  if (/duplicate key.*sku/i.test(msg)) return 'Já existe uma variação com este SKU.';
  if (/duplicate key.*ref/i.test(msg)) return 'Já existe um produto com esta REF.';
  if (/duplicate key.*document/i.test(msg)) return 'Já existe um cliente com este CPF/CNPJ.';
  if (/duplicate key/i.test(msg)) return 'Registro duplicado.';
  if (/JWT|not authenticated/i.test(msg)) return 'Sua sessão expirou. Entre novamente.';
  return msg.replace(/^ERROR:\s*/i, '');
}

export function ok<T>(data?: T, message?: string): ActionResult<T> {
  return { ok: true, data, message };
}
export function fail(e: unknown): ActionResult<never> {
  return { ok: false, error: friendlyError(e) };
}
