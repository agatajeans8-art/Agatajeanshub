'use client';

import {
  ArrowUpRight,
  Bell,
  Download,
  Eye,
  Filter,
  Package,
  Pencil,
  Plus,
  Receipt,
  Settings,
  ShoppingBag,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import Image from 'next/image';
import { useState, type ReactNode } from 'react';
import {
  AreaChart,
  Avatar,
  Badge,
  BarChart,
  Button,
  Card,
  Checkbox,
  DataTable,
  DeltaBadge,
  Dialog,
  DonutChart,
  DotMeter,
  HeroCard,
  HBarList,
  IconButton,
  Input,
  Kbd,
  Menu,
  NativeSelect,
  ProgressBar,
  Radio,
  SearchInput,
  SegmentedControl,
  Select,
  StatCard,
  Switch,
  Tabs,
  Tag,
  Toast,
  Tooltip,
  useToast,
} from '@/components/ui';
import { formatBRL } from '@/lib/money';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="type-overline text-fg-subtle">{title}</h2>
      {children}
    </section>
  );
}

const swatches: [string, string][] = [
  ['--navy-800', 'Marinho (primária)'],
  ['--navy-700', 'Hover'],
  ['--navy-900', 'Press'],
  ['--brand-gray', 'Cinza Jeans Wear'],
  ['--navy-300', 'Série 2'],
  ['--navy-500', 'Série 3'],
  ['--neutral-50', 'App'],
  ['--neutral-150', 'Página'],
  ['--green-400', 'Positivo (semântico)'],
  ['--amber-500', 'Alerta'],
  ['--red-500', 'Negativo'],
  ['--sky-600', 'Info'],
];

const days = [
  '01/12',
  '02/12',
  '03/12',
  '04/12',
  '05/12',
  '06/12',
  '07/12',
  '08/12',
  '09/12',
  '10/12',
  '11/12',
  '12/12',
];

