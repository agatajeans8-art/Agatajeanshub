function NovaVendaDialog({ open, onClose, onDone }) {
  const { Dialog, Button, Input, Select, Radio } = window.ALLE_DS;
  const [pay, setPay] = React.useState('pix');
  const [qtd, setQtd] = React.useState('1');
  const [prod, setProd] = React.useState(ALLE_DATA.products[0].sku);
  const p = ALLE_DATA.products.find((x) => x.sku === prod);
  const total = p.preco * (parseInt(qtd, 10) || 0);
  return (
    <Dialog open={open} onClose={onClose} icon="shopping-bag" title="Nova venda" description="Registre uma venda de balcão ou atacado." width={520}
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button onClick={() => onDone(total)} disabled={!total}>Registrar venda</Button></>}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Input label="Cliente" iconLeft="user" placeholder="Nome, CPF ou CNPJ" defaultValue="Academia Pulse" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px', gap: 12 }}>
          <Select label="Produto" value={prod} onChange={setProd} options={ALLE_DATA.products.map((x) => ({ value: x.sku, label: x.nome }))} />
          <Input label="Qtd." type="number" value={qtd} onChange={(e) => setQtd(e.target.value)} suffix="un" />
        </div>
        <div>
          <div style={{ font: 'var(--type-label)', marginBottom: 10 }}>Pagamento</div>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <Radio value="pix" checked={pay === 'pix'} onChange={setPay} label="Pix" />
            <Radio value="cartao" checked={pay === 'cartao'} onChange={setPay} label="Cartão" />
            <Radio value="boleto" checked={pay === 'boleto'} onChange={setPay} label="Boleto 28 dias" />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderRadius: 'var(--radius-md)', background: 'var(--surface-app)' }}>
          <span style={{ font: 'var(--type-label)', color: 'var(--text-secondary)' }}>Total</span>
          <span style={{ font: '500 24px/1 var(--font-display)', letterSpacing: '-0.02em' }}>{brl(total)}</span>
        </div>
      </div>
    </Dialog>
  );
}
function AdmApp() {
  const { Toast } = window.ALLE_DS;
  const bp = useBreakpoint();
  const [route, setRoute] = React.useState(() => localStorage.getItem('alle-adm-route') || 'dashboard');
  const [collapsed, setCollapsed] = React.useState(false);
  const [sale, setSale] = React.useState(false);
  const [toasts, setToasts] = React.useState([]);
  React.useEffect(() => { localStorage.setItem('alle-adm-route', route); }, [route]);
  const isCollapsed = collapsed || bp === 'md';
  const toast = (t) => { const id = Date.now() + Math.random(); setToasts((x) => [...x, { ...t, id }]); setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), 3600); };
  const nav = (r) => { setRoute(r); window.scrollTo(0, 0); };
  const meta = ADM_NAV.find((n) => n.id === route) || ADM_NAV[0];
  const screens = { dashboard: DashboardScreen, vendas: VendasScreen, estoque: EstoqueScreen, financeiro: FinanceiroScreen, rh: RHScreen, marketing: MarketingScreen };
  const Screen = screens[route] || DashboardScreen;
  return (
    <BPContext.Provider value={bp}>
      <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--surface-app)' }}>
        <Sidebar route={route} onNav={nav} collapsed={isCollapsed} onToggle={() => setCollapsed(!collapsed)} />
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <Topbar title={meta.title} sub={meta.sub} onNewSale={() => setSale(true)} />
          <main data-screen-label={meta.title} style={{ padding: 'var(--layout-page-pad)', maxWidth: 'var(--layout-max)', width: '100%' }}>
            <Screen key={route} onNav={nav} onNewSale={() => setSale(true)} toast={toast} />
          </main>
        </div>
      </div>
      <NovaVendaDialog open={sale} onClose={() => setSale(false)} onDone={(t) => { setSale(false); toast({ title: 'Venda registrada', message: 'Pedido #PED-48214 · ' + brl(t), actionLabel: 'Ver pedido' }); }} />
      <div style={{ position: 'fixed', right: 20, bottom: 20, zIndex: 'var(--z-toast)', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {toasts.map((t) => <Toast key={t.id} {...t} onClose={() => setToasts((x) => x.filter((y) => y.id !== t.id))} onAction={() => { nav('vendas'); }} />)}
      </div>
    </BPContext.Provider>
  );
}
window.AdmApp = AdmApp;
