function MobileTabBar({ tab, onTab, onNewSale }) {
  const { Icon } = window.ALLE_DS;
  const items = [['inicio', 'house', 'Início'], ['pedidos', 'receipt', 'Pedidos'], ['estoque', 'package', 'Estoque'], ['equipe', 'users', 'Equipe']];
  return (
    <div style={{ position: 'absolute', left: 14, right: 14, bottom: 26, zIndex: 5, display: 'flex', alignItems: 'center', gap: 10 }}>
      <nav style={{ flex: 1, display: 'flex', alignItems: 'center', height: 62, padding: 5, borderRadius: 999, background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', boxShadow: 'var(--shadow-glass-panel)', backdropFilter: 'blur(22px) saturate(190%)', WebkitBackdropFilter: 'blur(22px) saturate(190%)' }}>
        {items.map(([id, ic, label]) => {
          const on = tab === id;
          return (
            <button key={id} type="button" onClick={() => onTab(id)} style={{ flex: 1, height: 52, borderRadius: 999, border: 0, background: on ? 'rgba(10,10,10,.07)' : 'transparent', color: on ? 'var(--neutral-950)' : 'var(--neutral-500)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3, font: (on ? '600' : '500') + ' 10px/1 var(--font-ui)', cursor: 'pointer', transition: 'background var(--dur-base) var(--ease-out), color var(--dur-base) var(--ease-out)' }}>
              <Icon name={ic} size={21} strokeWidth={on ? 2.1 : 1.75} />{label}
            </button>
          );
        })}
      </nav>
      <button type="button" aria-label="Nova venda" onClick={onNewSale} style={{ width: 62, height: 62, flex: 'none', borderRadius: 999, border: '1px solid var(--neutral-800)', background: 'var(--gradient-sheen-dark), var(--neutral-950)', color: 'var(--neutral-0)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-glass-dark), 0 10px 24px -8px rgba(0,0,0,.45)', cursor: 'pointer' }}><Icon name="plus" size={24} strokeWidth={2.25} /></button>
    </div>
  );
}
function OrderSheet({ order, onClose, toast }) {
  const { Badge, Button, IconButton } = window.ALLE_DS;
  if (!order) return null;
  return (
    <div onClick={onClose} style={{ position: 'absolute', inset: 0, zIndex: 40, background: 'var(--surface-overlay)', display: 'flex', alignItems: 'flex-end' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', background: 'rgba(250,250,250,.8)', backdropFilter: 'blur(24px) saturate(180%)', WebkitBackdropFilter: 'blur(24px) saturate(180%)', borderTop: '1px solid var(--glass-border)', borderRadius: '28px 28px 0 0', padding: '10px 20px 36px', display: 'flex', flexDirection: 'column', gap: 16, boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ width: 40, height: 5, borderRadius: 99, background: 'var(--neutral-200)', alignSelf: 'center' }} />
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <div style={{ flex: 1 }}><div style={{ font: '400 12px var(--font-mono)', color: 'var(--text-secondary)' }}>#{order.id}</div><div style={{ font: '600 20px/1.2 var(--font-display)', marginTop: 2 }}>{order.cliente}</div></div>
          <IconButton icon="x" variant="ghost" size="sm" label="Fechar" onClick={onClose} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[['Status', <Badge tone={ALLE_TONE[order.status]}>{order.status}</Badge>], ['Canal', order.canal], ['Pagamento', order.pagamento], ['Data', order.data]].map(([k, v]) => (
            <div key={k} style={{ padding: 12, borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,.72)', boxShadow: 'var(--shadow-glass)' }}><div style={{ font: 'var(--type-caption)', color: 'var(--text-secondary)', marginBottom: 6 }}>{k}</div><div style={{ font: '600 14px var(--font-ui)' }}>{v}</div></div>
          ))}
        </div>
        <div style={{ font: 'var(--type-body-sm)', color: 'var(--text-secondary)' }}>{order.itens}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}><span style={{ font: 'var(--type-label)', color: 'var(--text-secondary)' }}>Total</span><span style={{ font: '500 28px/1 var(--font-display)', letterSpacing: '-0.02em' }}>{brl(order.total)}</span></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="glass" fullWidth iconLeft="message-circle">WhatsApp</Button>
          <Button fullWidth iconLeft="truck" onClick={() => { onClose(); toast({ title: 'Pedido em separação', message: '#' + order.id }); }}>Separar</Button>
        </div>
      </div>
    </div>
  );
}
function MobileApp() {
  const { Toast } = window.ALLE_DS;
  const [tab, setTab] = React.useState(() => localStorage.getItem('alle-mobile-tab') || 'inicio');
  const [order, setOrder] = React.useState(null);
  const [t, setT] = React.useState(null);
  const scroller = React.useRef(null);
  React.useEffect(() => { localStorage.setItem('alle-mobile-tab', tab); if (scroller.current) scroller.current.scrollTop = 0; }, [tab]);
  const toast = (x) => { setT(x); setTimeout(() => setT(null), 2800); };
  const newSale = () => toast({ title: 'Nova venda', message: 'Abra o leitor de código para começar.', tone: 'info' });
  const screens = { inicio: <MobileHome go={setTab} onNewSale={newSale} />, pedidos: <MobileOrders onOpen={setOrder} />, estoque: <MobileStock toast={toast} />, equipe: <MobileTeam /> };
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--surface-app)', position: 'relative', fontFamily: 'var(--font-ui)' }}>
      <div ref={scroller} data-screen-label={tab} style={{ flex: 1, overflowY: 'auto', padding: '60px 16px 120px', scrollbarWidth: 'none' }}>{screens[tab]}</div>
      <MobileTabBar tab={tab} onTab={setTab} onNewSale={newSale} />
      <OrderSheet order={order} onClose={() => setOrder(null)} toast={toast} />
      {t && <div style={{ position: 'absolute', top: 56, left: 12, right: 12, zIndex: 45, display: 'flex', justifyContent: 'center' }}><Toast {...t} style={{ width: '100%' }} onClose={() => setT(null)} /></div>}
    </div>
  );
}
window.MobileApp = MobileApp;
