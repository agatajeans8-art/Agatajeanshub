function RHScreen({ toast }) {
  const { Card, StatCard, DataTable, Badge, Button, Select, SearchInput, Avatar, ProgressBar, Icon, Tabs, IconButton, Menu } = window.ALLE_DS;
  const [reqs, setReqs] = React.useState(ALLE_DATA.requests);
  const [tab, setTab] = React.useState('todos');
  const people = ALLE_DATA.people.filter((p) => tab === 'todos' || (tab === 'ferias' ? p.status === 'Férias' : p.status === 'Afastado'));
  const decide = (r, ok) => { setReqs((x) => x.filter((y) => y.id !== r.id)); toast({ tone: ok ? 'success' : 'info', title: ok ? 'Solicitação aprovada' : 'Solicitação recusada', message: r.tipo + ' · ' + r.nome }); };
  const maxH = Math.max(...ALLE_DATA.headcount.map((h) => h[1]));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--layout-gap)' }}>
      <Grid>
        <Col xl={3} lg={3} md={6}><StatCard variant="card" icon="users" label="Colaboradores" value="86" delta="+4" caption="4 admissões no mês" /></Col>
        <Col xl={3} lg={3} md={6}><StatCard variant="card" icon="plane" label="Em férias" value="6" caption="2 retornam esta semana" /></Col>
        <Col xl={3} lg={3} md={6}><StatCard variant="card" icon="user-minus" label="Turnover (12m)" value="1,8" suffix="%" delta="-0,4 p.p." deltaTone="success" /></Col>
        <Col xl={3} lg={3} md={6}><StatCard variant="card" icon="wallet" label="Folha de novembro" prefix="R$" value="142.300" caption="paga em 05/12" /></Col>
      </Grid>
      <Grid>
        <Col xl={8} lg={12}>
          <Card title="Colaboradores" action={<><SearchInput size="sm" shortcut={[]} placeholder="Buscar pessoa" style={{ width: 200 }} /><Button size="sm" iconLeft="user-plus">Admitir</Button></>} style={{ flex: 1 }}>
            <Tabs value={tab} onChange={setTab} items={[{ id: 'todos', label: 'Todos', count: 86 }, { id: 'ferias', label: 'Férias', count: 6 }, { id: 'afast', label: 'Afastados', count: 1 }]} style={{ marginBottom: 12 }} />
            <DataTable rows={people} columns={[
              { key: 'nome', label: 'Nome', sortable: true, render: (r) => <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Avatar name={r.nome} size={32} /><div><div style={{ font: '600 13px/1.3 var(--font-ui)' }}>{r.nome}</div><div style={{ font: '400 12px/1.3 var(--font-ui)', color: 'var(--text-secondary)' }}>{r.cargo}</div></div></div> },
              { key: 'setor', label: 'Setor' },
              { key: 'unidade', label: 'Unidade' },
              { key: 'admissao', label: 'Admissão', render: (r) => <span style={{ font: 'var(--type-data)' }}>{r.admissao}</span> },
              { key: 'status', label: 'Status', render: (r) => <Badge tone={ALLE_TONE[r.status]}>{r.status}</Badge> },
              { key: 'a', label: '', align: 'right', render: () => <Menu items={[{ icon: 'user', label: 'Ver perfil' }, { icon: 'file-text', label: 'Holerites' }, { icon: 'plane', label: 'Registrar férias' }, { divider: true }, { icon: 'user-x', label: 'Desligar', danger: true }]} /> },
            ]} />
          </Card>
        </Col>
        <Col xl={4} lg={12}>
          <Card title="Solicitações" subtitle={reqs.length ? reqs.length + ' aguardando aprovação' : 'Tudo em dia'} style={{ flex: 'none' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {reqs.length === 0 && <div style={{ padding: '20px 0', textAlign: 'center', font: 'var(--type-body-sm)', color: 'var(--text-secondary)' }}>Nenhuma solicitação pendente.</div>}
              {reqs.map((r) => (
                <div key={r.id} style={{ padding: 12, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar name={r.nome} size={32} />
                    <div style={{ flex: 1, minWidth: 0 }}><div style={{ font: '600 13px/1.3 var(--font-ui)' }}>{r.nome}</div><div style={{ font: '400 12px/1.3 var(--font-ui)', color: 'var(--text-secondary)' }}>{r.detalhe}</div></div>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, font: '600 11px var(--font-ui)', color: 'var(--text-secondary)' }}><Icon name={r.icon} size={13} />{r.tipo}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}><Button size="sm" variant="secondary" fullWidth onClick={() => decide(r, false)}>Recusar</Button><Button size="sm" variant="success" iconLeft="check" fullWidth onClick={() => decide(r, true)}>Aprovar</Button></div>
                </div>
              ))}
            </div>
          </Card>
          <Card title="Equipe por setor" style={{ flex: 1 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {ALLE_DATA.headcount.map(([s, n], i) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 96, font: '500 13px var(--font-ui)' }}>{s}</span>
                  <div style={{ flex: 1, height: 10, borderRadius: 99, background: 'var(--neutral-100)' }}><div style={{ width: (n / maxH) * 100 + '%', height: '100%', borderRadius: 99, background: i === 0 ? 'var(--neutral-950)' : 'var(--neutral-300)' }} /></div>
                  <b style={{ width: 24, textAlign: 'right', font: '600 13px var(--font-ui)' }}>{n}</b>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Grid>
    </div>
  );
}
window.RHScreen = RHScreen;
