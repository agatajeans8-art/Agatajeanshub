function EstoqueScreen({ toast }) {
  const { Card, StatCard, DataTable, Badge, Button, Select, SearchInput, Tag, Dialog, Input, Icon, SegmentedControl } = window.ALLE_DS;
  const [cat, setCat] = React.useState('Todos');
  const [edit, setEdit] = React.useState(null);
  const [qty, setQty] = React.useState('');
  const [kind, setKind] = React.useState('Entrada');
  const [products, setProducts] = React.useState(ALLE_DATA.products);
  const rows = products.filter((p) => cat === 'Todos' || p.cat === cat);
  const low = products.filter((p) => p.estoque < p.min);
  const save = () => {
    const n = parseInt(qty, 10) || 0;
    setProducts((ps) => ps.map((p) => (p.sku === edit.sku ? { ...p, estoque: Math.max(0, p.estoque + (kind === 'Saída' ? -n : n)) } : p)));
    toast({ title: 'Estoque atualizado', message: edit.nome + ' · ' + (kind === 'Saída' ? '-' : '+') + n + ' un' });
    setEdit(null); setQty('');
  };
  const movIcon = { Entrada: ['arrow-down-left', 'var(--green-100)', 'var(--green-700)'], Saída: ['arrow-up-right', 'var(--neutral-100)', 'var(--neutral-950)'], Ajuste: ['wrench', 'var(--amber-50)', 'var(--amber-700)'], Transferência: ['arrow-left-right', 'var(--sky-50)', 'var(--sky-600)'] };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--layout-gap)' }}>
      <Grid>
        <Col xl={3} lg={3} md={6}><StatCard variant="card" icon="boxes" label="Itens em estoque" value="8.942" suffix="un" caption="128 SKUs ativos" /></Col>
        <Col xl={3} lg={3} md={6}><StatCard variant="card" icon="banknote" label="Valor em estoque" prefix="R$" value="612.300" caption="a preço de custo" /></Col>
        <Col xl={3} lg={3} md={6}><StatCard variant="card" icon="triangle-alert" label="Baixo estoque" value={String(low.filter((p) => p.estoque > 0).length)} caption="abaixo do mínimo" /></Col>
        <Col xl={3} lg={3} md={6}><StatCard variant="card" icon="circle-off" label="Esgotados" value={String(products.filter((p) => p.estoque === 0).length)} caption="perdendo vendas agora" /></Col>
      </Grid>
      <Grid>
        <Col xl={8} lg={12}>
          <Card title="Produtos" subtitle="Clique em um produto para ajustar o estoque" action={<><Button variant="secondary" size="sm" iconLeft="upload">Importar</Button><Button size="sm" iconLeft="plus">Novo produto</Button></>} style={{ flex: 1 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>
              <SearchInput size="sm" shortcut={[]} placeholder="Buscar por nome ou SKU" style={{ width: 240 }} />
              <SegmentedControl size="sm" options={['Todos', 'Vestuário', 'Suplementos', 'Acessórios']} value={cat} onChange={setCat} />
              <div style={{ flex: 1 }} />
              <Select variant="pill" align="right" options={['Todas as unidades', 'Matriz', 'Loja Moema', 'Loja Pinheiros', 'CD Barueri']} />
            </div>
            <DataTable rows={rows} rowKey="sku" onRowClick={(r) => { setEdit(r); setKind('Entrada'); }} columns={[
              { key: 'nome', label: 'Produto', render: (r) => <div><div style={{ font: '600 13px/1.3 var(--font-ui)' }}>{r.nome}</div><div style={{ font: '400 11px/1.3 var(--font-mono)', color: 'var(--text-secondary)' }}>{r.sku} · {r.cat}</div></div> },
              { key: 'estoque', label: 'Estoque', sortable: true, render: (r) => {
                const pct = Math.min(100, (r.estoque / (r.min * 2)) * 100);
                const c = r.estoque === 0 ? 'var(--red-500)' : r.estoque < r.min ? 'var(--amber-500)' : 'var(--neutral-950)';
                return <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 130 }}><div style={{ width: 56, height: 6, borderRadius: 99, background: 'var(--neutral-100)' }}><div style={{ width: pct + '%', height: '100%', borderRadius: 99, background: c }} /></div><span style={{ font: '600 13px var(--font-ui)' }}>{r.estoque}</span><span style={{ font: '400 11px var(--font-ui)', color: 'var(--text-tertiary)' }}>/ mín {r.min}</span></div>;
              } },
              { key: 'vendidos', label: '30 dias', align: 'right' },
              { key: 'preco', label: 'Preço', align: 'right', render: (r) => brl(r.preco) },
              { key: 'status', label: 'Status', render: (r) => <Badge tone={ALLE_TONE[stockStatus(r)]}>{stockStatus(r)}</Badge> },
            ]} />
          </Card>
        </Col>
        <Col xl={4} lg={12}>
          <Card title="Repor agora" subtitle="Sugestão pela média de vendas" style={{ flex: 'none' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {low.map((p) => (
                <div key={p.sku} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, borderRadius: 'var(--radius-md)', background: p.estoque === 0 ? 'var(--red-50)' : 'var(--amber-50)' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ font: '600 13px/1.3 var(--font-ui)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.nome}</div>
                    <div style={{ font: '400 12px/1.3 var(--font-ui)', color: 'var(--text-secondary)' }}>{p.estoque} un · sugerido +{Math.max(p.min * 2 - p.estoque, 0)} un</div>
                  </div>
                  <Button variant="dark" size="sm" onClick={() => toast({ title: 'Pedido de compra criado', message: p.nome })}>Comprar</Button>
                </div>
              ))}
            </div>
          </Card>
          <Card title="Movimentações" action={<Button variant="ghost" size="sm" iconRight="arrow-right">Histórico</Button>} style={{ flex: 1 }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {ALLE_DATA.movements.map((m, i) => {
                const [ic, bg, fg] = movIcon[m.tipo];
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderTop: i ? '1px solid var(--border-subtle)' : 0 }}>
                    <span style={{ width: 34, height: 34, borderRadius: 99, flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: bg, color: fg }}><Icon name={ic} size={16} /></span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ font: '600 13px/1.3 var(--font-ui)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.produto}</div>
                      <div style={{ font: '400 12px/1.3 var(--font-ui)', color: 'var(--text-secondary)' }}>{m.tipo} · {m.ref} · {m.quando}</div>
                    </div>
                    <b style={{ font: '600 13px var(--font-ui)', color: m.qtd > 0 ? 'var(--text-positive)' : 'var(--text-primary)' }}>{m.qtd > 0 ? '+' : ''}{m.qtd}</b>
                  </div>
                );
              })}
            </div>
          </Card>
        </Col>
      </Grid>
      <Dialog open={!!edit} onClose={() => setEdit(null)} icon="package" title="Ajustar estoque" description={edit ? edit.nome + ' · ' + edit.sku + ' · atual ' + edit.estoque + ' un' : ''}
        footer={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancelar</Button><Button onClick={save} disabled={!qty}>Salvar ajuste</Button></>}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <SegmentedControl fullWidth options={['Entrada', 'Saída', 'Ajuste']} value={kind} onChange={setKind} />
          <Input label="Quantidade" type="number" suffix="un" placeholder="0" value={qty} onChange={(e) => setQty(e.target.value)} />
          <Select label="Motivo" options={['Compra de fornecedor', 'Venda balcão', 'Avaria', 'Inventário', 'Transferência entre unidades']} />
        </div>
      </Dialog>
    </div>
  );
}
window.EstoqueScreen = EstoqueScreen;
