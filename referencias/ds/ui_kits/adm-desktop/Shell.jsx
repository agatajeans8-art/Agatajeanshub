const BPContext = React.createContext('xl');
function useBreakpoint() {
  const get = () => (window.innerWidth >= 1380 ? 'xl' : window.innerWidth >= 1080 ? 'lg' : 'md');
  const [bp, setBp] = React.useState(get);
  React.useEffect(() => { const f = () => setBp(get()); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  return bp;
}
function Grid({ children, style }) {
  return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', gap: 'var(--layout-gap)', alignItems: 'stretch', ...style }}>{children}</div>;
}
function Col({ xl = 12, lg, md = 12, children, style }) {
  const bp = React.useContext(BPContext);
  const n = bp === 'xl' ? xl : bp === 'lg' ? (lg || xl) : md;
  return <div style={{ gridColumn: 'span ' + n, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 'var(--layout-gap)', ...style }}>{children}</div>;
}
const ADM_NAV = [
  { id: 'dashboard', icon: 'layout-dashboard', label: 'Dashboard', title: 'Dashboard', sub: '“Visão geral do negócio em tempo real.”' },
  { id: 'vendas', icon: 'shopping-bag', label: 'Vendas', badge: 9, title: 'Vendas & Comercial', sub: '“Acompanhe pedidos, pipeline e metas da equipe.”' },
  { id: 'estoque', icon: 'package', label: 'Estoque', badge: 3, title: 'Estoque', sub: '“Produtos, níveis mínimos e movimentações.”' },
  { id: 'financeiro', icon: 'wallet', label: 'Financeiro', title: 'Financeiro', sub: '“Caixa, contas a pagar e a receber.”' },
  { id: 'rh', icon: 'users', label: 'RH', title: 'Recursos humanos', sub: '“Equipe, solicitações e folha.”' },
  { id: 'marketing', icon: 'megaphone', label: 'Marketing', title: 'Marketing', sub: '“Campanhas, leads e retorno do investimento.”' },
];
function Sidebar({ route, onNav, collapsed, onToggle }) {
  const { NavItem, ProgressBar, Button, Avatar, Icon, IconButton } = window.ALLE_DS;
  const overline = (t) => !collapsed && <div style={{ font: 'var(--type-overline)', letterSpacing: 'var(--tracking-caps)', color: 'var(--text-tertiary)', padding: '0 12px', marginTop: 8 }}>{t}</div>;
  return (
    <aside style={{ width: collapsed ? 'var(--layout-sidebar-collapsed)' : 'var(--layout-sidebar)', flex: 'none', height: '100vh', position: 'sticky', top: 0, display: 'flex', flexDirection: 'column', gap: 8, padding: collapsed ? '16px 14px' : 16, background: 'var(--surface-app)', borderRight: '1px solid var(--border-subtle)', transition: 'width var(--dur-slow) var(--ease-out)', overflowY: 'auto', overflowX: 'hidden', alignItems: collapsed ? 'center' : 'stretch' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 40, marginBottom: 4 }}>
        <img src="../../assets/logo/alle-logo-black.png" alt="ALLE Fitness" style={{ width: 40, height: 40, borderRadius: 10, objectFit: 'cover', flex: 'none' }} />
        {!collapsed && <span style={{ font: '600 16px/1 var(--font-display)', flex: 1 }}>ADM</span>}
        {!collapsed && <IconButton icon="panel-left-close" variant="ghost" size="sm" label="Recolher menu" onClick={onToggle} />}
      </div>
      {collapsed && <IconButton icon="panel-left-open" variant="ghost" size="sm" label="Expandir menu" onClick={onToggle} />}
      {!collapsed && (
        <button type="button" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-xs)', cursor: 'pointer', textAlign: 'left', marginBottom: 4 }}>
          <Avatar name={ALLE_DATA.user.name} size={32} />
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: 'block', font: '600 13px/1.2 var(--font-ui)' }}>{ALLE_DATA.company.name}</span>
            <span style={{ display: 'block', font: 'var(--type-caption)', color: 'var(--text-secondary)' }}>{ALLE_DATA.company.unit}</span>
          </span>
          <Icon name="chevrons-up-down" size={16} color="var(--text-secondary)" />
        </button>
      )}
      {overline('MENU PRINCIPAL')}
      {ADM_NAV.map((n) => <NavItem key={n.id} icon={n.icon} label={n.label} badge={n.badge} active={route === n.id} collapsed={collapsed} onClick={() => onNav(n.id)} />)}
      {overline('PREFERÊNCIAS')}
      <NavItem icon="chart-pie" label="Relatórios" collapsed={collapsed} />
      <NavItem icon="settings" label="Configurações" collapsed={collapsed} />
      <NavItem icon="circle-help" label="Central de ajuda" collapsed={collapsed} />
      <div style={{ flex: 1 }} />
      {!collapsed && (
        <div style={{ padding: 16, borderRadius: 'var(--radius-xl)', background: 'var(--gradient-sheen-dark), var(--neutral-950)', border: '1px solid var(--neutral-900)', color: 'var(--neutral-0)', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <div style={{ font: 'var(--type-caption)', color: 'var(--neutral-400)' }}>Meta de novembro</div>
            <div style={{ font: '500 22px/1.1 var(--font-display)', letterSpacing: '-0.02em', marginTop: 4 }}>R$ 248k <span style={{ fontSize: 13, color: 'var(--neutral-400)' }}>de 320k</span></div>
          </div>
          <div style={{ height: 6, borderRadius: 99, background: 'rgba(255,255,255,.16)' }}><div style={{ width: '78%', height: '100%', borderRadius: 99, background: 'var(--neutral-0)' }} /></div>
          <Button variant="glass-dark" size="sm" iconRight="arrow-up-right" fullWidth onClick={() => onNav('vendas')}>Ver metas</Button>
        </div>
      )}
    </aside>
  );
}
function Topbar({ title, sub, onNewSale }) {
  const { SearchInput, IconButton, Avatar, Button, Menu } = window.ALLE_DS;
  const bp = React.useContext(BPContext);
  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 'var(--z-sticky)', height: 'var(--layout-topbar)', display: 'flex', alignItems: 'center', gap: 16, padding: '0 var(--layout-page-pad)', background: 'rgba(246,246,246,.88)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border-subtle)' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1 style={{ margin: 0, font: '600 18px/1.2 var(--font-display)' }}>{title}</h1>
        <div style={{ font: 'var(--type-caption)', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sub}</div>
      </div>
      {bp !== 'md' && <SearchInput placeholder="Buscar pedidos, produtos, pessoas…" style={{ width: 340 }} />}
      {bp === 'md' && <IconButton icon="search" label="Buscar" />}
      <IconButton icon="bell" label="Notificações" dot />
      <IconButton icon="settings" label="Configurações" />
      <Button iconLeft="plus" onClick={onNewSale}>Nova venda</Button>
      <Menu width={230} trigger={<Avatar name={ALLE_DATA.user.name} size={40} status="online" />} items={[{ header: ALLE_DATA.user.name + ' · ' + ALLE_DATA.user.role }, { icon: 'user', label: 'Meu perfil' }, { icon: 'building-2', label: 'Trocar unidade', shortcut: '⌘U' }, { icon: 'settings', label: 'Preferências' }, { divider: true }, { icon: 'log-out', label: 'Sair', danger: true }]} />
    </header>
  );
}
function SectionTitle({ children, right }) {
  return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}><h2 style={{ margin: 0, font: '600 15px/1.2 var(--font-ui)' }}>{children}</h2>{right}</div>;
}
Object.assign(window, { BPContext, useBreakpoint, Grid, Col, ADM_NAV, Sidebar, Topbar, SectionTitle });
