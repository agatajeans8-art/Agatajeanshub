import { Tabs } from '@/components/ui';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { storeConfig } from '@/lib/store-cache';
import { can, type Role } from '@/lib/roles';
import { SettingsForms } from './settings-forms';

export const metadata = { title: 'Configurações' };

const TABS = [
  { id: 'vendas', label: 'Vendas' },
  { id: 'pagamentos', label: 'Pagamentos e frete' },
  { id: 'catalogo', label: 'Grades e catálogo' },
  { id: 'mensagens', label: 'Mensagens do WhatsApp' },
  { id: 'loja', label: 'Loja', admin: true },
  { id: 'usuarios', label: 'Usuários', admin: true },
  { id: 'meta', label: 'Integração Meta', admin: true },
];

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ aba?: string }> }) {
  const profile = await requireProfile('settings');
  const role = profile.role as Role;
  const admin = can(role, 'users');
  const sp = await searchParams;
  const tabs = TABS.filter((t) => !t.admin || admin);
  const tab = tabs.find((t) => t.id === sp.aba)?.id ?? 'vendas';
  const supabase = await createClient();
  // configurações, grades, categorias e coleções vêm do cache curto da loja (invalidado ao salvar)
  const [cfg, { data: store }, { data: users }, { data: sups }] = await Promise.all([
    storeConfig(profile.store_id),
    supabase.from('stores').select('*').eq('id', profile.store_id).single(),
    admin && tab === 'usuarios'
      ? supabase
          .from('profiles')
          .select('id, full_name, email, phone, role, active, commission_rate_bps, discount_limit_bps')
          .order('full_name')
      : Promise.resolve({ data: [] }),
    tab === 'catalogo'
      ? supabase.from('suppliers').select('id, name, kind').order('name')
      : Promise.resolve({ data: [] }),
  ]);
  const settings = cfg.settings;
  const grids = cfg.grids;
  const cats = cfg.categories;
  const cols = cfg.collections;
  return (
    <div className="flex flex-col gap-4">
      <Tabs
        value={tab}
        items={tabs.map((t) => ({ id: t.id, label: t.label, href: `/configuracoes?aba=${t.id}` }))}
      />
      <SettingsForms
        tab={tab}
        meId={profile.id}
        settings={settings!}
        store={store!}
        grids={grids ?? []}
        users={(users ?? []) as never}
        categories={cats ?? []}
        collections={cols ?? []}
        suppliers={sups ?? []}
        meta={{
          pixel: Boolean(process.env.META_PIXEL_ID),
          token: Boolean(process.env.META_CAPI_ACCESS_TOKEN),
          waba: Boolean(process.env.META_WABA_ID),
          testCode: Boolean(process.env.META_TEST_EVENT_CODE),
          version: process.env.META_GRAPH_API_VERSION || 'v27.0',
          webhook: Boolean(process.env.META_WEBHOOK_VERIFY_TOKEN),
        }}
      />
    </div>
  );
}
