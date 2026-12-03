import { Badge, Card, DataTable, Pagination, pageParams } from '@/components/ui';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { formatDateTimeBR } from '@/lib/dates';
import { formatBRL } from '@/lib/money';

export const metadata = { title: 'Auditoria' };

const ACTIONS: Record<string, { label: string; tone: 'danger' | 'warning' | 'info' | 'neutral' }> = {
  desconto_acima_limite: { label: 'Desconto acima do limite', tone: 'warning' },
  pedido_cancelado: { label: 'Pedido cancelado', tone: 'danger' },
  preco_alterado: { label: 'Preço alterado', tone: 'info' },
  inventario_aprovado: { label: 'Inventário aprovado', tone: 'info' },
  estoque_entrada_ajuste: { label: 'Ajuste de estoque (+)', tone: 'warning' },
  estoque_saida_ajuste: { label: 'Ajuste de estoque (−)', tone: 'warning' },
  estoque_saida_avaria: { label: 'Avaria', tone: 'neutral' },
  estoque_saida_brinde: { label: 'Brinde', tone: 'neutral' },
  caixa_diferenca: { label: 'Diferença de caixa', tone: 'danger' },
  pdv_troca: { label: 'Troca no PDV', tone: 'neutral' },
  pdv_devolucao: { label: 'Devolução no PDV', tone: 'warning' },
  usuario_criado: { label: 'Usuário criado', tone: 'info' },
  usuario_alterado: { label: 'Usuário alterado', tone: 'info' },
};

function describe(action: string, d: Record<string, unknown>): string {
  const money = (k: string) => (d[k] !== undefined ? formatBRL(Number(d[k])) : '');
  switch (action) {
    case 'desconto_acima_limite':
      return `Desconto ${money('desconto')} sobre ${money('subtotal')} (limite ${Number(d.limite_bps) / 100}%)`;
    case 'pedido_cancelado':
      return `${d.codigo ?? ''} · ${money('total')} · ${d.motivo ?? ''}`;
    case 'preco_alterado':
      return `${d.ref}: ${money('de')} → ${money('para')}`;
    case 'caixa_diferenca':
      return `Esperado ${money('esperado')} · contado ${money('contado')}`;
    case 'inventario_aprovado':
      return `${d.nome} · ${d.ajustes} ajustes`;
    default:
      return d.nota ? String(d.nota) : d.valor !== undefined ? money('valor') : '';
  }
}

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ acao?: string; pagina?: string }>;
}) {
  await requireProfile('audit');
  const sp = await searchParams;
  const supabase = await createClient();
  const { page, from, to } = pageParams(sp.pagina);
  let q = supabase
    .from('audit_log')
    .select('id, action, entity, data, created_at, profiles(full_name)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);
  if (sp.acao) q = q.eq('action', sp.acao);
  const { data, count } = await q;
  return (
    <Card
      title="Ações sensíveis"
      subtitle="Descontos acima do limite, ajustes de estoque, cancelamentos, preços e caixa."
      padded={false}
      bodyClassName="px-4 pb-4"
    >
      <DataTable
        dense
        rows={(data ?? []).map((a) => ({ ...a }))}
        emptyText="Nenhum registro."
        columns={[
          { key: 'created_at', label: 'Quando', render: (a) => formatDateTimeBR(a.created_at) },
          {
            key: 'action',
            label: 'Ação',
            render: (a) => (
              <Badge tone={ACTIONS[a.action]?.tone ?? 'neutral'}>
                {ACTIONS[a.action]?.label ?? a.action}
              </Badge>
            ),
          },
          {
            key: 'who',
            label: 'Usuário',
            render: (a) => (a.profiles as unknown as { full_name: string } | null)?.full_name ?? 'Sistema',
          },
          {
            key: 'data',
            label: 'Detalhe',
            wrap: true,
            render: (a) => (
              <span className="type-caption">
                {describe(a.action, (a.data ?? {}) as Record<string, unknown>)}
              </span>
            ),
          },
        ]}
      />
      <div className="mt-3">
        <Pagination page={page} total={count ?? 0} path="/auditoria" params={sp} />
      </div>
    </Card>
  );
}
