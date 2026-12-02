const M_HOURLY = [['9h', 3, 2], ['10h', 5, 3], ['11h', 7, 4], ['12h', 9, 6], ['13h', 6, 5], ['14h', 8, 7], ['15h', 5, 4], ['16h', 4, 6], ['17h', 7, 5], ['18h', 10, 8]].map(([label, loja, online]) => ({ label, loja, online }));
function MTitle({ children, right }) {
  return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, margin: '4px 2px 0' }}><h2 style={{ margin: 0, font: '600 17px/1.2 var(--font-display)' }}>{children}</h2>{right}</div>;
}
function MHeader({ title, sub }) {
  const { IconButton, Avatar } = window.ALLE_DS;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 2px' }}>
      <img src="../../assets/logo/alle-logo-black.png" alt="ALLE Fitness" style={{ width: 40, height: 40, borderRadius: 10 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ font: '600 17px/1.2 var(--font-display)' }}>{title}</div>
        <div style={{ font: 'var(--type-caption)', color: 'var(--text-secondary)' }}>{sub}</div>
      </div>
      <IconButton icon="bell" label="Notificações" dot />
      <Avatar name={ALLE_DATA.user.name} size={40} />
    </div>
  );
}
function MobileHome({ go, onNewSale }) {
  const { HeroCard, Card, StatCard, BarChart, SegmentedControl, Button, ProgressBar, Avatar, Icon } = window.ALLE_DS;
  const [p, setP] = React.useState('Hoje');
  const v = { Hoje: ['8.420', '46 pedidos · +6,3% vs. ontem'], Semana: ['52.870', '291 pedidos · +9,1%'], 'Mês': ['248.390', '1.284 pedidos · +12,4%'] }[p];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <MHeader title="Olá, Marina" sub="Sexta, 28 de novembro" />
      <SegmentedControl fullWidth options={['Hoje', 'Semana', 'Mês']} value={p} onChange={setP} />
      <HeroCard label={'Vendas · ' + p.toLowerCase()} value={v[0]} caption={v[1]} style={{ minHeight: 0 }}
        actions={<><Button variant="glass-dark" size="sm" iconRight="chart-pie">Relatório</Button><Button variant="secondary" size="sm" iconLeft="plus" style={{ border: 0 }} onClick={onNewSale}>Nova venda</Button></>} />
      <div style={{ display: 'flex', gap: 10, overflowX: 'auto', margin: '0 -16px', padding: '0 16px', scrollbarWidth: 'none' }}>
        <StatCard icon="shopping-bag" label="Pedidos" value="46" delta="+4" style={{ flex: '0 0 148px' }} />
        <StatCard icon="receipt" label="Ticket médio" prefix="R$" value="183" delta="-2%" style={{ flex: '0 0 148px' }} />
        <StatCard icon="shopping-cart" label="Conversão" value="3,8" suffix="%" delta="+0,4" style={{ flex: '0 0 148px' }} />
        <StatCard icon="user-plus" label="Novos clientes" value="12" style={{ flex: '0 0 148px' }} />
      </div>
      <Card title="Vendas por hora" padding={16}>
        <BarChart height={130} barWidth={12} highlightIndex={9} formatY={(v) => v} formatValue={(v) => v + ' pedidos'} series={[{ key: 'loja', label: 'Loja', color: 'var(--chart-1)' }, { key: 'online', label: 'Online', color: 'var(--chart-2)' }]} data={M_HOURLY} />
      </Card>
      <Card title="Meta de novembro" action={<span style={{ font: '600 13px var(--font-ui)' }}>78%</span>} padding={16}>
        <ProgressBar variant="split" height={14} value={78} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, font: 'var(--type-caption)', color: 'var(--text-secondary)' }}><span>R$ 248.390 vendidos</span><span>faltam R$ 71.610</span></div>
      </Card>
      <MTitle right={<Button variant="ghost" size="sm" iconRight="arrow-right" onClick={() => go('equipe')}>Ver equipe</Button>}>Top vendedores</MTitle>
      <Card padding={6}>
        {ALLE_DATA.team.slice(0, 3).map((t, i) => (
          <div key={t.nome} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, borderTop: i ? '1px solid var(--border-subtle)' : 0 }}>
            <Avatar name={t.nome} size={36} />
            <div style={{ flex: 1, minWidth: 0 }}><div style={{ font: '600 14px/1.2 var(--font-ui)' }}>{t.nome}</div><div style={{ font: 'var(--type-caption)', color: 'var(--text-secondary)' }}>{Math.round((t.vendido / t.meta) * 100)}% da meta</div></div>
            <b style={{ font: '600 14px var(--font-ui)' }}>{brl(t.vendido, 0)}</b>
          </div>
        ))}
      </Card>
      <button type="button" onClick={() => go('estoque')} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, borderRadius: 'var(--radius-lg)', border: 0, background: 'var(--amber-50)', cursor: 'pointer', textAlign: 'left' }}>
        <span style={{ width: 36, height: 36, borderRadius: 99, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'var(--amber-100)', color: 'var(--amber-700)', flex: 'none' }}><Icon name="triangle-alert" size={18} /></span>
        <span style={{ flex: 1 }}><span style={{ display: 'block', font: '600 14px/1.2 var(--font-ui)' }}>3 produtos acabando</span><span style={{ font: 'var(--type-caption)', color: 'var(--text-secondary)' }}>Reponha antes do fim de semana</span></span>
        <Icon name="chevron-right" size={18} />
      </button>
    </div>
  );
}
function MobileOrders({ onOpen }) {
  const { SearchInput, Tag, Badge, Icon } = window.ALLE_DS;
  const [st, setSt] = React.useState('Todos');
  const rows = ALLE_DATA.orders.filter((o) => st === 'Todos' || o.status === st);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <MHeader title="Pedidos" sub="128 em novembro" />
      <SearchInput shortcut={[]} placeholder="Buscar pedido ou cliente" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', boxShadow: 'var(--shadow-glass)', borderRadius: 999 }} />
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', margin: '0 -16px', padding: '0 16px', scrollbarWidth: 'none' }}>
        {['Todos', 'Pago', 'Pendente', 'Em separação', 'Enviado'].map((s) => <Tag key={s} selected={st === s} onClick={() => setSt(s)} style={{ height: 34, padding: '0 14px' }}>{s}</Tag>)}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {rows.map((o) => (
          <button key={o.id} type="button" onClick={() => onOpen(o)} style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 14, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-xs)', cursor: 'pointer', textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
              <span style={{ flex: 1, font: '600 15px/1.2 var(--font-ui)', color: 'var(--text-primary)' }}>{o.cliente}</span>
              <Badge tone={ALLE_TONE[o.status]}>{o.status}</Badge>
            </div>
            <div style={{ font: '400 13px/1.35 var(--font-body)', color: 'var(--text-secondary)', width: '100%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{o.itens}</div>
            <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              <span style={{ flex: 1, font: '400 12px/1 var(--font-mono)', color: 'var(--text-tertiary)' }}>#{o.id} · {o.data}</span>
              <b style={{ font: '600 15px var(--font-display)', color: 'var(--text-primary)' }}>{brl(o.total)}</b>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
function MobileStock({ toast }) {
  const { Card, Badge, Button, SegmentedControl, StatCard } = window.ALLE_DS;
  const low = ALLE_DATA.products.filter((p) => p.estoque < p.min);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <MHeader title="Estoque" sub="Alertas e reposição" />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <StatCard icon="triangle-alert" label="Baixo estoque" value="2" />
        <StatCard icon="circle-off" label="Esgotados" value="1" />
      </div>
      <MTitle>Repor agora</MTitle>
      {low.map((p) => (
        <Card key={p.sku} padding={14} bodyStyle={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <div style={{ flex: 1 }}><div style={{ font: '600 15px/1.25 var(--font-ui)' }}>{p.nome}</div><div style={{ font: '400 12px/1.4 var(--font-mono)', color: 'var(--text-secondary)' }}>{p.sku}</div></div>
            <Badge tone={ALLE_TONE[stockStatus(p)]}>{stockStatus(p)}</Badge>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ flex: 1, height: 8, borderRadius: 99, background: 'var(--neutral-100)' }}><div style={{ width: Math.max(3, (p.estoque / p.min) * 100) + '%', height: '100%', borderRadius: 99, background: p.estoque ? 'var(--amber-500)' : 'var(--red-500)' }} /></div>
            <span style={{ font: '600 13px var(--font-ui)' }}>{p.estoque}<span style={{ color: 'var(--text-tertiary)', fontWeight: 400 }}> / {p.min}</span></span>
          </div>
          <Button variant="dark" fullWidth iconLeft="shopping-cart" onClick={() => toast({ title: 'Pedido de compra criado', message: p.nome + ' · +' + (p.min * 2 - p.estoque) + ' un' })}>{'Comprar ' + (p.min * 2 - p.estoque) + ' un'}</Button>
        </Card>
      ))}
    </div>
  );
}
function MobileTeam() {
  const { Card, ProgressBar, Avatar, SegmentedControl, DotMeter } = window.ALLE_DS;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <MHeader title="Equipe" sub="Metas de novembro" />
      <SegmentedControl fullWidth options={['Lojas', 'B2B', 'Online']} defaultValue="Lojas" />
      {ALLE_DATA.team.map((t, i) => {
        const pct = Math.round((t.vendido / t.meta) * 100);
        return (
          <Card key={t.nome} padding={16} bodyStyle={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Avatar name={t.nome} size={44} />
              <div style={{ flex: 1 }}><div style={{ font: '600 15px var(--font-ui)' }}>{t.nome}</div><div style={{ font: 'var(--type-caption)', color: 'var(--text-secondary)' }}>{t.pedidos} pedidos</div></div>
              <span style={{ width: 32, height: 32, borderRadius: 99, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: i === 0 ? 'var(--neutral-950)' : 'var(--neutral-100)', color: i === 0 ? 'var(--neutral-0)' : 'var(--neutral-950)', font: '600 13px var(--font-ui)' }}>{i + 1}º</span>
            </div>
            <div style={{ font: '500 26px/1 var(--font-display)', letterSpacing: '-0.02em' }}>{brl(t.vendido, 0)}</div>
            <ProgressBar value={pct} variant={pct >= 90 ? 'success' : 'ink'} label={'Meta ' + brl(t.meta, 0)} valueLabel={pct + '%'} />
          </Card>
        );
      })}
    </div>
  );
}
Object.assign(window, { MobileHome, MobileOrders, MobileStock, MobileTeam, MHeader, MTitle });
