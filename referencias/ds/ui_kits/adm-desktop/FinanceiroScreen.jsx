function FinanceiroScreen({ toast }) {
  const { Card, HeroCard, StatCard, AreaChart, DonutChart, DataTable, Badge, Button, Select, Tabs, SegmentedControl, IconButton, Menu } = window.ALLE_DS;
  const [flow, setFlow] = React.useState('entradas');
  const [filter, setFilter] = React.useState('Todas');
  const cf = ALLE_DATA.cashflow;
  const bills = ALLE_DATA.bills.filter((b) => filter === 'Todas' || (filter === 'A pagar' ? b.valor < 0 : b.valor > 0));
  return (
    <Grid>
      <Col xl={4} lg={5}>
        <HeroCard tone="light" label="Saldo em caixa" value="184.920" suffix=",40" caption="3 contas · atualizado às 14:40" onAdd={() => {}} style={{ flex: 1 }}
          actions={<><Button size="sm" iconLeft="arrow-down-left">Receber</Button><Button variant="glass" size="sm" iconLeft="arrow-up-right">Pagar</Button></>} />
      </Col>
      <Col xl={8} lg={7}>
        <Card title="Resumo de novembro" action={<Select variant="pill" align="right" options={['Novembro', 'Outubro', 'Setembro']} />} style={{ flex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
            <StatCard icon="arrow-down-left" label="Receitas" prefix="R$" value="268.140" delta="+16%" />
            <StatCard icon="arrow-up-right" label="Despesas" prefix="R$" value="196.300" delta="+6,5%" deltaTone="warning" />
            <StatCard icon="piggy-bank" label="Lucro líquido" prefix="R$" value="71.840" delta="+52%" />
            <StatCard icon="calendar-clock" label="A pagar (7 dias)" prefix="R$" value="173.520" caption="4 contas" />
          </div>
        </Card>
      </Col>
      <Col xl={8} lg={12}>
        <Card title="Fluxo de caixa" subtitle="Últimos 6 meses · valores em milhares" action={<SegmentedControl size="sm" value={flow} onChange={setFlow} options={[{ value: 'entradas', label: 'Entradas' }, { value: 'saidas', label: 'Saídas' }]} />} style={{ flex: 1 }}>
          <div style={{ display: 'flex', gap: 24, marginBottom: 16 }}>
            <div><div style={{ font: 'var(--type-caption)', color: 'var(--text-secondary)' }}>Média mensal</div><div style={{ font: '500 22px/1.1 var(--font-display)' }}>{brl((cf[flow].reduce((a, b) => a + b, 0) / 6) * 1000, 0)}</div></div>
            <div><div style={{ font: 'var(--type-caption)', color: 'var(--text-secondary)' }}>Novembro</div><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ font: '500 22px/1.1 var(--font-display)' }}>{brl(cf[flow][5] * 1000, 0)}</span><Badge tone={flow === 'entradas' ? 'success' : 'warning'} dot={false} icon="trending-up" size="sm">{flow === 'entradas' ? '+16%' : '+6,5%'}</Badge></div></div>
          </div>
          <AreaChart height={200} data={cf[flow]} labels={cf.labels} highlightIndex={5} formatY={(v) => v + 'k'} formatValue={(v) => brl(v * 1000, 0)}
            color={flow === 'entradas' ? 'var(--green-400)' : 'var(--neutral-950)'} lineColor={flow === 'entradas' ? 'var(--green-600)' : 'var(--neutral-950)'} />
        </Card>
      </Col>
      <Col xl={4} lg={12}>
        <Card title="Despesas por categoria" action={<Menu items={[{ icon: 'list', label: 'Ver lançamentos' }, { icon: 'download', label: 'Exportar' }]} />} style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'center', margin: '4px 0 12px' }}><DonutChart size={170} thickness={20} centerLabel="Total" centerValue="R$ 196k" segments={ALLE_DATA.expenses} /></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {ALLE_DATA.expenses.map((e) => (
              <div key={e.label} style={{ display: 'flex', alignItems: 'center', gap: 8, font: '500 13px/1.2 var(--font-ui)' }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: e.color }} /><span style={{ flex: 1 }}>{e.label}</span>
                <span style={{ color: 'var(--text-secondary)' }}>{e.value}%</span><b style={{ fontWeight: 600, minWidth: 80, textAlign: 'right' }}>{brl(196300 * e.value / 100, 0)}</b>
              </div>
            ))}
          </div>
        </Card>
      </Col>
      <Col xl={12}>
        <Card title="Contas a pagar e receber" action={<><SegmentedControl size="sm" value={filter} onChange={setFilter} options={['Todas', 'A pagar', 'A receber']} /><Button size="sm" iconLeft="plus">Lançamento</Button></>}>
          <DataTable selectable rows={bills} columns={[
            { key: 'desc', label: 'Descrição', render: (r) => <span style={{ font: '600 13px var(--font-ui)' }}>{r.desc}</span> },
            { key: 'cat', label: 'Categoria' },
            { key: 'venc', label: 'Vencimento', sortable: true },
            { key: 'valor', label: 'Valor', align: 'right', render: (r) => <b style={{ fontWeight: 600, color: r.valor > 0 ? 'var(--text-positive)' : 'var(--text-primary)' }}>{r.valor > 0 ? '+ ' : ''}{brl(r.valor)}</b> },
            { key: 'status', label: 'Status', render: (r) => <Badge tone={ALLE_TONE[r.status]}>{r.status}</Badge> },
            { key: 'act', label: '', align: 'right', render: (r) => (r.status === 'Vence hoje' || r.status === 'Atrasado') ? <Button size="sm" variant="dark" onClick={() => toast({ title: 'Pagamento agendado', message: r.desc })}>Pagar</Button> : <Menu items={[{ icon: 'check', label: 'Marcar como pago' }, { icon: 'pencil', label: 'Editar' }, { icon: 'paperclip', label: 'Anexar comprovante' }, { divider: true }, { icon: 'trash-2', label: 'Excluir', danger: true }]} /> },
          ]} />
        </Card>
      </Col>
    </Grid>
  );
}
window.FinanceiroScreen = FinanceiroScreen;
