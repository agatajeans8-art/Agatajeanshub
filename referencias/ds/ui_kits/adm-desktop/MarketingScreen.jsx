function MarketingScreen({ toast }) {
  const { Card, StatCard, DataTable, Badge, Button, Select, BarChart, DotMeter, ProgressBar, Switch, IconButton, Tag } = window.ALLE_DS;
  const [camps, setCamps] = React.useState(ALLE_DATA.campaigns);
  const toggle = (id) => setCamps((cs) => cs.map((c) => (c.id === id ? { ...c, status: c.status === 'Ativa' ? 'Pausada' : 'Ativa' } : c)));
  return (
    <Grid>
      <Col xl={3} lg={3} md={6}><StatCard variant="card" icon="megaphone" label="Investimento no mês" prefix="R$" value="12.850" caption="de R$ 18.400 planejados" /></Col>
      <Col xl={3} lg={3} md={6}><StatCard variant="card" icon="user-round-plus" label="Leads" value="2.340" delta="+31%" /></Col>
      <Col xl={3} lg={3} md={6}><StatCard variant="card" icon="target" label="CAC" prefix="R$" value="5,49" delta="-12%" deltaTone="success" /></Col>
      <Col xl={3} lg={3} md={6}><StatCard variant="card" icon="trending-up" label="ROAS médio" value="4,4" suffix="x" delta="+0,6x" /></Col>
      <Col xl={12}>
        <Card title="Campanhas" action={<><Select variant="pill" align="right" options={['Todos os canais', 'Meta Ads', 'Google Ads', 'Instagram', 'E-mail', 'B2B']} /><Button size="sm" iconLeft="plus">Nova campanha</Button></>}>
          <DataTable rows={camps} columns={[
            { key: 'nome', label: 'Campanha', render: (r) => <div><div style={{ font: '600 13px/1.3 var(--font-ui)' }}>{r.nome}</div><div style={{ font: '400 12px/1.3 var(--font-ui)', color: 'var(--text-secondary)' }}>{r.canal}</div></div> },
            { key: 'gasto', label: 'Orçamento usado', render: (r) => <div style={{ minWidth: 180 }}><ProgressBar value={r.gasto} max={r.orcamento} height={6} variant={r.status === 'Pausada' ? 'neutral' : 'ink'} label={brl(r.gasto, 0)} valueLabel={<span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>de {brl(r.orcamento, 0)}</span>} /></div> },
            { key: 'leads', label: 'Leads', align: 'right', render: (r) => r.leads.toLocaleString('pt-BR') },
            { key: 'roas', label: 'ROAS', align: 'right', render: (r) => r.roas ? <b style={{ fontWeight: 600 }}>{r.roas.toLocaleString('pt-BR')}x</b> : '—' },
            { key: 'status', label: 'Status', render: (r) => <Badge tone={ALLE_TONE[r.status]}>{r.status}</Badge> },
            { key: 'on', label: 'Veiculação', align: 'right', render: (r) => r.status === 'Agendada' ? <span style={{ font: 'var(--type-caption)', color: 'var(--text-secondary)' }}>inicia 01/12</span> : <Switch size="sm" checked={r.status === 'Ativa'} onChange={() => toggle(r.id)} /> },
          ]} />
        </Card>
      </Col>
      <Col xl={8} lg={12}>
        <Card title="Leads por semana" subtitle="Novembro · pago vs. orgânico" action={<Select variant="pill" align="right" options={['Novembro', 'Outubro']} />} style={{ flex: 1 }}>
          <BarChart height={200} mode="grouped" barWidth={44} highlightIndex={3} series={[{ key: 'pago', label: 'Mídia paga', color: 'var(--chart-1)' }, { key: 'organico', label: 'Orgânico', color: 'var(--chart-2)' }]} data={ALLE_DATA.leadsWeekly} />
        </Card>
      </Col>
      <Col xl={4} lg={12}>
        <Card variant="frost" padding={24} style={{ flex: 1, justifyContent: 'space-between' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ font: '500 13px var(--font-ui)', color: 'var(--text-secondary)' }}>Taxa de recompra</div>
            <div style={{ font: '500 64px/1 var(--font-display)', letterSpacing: '-0.03em', margin: '12px 0' }}>68%</div>
            <div style={{ font: 'var(--type-body-sm)', color: 'var(--text-secondary)', maxWidth: 260, margin: '0 auto' }}>dos clientes compraram de novo em até 90 dias.</div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 20 }}><DotMeter value={7} size={22} /></div>
        </Card>
      </Col>
    </Grid>
  );
}
window.MarketingScreen = MarketingScreen;
