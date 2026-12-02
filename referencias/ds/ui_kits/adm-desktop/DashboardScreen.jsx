function DashboardScreen({ onNav, onNewSale }) {
  const { HeroCard, Card, StatCard, BarChart, DonutChart, DataTable, Badge, Button, Select, IconButton, Icon, Tabs, Menu } = window.ALLE_DS;
  const [period, setPeriod] = React.useState('Este ano');
  const [catTab, setCatTab] = React.useState('rec');
  const alerts = [
    { icon: 'package', tone: 'warning', title: '3 produtos abaixo do mínimo', sub: 'Legging Compressão, Whey 900g, Creatina', to: 'estoque', cta: 'Repor' },
    { icon: 'receipt', tone: 'danger', title: 'Meta Ads — fatura atrasada', sub: 'R$ 6.240,00 · venceu 25/11', to: 'financeiro', cta: 'Pagar' },
    { icon: 'handshake', tone: 'info', title: 'Proposta SmartGym aguardando', sub: 'R$ 28.900 · enviada há 3 dias', to: 'vendas', cta: 'Abrir' },
    { icon: 'plane', tone: 'neutral', title: 'Férias para aprovar', sub: 'Júlia Melo · 02/12 → 16/12', to: 'rh', cta: 'Revisar' },
  ];
  const tint = { warning: ['var(--amber-50)', 'var(--amber-700)'], danger: ['var(--red-50)', 'var(--red-600)'], info: ['var(--sky-50)', 'var(--sky-600)'], neutral: ['var(--neutral-100)', 'var(--neutral-950)'] };
  return (
    <Grid>
      <Col xl={4} lg={5}>
        <HeroCard label="Faturamento de novembro" value="248.390" suffix=",90" delta="+12,4%" caption="vs. outubro · 1.284 pedidos" onAdd={onNewSale} style={{ flex: 1 }}
          actions={<><Button variant="glass-dark" size="sm" iconRight="download">Relatório</Button><Button variant="secondary" size="sm" iconRight="arrow-up-right" style={{ border: 0 }} onClick={() => onNav('vendas')}>Ver vendas</Button></>} />
      </Col>
      <Col xl={5} lg={7}>
        <Card title="Indicadores" action={<Menu items={[{ icon: 'calendar', label: 'Alterar período' }, { icon: 'layout-grid', label: 'Personalizar indicadores' }, { divider: true }, { icon: 'download', label: 'Exportar CSV' }]} />} style={{ flex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 12 }}>
            <StatCard icon="shopping-bag" label="Pedidos" value="1.284" delta="+8,2%" />
            <StatCard icon="receipt" label="Ticket médio" prefix="R$" value="193,40" delta="-2,1%" />
            <StatCard icon="user-plus" label="Novos clientes" value="312" delta="+14%" />
          </div>
        </Card>
      </Col>
      <Col xl={3} lg={12}>
        <Card title="Margem bruta" action={<Badge tone="success" dot={false} icon="trending-up" size="sm">+1,8 p.p.</Badge>} style={{ flex: 1 }}>
          <div style={{ font: 'var(--type-caption)', color: 'var(--text-secondary)' }}>Saúde da operação</div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '4px 0 12px' }}>
            <span style={{ font: '600 22px/1 var(--font-display)' }}>Excelente</span>
            <span style={{ font: '500 20px/1 var(--font-display)' }}>46%</span>
          </div>
          <div style={{ display: 'flex', gap: 4, height: 20 }}><div style={{ width: '72%', background: 'var(--neutral-950)', borderRadius: 4 }} /><div style={{ flex: 1, background: 'var(--neutral-200)', borderRadius: 4 }} /></div>
        </Card>
      </Col>

      <Col xl={8} lg={12}>
        <Card title="Vendas por canal" subtitle="Total no ano: R$ 1,24 mi" action={<Select variant="pill" align="right" value={period} onChange={setPeriod} options={['Este ano', 'Últimos 6 meses', 'Este trimestre']} />} style={{ flex: 1 }}>
          <BarChart height={210} highlightIndex={10} barWidth={22} formatY={(v) => v + 'k'} formatValue={(v) => 'R$ ' + v + ' mil'}
            series={[{ key: 'loja', label: 'Loja física', color: 'var(--chart-1)' }, { key: 'online', label: 'E-commerce', color: 'var(--chart-2)' }]}
            data={ALLE_DATA.salesByChannel} />
        </Card>
      </Col>
      <Col xl={4} lg={6}>
        <Card title="Receita por categoria" action={<Select variant="pill" align="right" options={['Novembro', 'Outubro']} />} style={{ flex: 1 }}>
          <Tabs fullWidth value={catTab} onChange={setCatTab} items={[{ id: 'rec', label: 'Receita', meta: 'R$ 248k' }, { id: 'qtd', label: 'Unidades', meta: '3.912' }]} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 16 }}>
            <DonutChart size={148} thickness={18} centerLabel={catTab === 'rec' ? 'Receita' : 'Unidades'} centerValue={catTab === 'rec' ? 'R$ 248k' : '3.912'} segments={ALLE_DATA.revenueByCategory} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
              {ALLE_DATA.revenueByCategory.map((c) => (
                <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ minWidth: 34, height: 20, borderRadius: 6, background: c.color, color: c.color === 'var(--chart-1)' ? '#fff' : 'var(--neutral-950)', font: '600 10px/20px var(--font-ui)', textAlign: 'center' }}>{c.value}%</span>
                  <span style={{ flex: 1, font: '500 13px/1.2 var(--font-ui)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.label}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </Col>
      <Col xl={8} lg={12} style={{ order: 0 }}>
        <Card title="Pedidos recentes" action={<><Select variant="pill" align="right" options={['Hoje', 'Esta semana']} /><Button variant="ghost" size="sm" iconRight="arrow-right" onClick={() => onNav('vendas')}>Ver todos</Button></>} style={{ flex: 1 }}>
          <DataTable dense rows={ALLE_DATA.orders.slice(0, 6)} columns={[
            { key: 'cliente', label: 'Cliente', render: (r) => <div><div style={{ font: '600 13px/1.3 var(--font-ui)' }}>{r.cliente}</div><div style={{ font: '400 11px/1.3 var(--font-mono)', color: 'var(--text-secondary)' }}>{r.id}</div></div> },
            { key: 'canal', label: 'Canal' },
            { key: 'data', label: 'Data', render: (r) => <span style={{ color: 'var(--text-secondary)' }}>{r.data}</span> },
            { key: 'total', label: 'Total', align: 'right', render: (r) => <b style={{ fontWeight: 600 }}>{brl(r.total)}</b> },
            { key: 'status', label: 'Status', render: (r) => <Badge tone={ALLE_TONE[r.status]}>{r.status}</Badge> },
          ]} />
        </Card>
      </Col>
      <Col xl={4} lg={6}>
        <Card title="Atenção hoje" subtitle="4 itens precisam de ação" style={{ flex: 1 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {alerts.map((a) => (
              <div key={a.title} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 10, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)' }}>
                <span style={{ width: 36, height: 36, borderRadius: 99, flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: tint[a.tone][0], color: tint[a.tone][1] }}><Icon name={a.icon} size={17} /></span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ font: '600 13px/1.3 var(--font-ui)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.title}</div>
                  <div style={{ font: '400 12px/1.3 var(--font-ui)', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.sub}</div>
                </div>
                <Button variant="secondary" size="sm" onClick={() => onNav(a.to)}>{a.cta}</Button>
              </div>
            ))}
          </div>
        </Card>
      </Col>
    </Grid>
  );
}
window.DashboardScreen = DashboardScreen;
