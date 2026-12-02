function VendasScreen({ onNewSale, toast }) {
  const { Card, StatCard, DataTable, Badge, Button, Select, SearchInput, Tag, Tabs, SegmentedControl, Avatar, ProgressBar, IconButton, Icon } = window.ALLE_DS;
  const [tab, setTab] = React.useState('pedidos');
  const [status, setStatus] = React.useState('Todos');
  const [q, setQ] = React.useState('');
  const [sel, setSel] = React.useState([]);
  const statuses = ['Todos', 'Pago', 'Pendente', 'Em separação', 'Enviado', 'Cancelado'];
  const rows = ALLE_DATA.orders.filter((o) => (status === 'Todos' || o.status === status) && (o.cliente + o.id + o.itens).toLowerCase().includes(q.toLowerCase()));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--layout-gap)' }}>
      <Grid>
        <Col xl={3} lg={3} md={6}><StatCard variant="card" icon="banknote" label="Vendas hoje" prefix="R$" value="8.420" delta="+6,3%" caption="46 pedidos" /></Col>
        <Col xl={3} lg={3} md={6}><StatCard variant="card" icon="shopping-cart" label="Conversão e-commerce" value="3,8" suffix="%" delta="+0,4 p.p." /></Col>
        <Col xl={3} lg={3} md={6}><StatCard variant="card" icon="handshake" label="Pipeline B2B" prefix="R$" value="63.317" caption="7 negócios abertos" /></Col>
        <Col xl={3} lg={3} md={6}><StatCard variant="card" icon="rotate-ccw" label="Devoluções" value="1,2" suffix="%" delta="-0,3 p.p." deltaTone="success" /></Col>
      </Grid>
      <Card padding={0} style={{ gap: 0 }}>
        <div style={{ padding: '4px 20px 0' }}>
          <Tabs value={tab} onChange={setTab} items={[{ id: 'pedidos', label: 'Pedidos', count: 128 }, { id: 'pipeline', label: 'Pipeline comercial', count: 7 }, { id: 'equipe', label: 'Equipe & metas' }]} style={{ boxShadow: 'none' }} />
        </div>
        <div style={{ borderTop: '1px solid var(--border-subtle)', padding: 20 }}>
          {tab === 'pedidos' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <SearchInput size="sm" shortcut={[]} placeholder="Buscar pedido ou cliente" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 260 }} />
                <Select variant="pill" align="right" options={['Todos os canais', 'Loja física', 'E-commerce', 'Atacado']} />
                <Tag icon="calendar" onRemove={() => {}}>01–28 nov</Tag>
                <div style={{ flex: 1 }} />
                {sel.length > 0 && <span style={{ font: 'var(--type-label)', color: 'var(--text-secondary)' }}>{sel.length} selecionado(s)</span>}
                <Button variant="secondary" size="sm" iconLeft="download" onClick={() => toast({ title: 'Exportação iniciada', message: 'pedidos-novembro.xlsx' })}>Exportar</Button>
                <Button size="sm" iconLeft="plus" onClick={onNewSale}>Nova venda</Button>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{statuses.map((s) => <Tag key={s} selected={status === s} onClick={() => setStatus(s)}>{s}</Tag>)}</div>
              <DataTable selectable selected={sel} onSelectChange={setSel} rows={rows} columns={[
                { key: 'id', label: 'Pedido', render: (r) => <span style={{ font: 'var(--type-data)' }}>#{r.id}</span> },
                { key: 'cliente', label: 'Cliente', sortable: true, render: (r) => <span style={{ font: '600 13px var(--font-ui)' }}>{r.cliente}</span> },
                { key: 'itens', label: 'Itens', render: (r) => <span style={{ color: 'var(--text-secondary)', display: 'inline-block', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', verticalAlign: 'bottom' }}>{r.itens}</span> },
                { key: 'canal', label: 'Canal', render: (r) => <div><div>{r.canal}</div><div style={{ font: '400 12px/1.3 var(--font-ui)', color: 'var(--text-secondary)' }}>{r.pagamento}{r.vendedor !== '—' ? ' · ' + r.vendedor : ''}</div></div> },
                { key: 'data', label: 'Data', sortable: true },
                { key: 'total', label: 'Total', align: 'right', render: (r) => <b style={{ fontWeight: 600 }}>{brl(r.total)}</b> },
                { key: 'status', label: 'Status', render: (r) => <Badge tone={ALLE_TONE[r.status]}>{r.status}</Badge> },
              ]} emptyText="Nenhum pedido com esses filtros." />
            </div>
          )}
          {tab === 'pipeline' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(220px, 1fr))', gap: 12, overflowX: 'auto' }}>
              {ALLE_DATA.pipeline.map((col) => {
                const total = col.deals.reduce((s, d) => s + d.valor, 0);
                const won = col.stage === 'Fechado';
                return (
                  <div key={col.stage} style={{ background: won ? 'var(--green-50)' : 'var(--surface-app)', borderRadius: 'var(--radius-lg)', padding: 12, display: 'flex', flexDirection: 'column', gap: 10, minHeight: 320 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ font: '600 13px var(--font-ui)' }}>{col.stage} <span style={{ color: 'var(--text-tertiary)', fontWeight: 500 }}>· {col.deals.length}</span></span>
                      <IconButton icon="plus" variant="ghost" size="sm" label="Novo negócio" />
                    </div>
                    <div style={{ font: '500 18px/1 var(--font-display)', letterSpacing: '-0.02em' }}>{brl(total, 0)}</div>
                    {col.deals.map((d) => (
                      <div key={d.id} style={{ background: 'var(--surface-card)', border: '1px solid ' + (won ? 'var(--border-positive)' : 'var(--border-subtle)'), borderRadius: 'var(--radius-md)', padding: 12, display: 'flex', flexDirection: 'column', gap: 8, boxShadow: 'var(--shadow-xs)', cursor: 'grab' }}>
                        <div style={{ font: '600 13px/1.3 var(--font-ui)' }}>{d.nome}</div>
                        <div style={{ font: '400 12px/1.3 var(--font-body)', color: 'var(--text-secondary)' }}>{d.desc}</div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <b style={{ font: '600 13px var(--font-ui)' }}>{brl(d.valor, 0)}</b>
                          <Avatar name={d.dono} size={24} />
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
          {tab === 'equipe' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
              {ALLE_DATA.team.map((p, i) => {
                const pct = Math.round((p.vendido / p.meta) * 100);
                return (
                  <div key={p.nome} style={{ border: '1px solid var(--border-default)', borderRadius: 'var(--radius-lg)', padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Avatar name={p.nome} size={40} />
                      <div style={{ flex: 1 }}><div style={{ font: '600 14px var(--font-ui)' }}>{p.nome}</div><div style={{ font: 'var(--type-caption)', color: 'var(--text-secondary)' }}>{p.pedidos} pedidos no mês</div></div>
                      <span style={{ width: 28, height: 28, borderRadius: 99, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: i === 0 ? 'var(--neutral-950)' : 'var(--neutral-100)', color: i === 0 ? 'var(--neutral-0)' : 'var(--neutral-950)', font: '600 12px var(--font-ui)' }}>{i + 1}º</span>
                    </div>
                    <div style={{ font: '500 24px/1 var(--font-display)', letterSpacing: '-0.02em' }}>{brl(p.vendido, 0)}</div>
                    <ProgressBar value={pct} variant={pct >= 90 ? 'success' : 'ink'} label={'Meta ' + brl(p.meta, 0)} valueLabel={pct + '%'} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
window.VendasScreen = VendasScreen;