export function DesignShowcase() {
  const [tab, setTab] = useState('visao');
  const [seg, setSeg] = useState('mes');
  const [sel, setSel] = useState('mes');
  const [chk, setChk] = useState(true);
  const [radio, setRadio] = useState('pix');
  const [sw, setSw] = useState(true);
  const [open, setOpen] = useState(false);
  const [selRows, setSelRows] = useState<string[]>(['1']);
  const toast = useToast();
  const rows = [
    { id: '1', code: '#1042', cliente: 'Boutique Bella', canal: 'WhatsApp', status: 'Pago', total: 248990 },
    { id: '2', code: '#1043', cliente: 'Studio Charme', canal: 'PDV', status: 'Entregue', total: 89900 },
    {
      id: '3',
      code: '#1044',
      cliente: 'Closet da Ju',
      canal: 'WhatsApp',
      status: 'Aguardando pagamento',
      total: 156700,
    },
  ];
  return (
    <div className="min-h-dvh bg-app">
      <header className="hero-surface px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <Image src="/brand/agata-logo-white.svg" alt="Agata Jeans Wear" width={96} height={89} />
            <div>
              <h1 className="font-display text-4xl leading-tight font-light">
                AgataHub <span className="font-semibold">design system</span>
              </h1>
              <p className="mt-1 text-fg-inverse-muted">
                Base do painel ADM, rebrand Agata Jeans Wear: marinho #1F2442 e cinza #9D9D9C.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="glass-dark" iconLeft={Download}>
              Exportar
            </Button>
            <Button variant="glass-dark" iconRight={ArrowUpRight} onClick={() => (location.href = '/login')}>
              Entrar
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-10 sm:px-6">
        <Section title="Logo">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="hero-surface flex h-48 items-center justify-center rounded-xl">
              <Image
                src="/brand/agata-logo-white.svg"
                alt="Logo branco sobre marinho"
                width={150}
                height={139}
              />
            </div>
            <div className="flex h-48 items-center justify-center rounded-xl border border-line-subtle bg-card">
              <Image
                src="/brand/agata-logo-navy.svg"
                alt="Logo marinho sobre branco"
                width={150}
                height={139}
              />
            </div>
          </div>
        </Section>

        <Section title="Cores">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {swatches.map(([v, l]) => (
              <div key={v} className="overflow-hidden rounded-md border border-line-subtle bg-card">
                <div className="h-16" style={{ background: `var(${v})` }} />
                <div className="p-2.5">
                  <div className="font-ui text-sm font-semibold">{l}</div>
                  <div className="font-mono text-2xs text-fg-muted">{v}</div>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Tipografia">
          <Card>
            <div className="flex flex-col gap-3">
              <div className="font-display text-5xl leading-tight font-light">
                Gestão completa, <span className="font-semibold">sem complicação.</span>
              </div>
              <div className="type-h1">Título H1 — Urbanist 600</div>
              <div className="type-h2">Título H2 — Urbanist 600</div>
              <div className="type-card-title">Título de card</div>
              <p>
                Texto corrido em Plus Jakarta Sans. Acompanhe pedidos, metas e desempenho da equipe em tempo
                real.
              </p>
              <div className="type-kpi">R$ 248.390,00</div>
              <div className="type-data">SKU AG1007-AZUC-38 · EAN 2000000000015</div>
              <div className="type-caption text-fg-muted">Legenda / caption</div>
            </div>
          </Card>
        </Section>

        <Section title="Botões">
          <div className="flex flex-wrap items-center gap-3">
            <Button iconLeft={Plus}>Nova venda</Button>
            <Button variant="secondary">Secundário</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="glass" iconLeft={Filter}>
              Glass
            </Button>
            <Button variant="success">Aprovar</Button>
            <Button variant="danger" iconLeft={Trash2}>
              Excluir
            </Button>
            <Button loading>Salvando</Button>
            <Button disabled>Desabilitado</Button>
            <Button size="sm">Pequeno</Button>
            <Button size="lg">Grande</Button>
          </div>
          <div className="hero-surface flex flex-wrap items-center gap-3 rounded-xl p-5">
            <Button variant="glass-dark" iconLeft={Receipt}>
              Glass dark
            </Button>
            <IconButton icon={Plus} variant="glass-dark" label="Adicionar" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <IconButton icon={Bell} label="Notificações" dot />
            <IconButton icon={Settings} label="Configurações" variant="solid" />
            <IconButton icon={Pencil} label="Editar" variant="outline" />
            <IconButton icon={Eye} label="Ver" variant="ghost" />
            <IconButton icon={Plus} label="Adicionar" variant="dark" />
            <Menu
              items={[
                { header: 'Pedido #1042' },
                { icon: Eye, label: 'Ver detalhes' },
                { icon: Pencil, label: 'Editar', shortcut: '⌘E' },
                { divider: true },
                { icon: Trash2, label: 'Cancelar', danger: true },
              ]}
            />
            <Tooltip label="Atalho para busca">
              <Kbd>⌘</Kbd>
            </Tooltip>
            <Kbd>F2</Kbd>
          </div>
        </Section>

        <Section title="Cards e KPIs">
          <div className="grid gap-4 lg:grid-cols-3">
            <HeroCard
              label="Vendido no mês"
              value="74.280,90"
              delta={<DeltaBadge value={12.4} label="+12,4%" solidOnDark />}
              caption="vs. mês passado"
              actions={
                <>
                  <Button variant="glass-dark" size="sm" iconLeft={Plus}>
                    Nova venda
                  </Button>
                  <Button variant="glass-dark" size="sm" iconRight={ArrowUpRight}>
                    Relatório
                  </Button>
                </>
              }
            >
              <ProgressBar value={74} inverse label="Meta R$ 100.000" valueLabel="74%" />
            </HeroCard>
            <div className="grid grid-cols-2 gap-3 lg:col-span-2">
              <StatCard
                label="Ticket médio"
                value="1.284,50"
                prefix="R$"
                icon={Wallet}
                delta={<DeltaBadge value={4.2} label="+4,2%" />}
              />
              <StatCard
                label="Pedidos"
                value="58"
                icon={ShoppingBag}
                delta={<DeltaBadge value={-3.1} label="-3,1%" />}
              />
              <StatCard
                label="Peças vendidas"
                value="1.120"
                icon={Package}
                delta={<DeltaBadge value={8} label="+8,0%" />}
              />
              <StatCard label="Novos clientes" value="14" icon={Users} caption="6 vieram de anúncios" />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <Card
              title="Card padrão"
              subtitle="Subtítulo"
              action={
                <Select
                  variant="pill"
                  value={sel}
                  onChange={setSel}
                  align="right"
                  options={[
                    { value: 'mes', label: 'Este mês' },
                    { value: 'semana', label: 'Esta semana' },
                  ]}
                />
              }
            >
              <p className="type-caption text-fg-muted">Conteúdo do card.</p>
            </Card>
            <Card variant="sunken" title="Sunken">
              <DotMeter value={7} />
            </Card>
            <Card variant="frost" title="Frost">
              <DotMeter value={6} tone="success" />
            </Card>
          </div>
        </Section>

        <Section title="Badges, tags e avatares">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="success">Pago</Badge>
            <Badge tone="warning">Aguardando pagamento</Badge>
            <Badge tone="danger">Cancelado</Badge>
            <Badge tone="info">Em separação</Badge>
            <Badge tone="brand">Enviado</Badge>
            <Badge tone="neutral">Rascunho</Badge>
            <Badge tone="success" variant="solid" icon={TrendingUp}>
              Meta batida
            </Badge>
            <Badge tone="brand" variant="outline" dot={false}>
              Grade fechada
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Tag>Skinny</Tag>
            <Tag selected>Wide leg</Tag>
            <Tag onClick={() => {}}>Mom</Tag>
            <Tag onRemove={() => {}}>Revenda</Tag>
          </div>
          <div className="flex items-center gap-3">
            <Avatar name="Bianca Souza" size={40} status="online" />
            <Avatar name="Carla Mendes" size={40} status="away" />
            <Avatar name="Duda Lima" size={40} />
          </div>
        </Section>

        <Section title="Progresso">
          <div className="grid gap-4 md:grid-cols-2">
            <ProgressBar value={62} label="Meta da semana" />
            <ProgressBar value={100} variant="success" label="Meta batida" />
            <ProgressBar value={35} variant="warning" label="Cobertura de estoque" />
            <ProgressBar value={48} variant="split" label="Split" />
          </div>
        </Section>

        <Section title="Navegação">
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { id: 'visao', label: 'Visão geral' },
              { id: 'pedidos', label: 'Pedidos', count: 12 },
              { id: 'estoque', label: 'Estoque', meta: 3 },
            ]}
          />
          <div className="flex flex-wrap gap-3">
            <SegmentedControl
              value={seg}
              onChange={setSeg}
              options={[
                { value: 'hoje', label: 'Hoje' },
                { value: 'semana', label: 'Semana' },
                { value: 'mes', label: 'Mês' },
                { value: 'ano', label: 'Ano' },
              ]}
            />
            <SegmentedControl
              variant="dark"
              size="sm"
              value={seg}
              onChange={setSeg}
              options={[
                { value: 'hoje', label: 'Hoje' },
                { value: 'mes', label: 'Mês' },
              ]}
            />
          </div>
        </Section>

        <Section title="Formulários">
          <div className="grid gap-4 md:grid-cols-3">
            <Input label="Nome comercial" placeholder="Calça mom Lara" />
            <Input label="Preço de atacado" prefix="R$" placeholder="0,00" hint="Preço por peça" />
            <Input label="REF" error="Já existe um produto com esta REF." defaultValue="AG1007" />
            <SearchInput placeholder="Buscar por REF, nome ou código" shortcut={['F2']} />
            <NativeSelect
              label="Categoria"
              options={[
                { value: 'c', label: 'Calças' },
                { value: 's', label: 'Shorts' },
              ]}
            />
            <Select
              label="Modelagem"
              value="mom"
              onChange={() => {}}
              options={[
                { value: 'mom', label: 'Mom' },
                { value: 'skinny', label: 'Skinny' },
              ]}
            />
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Checkbox checked={chk} onChange={setChk} label="Produto ativo" />
            <Checkbox checked={false} indeterminate label="Indeterminado" />
            <Radio checked={radio === 'pix'} value="pix" onChange={setRadio} label="Pix" />
            <Radio
              checked={radio === 'cartao'}
              value="cartao"
              onChange={setRadio}
              label="Cartão"
              description="Até 3x sem juros"
            />
            <Switch checked={sw} onChange={setSw} label="Enviar conversões ao Meta" />
          </div>
        </Section>

        <Section title="Feedback">
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setOpen(true)}>
              Abrir dialog
            </Button>
            <Button
              variant="secondary"
              onClick={() => toast.success('Venda registrada', 'Pedido #1045 · R$ 389,70')}
            >
              Toast de sucesso
            </Button>
            <Button
              variant="secondary"
              onClick={() => toast.error('Não foi possível salvar', 'Tente novamente.')}
            >
              Toast de erro
            </Button>
          </div>
          <div className="flex flex-wrap gap-3">
            <Toast tone="success" title="Estoque atualizado" message="12 peças lançadas na REF AG1007." />
            <Toast
              tone="warning"
              title="Estoque crítico"
              message="3 variações abaixo do mínimo."
              actionLabel="Ver alertas"
            />
            <Toast dark tone="info" title="Pedido enviado" message="Rastreio BR123456789AG" />
          </div>
          <Dialog
            open={open}
            onClose={() => setOpen(false)}
            icon={Receipt}
            title="Confirmar pagamento"
            description="O estoque será baixado e a comissão calculada."
            footer={
              <>
                <Button variant="secondary" onClick={() => setOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={() => setOpen(false)}>Confirmar</Button>
              </>
            }
          >
            <Input label="Valor recebido" prefix="R$" defaultValue="2.489,90" />
          </Dialog>
        </Section>

        <Section title="Tabela">
          <Card padded={false} className="p-4">
            <DataTable
              selectable
              selected={selRows}
              onSelectChange={setSelRows}
              columns={[
                { key: 'code', label: 'Pedido', render: (r) => <span className="font-mono">{r.code}</span> },
                { key: 'cliente', label: 'Cliente' },
                { key: 'canal', label: 'Canal', hideOnMobile: true },
                {
                  key: 'status',
                  label: 'Status',
                  render: (r) => (
                    <Badge tone={r.status === 'Pago' || r.status === 'Entregue' ? 'success' : 'warning'}>
                      {r.status}
                    </Badge>
                  ),
                },
                { key: 'total', label: 'Total', align: 'right', render: (r) => formatBRL(r.total) },
              ]}
              rows={rows}
            />
          </Card>
        </Section>

        <Section title="Gráficos">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card title="Vendas por dia" subtitle="Barras empilhadas por canal">
              <BarChart
                height={200}
                formatY={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(Math.round(v)))}
                formatValue={(v) => formatBRL(v * 100)}
                series={[
                  { key: 'whatsapp', label: 'WhatsApp', color: 'var(--chart-1)' },
                  { key: 'pdv', label: 'Loja (PDV)', color: 'var(--chart-2)' },
                ]}
                data={days.map((d, i) => ({
                  label: d,
                  whatsapp: 2000 + ((i * 1371) % 3000),
                  pdv: 800 + ((i * 733) % 1500),
                }))}
              />
            </Card>
            <Card title="Evolução no período" subtitle="Atual vs. período anterior">
              <AreaChart
                height={200}
                labels={days}
                data={days.map((_, i) => 3000 + Math.round(Math.sin(i / 2) * 900) + i * 150)}
                compare={days.map((_, i) => 2800 + Math.round(Math.cos(i / 2) * 700) + i * 80)}
                formatY={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(Math.round(v)))}
                formatValue={(v) => formatBRL(v * 100)}
              />
            </Card>
            <Card title="Vendas por categoria">
              <DonutChart
                centerLabel="Total"
                centerValue="R$ 74,3k"
                formatValue={(v) => formatBRL(v * 100)}
                segments={[
                  { label: 'Calças', value: 48200 },
                  { label: 'Shorts', value: 9800 },
                  { label: 'Jaquetas', value: 7600 },
                  { label: 'Saias', value: 5300 },
                  { label: 'Macacões', value: 3380 },
                ]}
              />
            </Card>
            <Card title="Tamanhos mais vendidos">
              <HBarList
                formatValue={(v) => `${v} pç`}
                items={[
                  { label: '38', value: 312 },
                  { label: '40', value: 296 },
                  { label: '42', value: 241 },
                  { label: '36', value: 138 },
                  { label: '44', value: 97 },
                ]}
              />
            </Card>
          </div>
        </Section>
      </main>
    </div>
  );
}
