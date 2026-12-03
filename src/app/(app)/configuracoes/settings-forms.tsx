'use client';

import { Plus, Save, UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  DataTable,
  Dialog,
  Input,
  NativeSelect,
  SegmentedControl,
  Switch,
  Tag,
  Textarea,
  useToast,
} from '@/components/ui';
import type { Tables } from '@/types/database';
import { PAYMENT_LABELS, SHIPPING_LABELS } from '@/lib/labels';
import { ROLE_LABELS, type Role } from '@/lib/roles';
import { SEGMENT_LABELS, SEGMENT_MESSAGES, SEGMENT_ORDER, type RfmSegment } from '@/lib/rfm';
import { formatPhoneBR } from '@/lib/whatsapp';
import { parseBRL } from '@/lib/money';
import { createUser, saveGrid, saveSettings, saveSimple, saveStore, updateUser } from './actions';

interface UserRow {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  role: Role;
  active: boolean;
  commission_rate_bps: number;
  discount_limit_bps: number | null;
  [k: string]: unknown;
}

export function SettingsForms(p: {
  tab: string;
  meId: string;
  settings: Tables<'settings'>;
  store: Tables<'stores'>;
  grids: { id: string; name: string; sizes: string[]; is_default: boolean }[];
  users: UserRow[];
  categories: { id: string; name: string }[];
  collections: { id: string; name: string }[];
  suppliers: { id: string; name: string; kind: string }[];
  meta: {
    pixel: boolean;
    token: boolean;
    waba: boolean;
    testCode: boolean;
    version: string;
    webhook: boolean;
  };
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const s = p.settings;
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, msg = 'Configurações salvas') =>
    start(async () => {
      const r = await fn();
      if (!r.ok) return void toast.error('Não foi possível salvar', r.error);
      toast.success(msg);
      router.refresh();
    });
  const limits = (s.discount_limits ?? {}) as Record<string, number>;
  const [sales, setSales] = useState({
    min_pieces: String(s.min_order_pieces),
    min_value: (Number(s.min_order_value_cents) / 100).toFixed(2).replace('.', ','),
    mode: s.min_order_mode as 'any' | 'all',
    grid_disc: String(s.closed_grid_discount_bps / 100),
    stale: String(s.stale_product_days),
    coverage: String(s.coverage_alert_days),
    ranking: s.ranking_show_values,
    lim: Object.fromEntries(
      (['vendedora', 'caixa', 'gerente'] as const).map((r) => [r, String((limits[r] ?? 0) / 100)]),
    ),
  });
  const [pay, setPay] = useState({
    methods: s.payment_methods,
    shipping: s.shipping_types,
    pix: s.pix_key ?? '',
    instructions: s.payment_instructions ?? '',
  });
  const tpl0 = (s.whatsapp_templates ?? {}) as Record<string, string>;
  const [tpl, setTpl] = useState<Record<string, string>>(
    Object.fromEntries(SEGMENT_ORDER.map((k) => [k, tpl0[k] ?? SEGMENT_MESSAGES[k]])),
  );
  const [store, setStore] = useState({
    name: p.store.name,
    legal_name: p.store.legal_name ?? '',
    document: p.store.document ?? '',
    phone: p.store.phone ?? '',
    email: p.store.email ?? '',
  });
  const [grid, setGrid] = useState({ name: '', sizes: '' });
  const [simple, setSimple] = useState({ cat: '', col: '', sup: '', supKind: 'fornecedor' });
  const [newUser, setNewUser] = useState<null | {
    email: string;
    full_name: string;
    role: Role;
    phone: string;
    password: string;
    commission: string;
  }>(null);
  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  if (p.tab === 'vendas')
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Pedido mínimo (atacado)">
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Peças"
                value={sales.min_pieces}
                onChange={(e) => setSales({ ...sales, min_pieces: e.target.value })}
                inputMode="numeric"
              />
              <Input
                label="Valor"
                prefix="R$"
                value={sales.min_value}
                onChange={(e) => setSales({ ...sales, min_value: e.target.value })}
                inputMode="decimal"
              />
            </div>
            <SegmentedControl
              value={sales.mode}
              onChange={(v) => setSales({ ...sales, mode: v })}
              options={[
                { value: 'any', label: 'Peças OU valor' },
                { value: 'all', label: 'Peças E valor' },
              ]}
            />
            <Input
              label="Desconto padrão da grade fechada"
              suffix="%"
              value={sales.grid_disc}
              onChange={(e) => setSales({ ...sales, grid_disc: e.target.value })}
              hint="Novas REFs começam com este valor; ajuste por produto."
            />
          </div>
        </Card>
        <Card title="Limites de desconto sem senha do gerente">
          <div className="grid grid-cols-3 gap-3">
            {(['vendedora', 'caixa', 'gerente'] as const).map((r) => (
              <Input
                key={r}
                label={ROLE_LABELS[r]}
                suffix="%"
                value={sales.lim[r] ?? ''}
                onChange={(e) => setSales({ ...sales, lim: { ...sales.lim, [r]: e.target.value } })}
                inputMode="decimal"
              />
            ))}
          </div>
        </Card>
        <Card title="Estoque e ranking">
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Produto parado após"
                suffix="dias"
                value={sales.stale}
                onChange={(e) => setSales({ ...sales, stale: e.target.value })}
              />
              <Input
                label="Alerta de cobertura abaixo de"
                suffix="dias"
                value={sales.coverage}
                onChange={(e) => setSales({ ...sales, coverage: e.target.value })}
              />
            </div>
            <Switch
              checked={sales.ranking}
              onChange={(v) => setSales({ ...sales, ranking: v })}
              label="Vendedoras veem os valores das colegas no ranking"
            />
          </div>
        </Card>
        <div className="flex items-end justify-end lg:col-span-2">
          <Button
            iconLeft={Save}
            loading={pending}
            onClick={() =>
              run(() =>
                saveSettings({
                  min_order_pieces: Number(sales.min_pieces) || 0,
                  min_order_value_cents: parseBRL(sales.min_value) ?? 0,
                  min_order_mode: sales.mode,
                  closed_grid_discount_bps: Math.round(Number(sales.grid_disc.replace(',', '.')) * 100) || 0,
                  stale_product_days: Number(sales.stale) || 45,
                  coverage_alert_days: Number(sales.coverage) || 15,
                  ranking_show_values: sales.ranking,
                  discount_limits: {
                    ...limits,
                    ...Object.fromEntries(
                      Object.entries(sales.lim).map(([k, v]) => [
                        k,
                        Math.round(Number(v.replace(',', '.')) * 100) || 0,
                      ]),
                    ),
                  },
                }),
              )
            }
          >
            Salvar
          </Button>
        </div>
      </div>
    );

  if (p.tab === 'pagamentos')
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Formas de pagamento aceitas">
          <div className="flex flex-col gap-2">
            {Object.entries(PAYMENT_LABELS)
              .filter(([k]) => k !== 'credito_troca')
              .map(([k, l]) => (
                <Checkbox
                  key={k}
                  checked={pay.methods.includes(k)}
                  onChange={() => setPay({ ...pay, methods: toggle(pay.methods, k) })}
                  label={l}
                />
              ))}
          </div>
        </Card>
        <Card title="Tipos de frete">
          <div className="flex flex-col gap-2">
            {Object.entries(SHIPPING_LABELS).map(([k, l]) => (
              <Checkbox
                key={k}
                checked={pay.shipping.includes(k)}
                onChange={() => setPay({ ...pay, shipping: toggle(pay.shipping, k) })}
                label={l}
              />
            ))}
          </div>
        </Card>
        <Card title="Instruções no link do pedido" className="lg:col-span-2">
          <div className="grid gap-3 md:grid-cols-2">
            <Input
              label="Chave Pix"
              value={pay.pix}
              onChange={(e) => setPay({ ...pay, pix: e.target.value })}
            />
            <Textarea
              label="Instruções de pagamento"
              rows={3}
              value={pay.instructions}
              onChange={(e) => setPay({ ...pay, instructions: e.target.value })}
              placeholder="Envie o comprovante para sua vendedora…"
            />
          </div>
        </Card>
        <div className="flex justify-end lg:col-span-2">
          <Button
            iconLeft={Save}
            loading={pending}
            onClick={() =>
              run(() =>
                saveSettings({
                  payment_methods: pay.methods,
                  shipping_types: pay.shipping,
                  pix_key: pay.pix || null,
                  payment_instructions: pay.instructions || null,
                }),
              )
            }
          >
            Salvar
          </Button>
        </div>
      </div>
    );

  if (p.tab === 'catalogo')
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Grades de tamanho">
          <ul className="mb-3 flex flex-col gap-1.5">
            {p.grids.map((g) => (
              <li key={g.id} className="flex items-center justify-between gap-2 text-sm">
                <span>
                  <b className="font-semibold">{g.name}</b>{' '}
                  <span className="font-mono text-xs text-fg-muted">{g.sizes.join(' · ')}</span>
                </span>
                {s.default_grid_id === g.id ? (
                  <Badge tone="brand">Padrão</Badge>
                ) : (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      run(() => saveSettings({ default_grid_id: g.id }), 'Grade padrão alterada')
                    }
                  >
                    Tornar padrão
                  </Button>
                )}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-end gap-2">
            <Input
              label="Nova grade"
              value={grid.name}
              onChange={(e) => setGrid({ ...grid, name: e.target.value })}
              placeholder="Grade 38–48"
              containerClassName="flex-1"
            />
            <Input
              label="Tamanhos"
              value={grid.sizes}
              onChange={(e) => setGrid({ ...grid, sizes: e.target.value })}
              placeholder="38, 40, 42, 44, 46, 48"
              containerClassName="flex-1"
            />
            <Button
              iconLeft={Plus}
              onClick={() =>
                run(
                  () => saveGrid({ name: grid.name, sizes: grid.sizes.split(/[,;\s]+/).filter(Boolean) }),
                  'Grade criada',
                )
              }
            >
              Adicionar
            </Button>
          </div>
        </Card>
        <Card title="Categorias e coleções">
          <div className="flex flex-wrap gap-1.5">
            {p.categories.map((c) => (
              <Tag key={c.id}>{c.name}</Tag>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <Input
              value={simple.cat}
              onChange={(e) => setSimple({ ...simple, cat: e.target.value })}
              placeholder="Nova categoria"
              containerClassName="flex-1"
            />
            <Button
              variant="secondary"
              iconLeft={Plus}
              onClick={() => run(() => saveSimple('categories', simple.cat), 'Categoria criada')}
            >
              Adicionar
            </Button>
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {p.collections.map((c) => (
              <Tag key={c.id}>{c.name}</Tag>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <Input
              value={simple.col}
              onChange={(e) => setSimple({ ...simple, col: e.target.value })}
              placeholder="Nova coleção"
              containerClassName="flex-1"
            />
            <Button
              variant="secondary"
              iconLeft={Plus}
              onClick={() => run(() => saveSimple('collections', simple.col), 'Coleção criada')}
            >
              Adicionar
            </Button>
          </div>
        </Card>
        <Card title="Fornecedores e facções" className="lg:col-span-2">
          <div className="flex flex-wrap gap-1.5">
            {p.suppliers.map((c) => (
              <Tag key={c.id}>
                {c.name} ·{' '}
                {c.kind === 'faccao' ? 'facção' : c.kind === 'producao_propria' ? 'própria' : 'fornecedor'}
              </Tag>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <Input
              value={simple.sup}
              onChange={(e) => setSimple({ ...simple, sup: e.target.value })}
              placeholder="Nome"
              containerClassName="flex-1"
            />
            <NativeSelect
              value={simple.supKind}
              onChange={(e) => setSimple({ ...simple, supKind: e.target.value })}
              options={[
                { value: 'fornecedor', label: 'Fornecedor' },
                { value: 'faccao', label: 'Facção' },
                { value: 'producao_propria', label: 'Produção própria' },
              ]}
            />
            <Button
              variant="secondary"
              iconLeft={Plus}
              onClick={() =>
                run(() => saveSimple('suppliers', simple.sup, { kind: simple.supKind }), 'Fornecedor criado')
              }
            >
              Adicionar
            </Button>
          </div>
        </Card>
      </div>
    );

  if (p.tab === 'mensagens')
    return (
      <Card
        title="Mensagens sugeridas por segmento RFM"
        subtitle="Use {nome} e {vendedora}. Aparecem no botão “Chamar no WhatsApp”."
      >
        <div className="grid gap-3 md:grid-cols-2">
          {SEGMENT_ORDER.map((k) => (
            <Textarea
              key={k}
              label={SEGMENT_LABELS[k as RfmSegment]}
              rows={3}
              value={tpl[k]}
              onChange={(e) => setTpl({ ...tpl, [k]: e.target.value })}
            />
          ))}
        </div>
        <div className="mt-4 flex justify-end">
          <Button
            iconLeft={Save}
            loading={pending}
            onClick={() => run(() => saveSettings({ whatsapp_templates: tpl }))}
          >
            Salvar mensagens
          </Button>
        </div>
      </Card>
    );

  if (p.tab === 'loja')
    return (
      <Card title="Dados da loja" className="max-w-3xl">
        <div className="grid gap-3 md:grid-cols-2">
          <Input
            label="Nome"
            value={store.name}
            onChange={(e) => setStore({ ...store, name: e.target.value })}
          />
          <Input
            label="Razão social"
            value={store.legal_name}
            onChange={(e) => setStore({ ...store, legal_name: e.target.value })}
          />
          <Input
            label="CNPJ"
            value={store.document}
            onChange={(e) => setStore({ ...store, document: e.target.value })}
          />
          <Input
            label="WhatsApp da loja"
            value={store.phone}
            onChange={(e) => setStore({ ...store, phone: e.target.value })}
          />
          <Input
            label="E-mail"
            value={store.email}
            onChange={(e) => setStore({ ...store, email: e.target.value })}
          />
          <Input label="ID da loja (store_id)" value={p.store.id} readOnly className="font-mono text-xs" />
        </div>
        <div className="mt-4 flex justify-end">
          <Button iconLeft={Save} loading={pending} onClick={() => run(() => saveStore(store))}>
            Salvar
          </Button>
        </div>
      </Card>
    );

  if (p.tab === 'usuarios')
    return (
      <Card
        title="Usuários e perfis"
        action={
          <Button
            iconLeft={UserPlus}
            onClick={() =>
              setNewUser({
                email: '',
                full_name: '',
                role: 'vendedora',
                phone: '',
                password: '',
                commission: '3',
              })
            }
          >
            Novo usuário
          </Button>
        }
        padded={false}
        bodyClassName="px-4 pb-4"
      >
        <DataTable
          minWidth={820}
          rows={p.users}
          columns={[
            {
              key: 'full_name',
              label: 'Nome',
              render: (u) => (
                <div className="flex flex-col">
                  <b className="font-semibold">{u.full_name}</b>
                  <span className="type-caption text-fg-muted">{u.email}</span>
                </div>
              ),
            },
            { key: 'phone', label: 'WhatsApp', render: (u) => formatPhoneBR(u.phone) || '—' },
            {
              key: 'role',
              label: 'Perfil',
              render: (u) => (
                <NativeSelect
                  size="sm"
                  aria-label="Perfil"
                  value={u.role}
                  disabled={u.id === p.meId}
                  onChange={(e) =>
                    run(() => updateUser(u.id, { role: e.target.value as Role }), 'Perfil alterado')
                  }
                  options={Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }))}
                />
              ),
            },
            {
              key: 'commission_rate_bps',
              label: 'Comissão',
              align: 'right',
              render: (u) => (u.role === 'vendedora' ? `${u.commission_rate_bps / 100}%` : '—'),
            },
            {
              key: 'active',
              label: 'Ativo',
              render: (u) => (
                <Switch
                  size="sm"
                  checked={u.active}
                  disabled={u.id === p.meId}
                  onChange={(v) =>
                    run(() => updateUser(u.id, { active: v }), v ? 'Usuário reativado' : 'Usuário desativado')
                  }
                />
              ),
            },
          ]}
        />
        <Dialog
          open={!!newUser}
          onClose={() => setNewUser(null)}
          title="Novo usuário"
          description="O acesso fica liberado na hora. Passe a senha temporária para a pessoa."
          footer={
            <Button
              loading={pending}
              onClick={() =>
                newUser &&
                run(async () => {
                  const r = await createUser({
                    ...newUser,
                    commission_pct: Number(newUser.commission.replace(',', '.')),
                  });
                  if (r.ok) setNewUser(null);
                  return r;
                }, 'Usuário criado')
              }
            >
              Criar usuário
            </Button>
          }
        >
          {newUser && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Nome"
                value={newUser.full_name}
                onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
              />
              <Input
                label="E-mail"
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              />
              <NativeSelect
                label="Perfil"
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value as Role })}
                options={Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }))}
              />
              <Input
                label="WhatsApp"
                value={newUser.phone}
                onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
              />
              <Input
                label="Senha temporária"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                hint="Mínimo 8 caracteres"
              />
              {newUser.role === 'vendedora' && (
                <Input
                  label="Comissão"
                  suffix="%"
                  value={newUser.commission}
                  onChange={(e) => setNewUser({ ...newUser, commission: e.target.value })}
                />
              )}
            </div>
          )}
        </Dialog>
      </Card>
    );

  // meta
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title="Conversions API">
        <div className="flex flex-col gap-3">
          <Switch
            checked={s.meta_enabled}
            onChange={(v) => run(() => saveSettings({ meta_enabled: v }))}
            label="Enviar conversões ao Meta (Lead e Purchase)"
          />
          <Switch
            checked={s.meta_send_initiate_checkout}
            onChange={(v) => run(() => saveSettings({ meta_send_initiate_checkout: v }))}
            label="Enviar também InitiateCheckout (pedido criado)"
          />
          <ul className="mt-2 flex flex-col gap-1.5 text-sm">
            {[
              ['Pixel ID', p.meta.pixel],
              ['Token da Conversions API', p.meta.token],
              ['WhatsApp Business Account (Click-to-WhatsApp)', p.meta.waba],
              ['Token do webhook do WhatsApp', p.meta.webhook],
              ['Test event code (dev/preview)', p.meta.testCode],
            ].map(([l, ok]) => (
              <li key={String(l)} className="flex justify-between">
                <span>{l}</span>
                <Badge tone={ok ? 'success' : 'warning'}>{ok ? 'Configurado' : 'Pendente'}</Badge>
              </li>
            ))}
          </ul>
          <p className="type-caption text-fg-muted">
            Os segredos ficam nas variáveis de ambiente (Vercel e Supabase), nunca no banco. Versão da Graph
            API: {p.meta.version}.
          </p>
        </div>
      </Card>
      <Card title="Webhook do WhatsApp (Click-to-WhatsApp)">
        <p className="text-sm">No app do Meta, em WhatsApp &gt; Configuração, cadastre:</p>
        <ul className="mt-2 flex flex-col gap-1 text-sm">
          <li>
            URL de callback:{' '}
            <span className="font-mono text-xs">
              {process.env.NEXT_PUBLIC_SITE_URL ?? ''}/api/whatsapp/webhook
            </span>
          </li>
          <li>Token de verificação: o valor de META_WEBHOOK_VERIFY_TOKEN</li>
          <li>
            Campo assinado: <span className="font-mono text-xs">messages</span>
          </li>
        </ul>
        <p className="mt-3 type-caption text-fg-muted">
          Quando uma lojista chama pelo anúncio, o ctwa_clid é guardado e vinculado automaticamente ao
          cadastro com o mesmo WhatsApp.
        </p>
      </Card>
    </div>
  );
}
