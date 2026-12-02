const ALLE_MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const ALLE_DATA = {
  user: { name: 'Marina Alves', role: 'Diretora comercial' },
  company: { name: 'ALLE Fitness', unit: 'Matriz · São Paulo' },
  salesByChannel: [[42, 28], [38, 30], [51, 26], [46, 34], [58, 31], [49, 38], [62, 35], [55, 41], [68, 44], [71, 47], [86, 58], [0, 0]].map(([loja, online], i) => ({ label: ALLE_MONTHS[i], loja, online })),
  revenueByCategory: [
    { label: 'Vestuário', value: 58, color: 'var(--chart-1)' },
    { label: 'Suplementos', value: 24, color: 'var(--chart-2)' },
    { label: 'Acessórios', value: 12, color: 'var(--chart-3)' },
    { label: 'Atacado B2B', value: 6, color: 'var(--chart-4)' },
  ],
  orders: [
    { id: 'PED-48213', cliente: 'Camila Rocha', itens: 'Legging Compressão Preta, Top Alça Dupla', canal: 'E-commerce', vendedor: '—', data: '28/11 14:32', total: 389.7, pagamento: 'Pix', status: 'Pago' },
    { id: 'PED-48212', cliente: 'Academia Pulse', itens: '40× Camiseta Dry-Fit ALLE', canal: 'Atacado', vendedor: 'Bruno Lima', data: '28/11 13:05', total: 3196, pagamento: 'Boleto', status: 'Pendente' },
    { id: 'PED-48211', cliente: 'Rafael Dias', itens: 'Whey Protein 900g Baunilha', canal: 'Loja física', vendedor: 'Júlia Melo', data: '28/11 12:47', total: 169.9, pagamento: 'Cartão', status: 'Pago' },
    { id: 'PED-48210', cliente: 'Larissa Moura', itens: 'Shorts Runner 2 em 1, Garrafa Térmica 1L', canal: 'E-commerce', vendedor: '—', data: '28/11 11:20', total: 224.8, pagamento: 'Cartão', status: 'Em separação' },
    { id: 'PED-48209', cliente: 'Pedro Henrique', itens: 'Jaqueta Corta-Vento', canal: 'E-commerce', vendedor: '—', data: '28/11 10:02', total: 279.9, pagamento: 'Pix', status: 'Enviado' },
    { id: 'PED-48208', cliente: 'Ana Beatriz', itens: '2× Creatina Monohidratada 300g', canal: 'Loja física', vendedor: 'Beatriz Nunes', data: '27/11 19:41', total: 199.8, pagamento: 'Pix', status: 'Cancelado' },
    { id: 'PED-48207', cliente: 'CrossBox Vila Nova', itens: '25× Legging Compressão Preta', canal: 'Atacado', vendedor: 'Camila Rocha', data: '27/11 17:15', total: 3247.5, pagamento: 'Boleto', status: 'Pago' },
    { id: 'PED-48206', cliente: 'Thiago Ramos', itens: 'Top Alça Dupla Lime', canal: 'E-commerce', vendedor: '—', data: '27/11 16:58', total: 119.9, pagamento: 'Cartão', status: 'Entregue' },
  ],
  products: [
    { sku: 'ALF-LEG-0231', nome: 'Legging Compressão Preta', cat: 'Vestuário', estoque: 12, min: 40, preco: 189.9, vendidos: 342 },
    { sku: 'ALF-TOP-0118', nome: 'Top Alça Dupla Lime', cat: 'Vestuário', estoque: 86, min: 30, preco: 119.9, vendidos: 215 },
    { sku: 'ALF-SHR-0420', nome: 'Shorts Runner 2 em 1', cat: 'Vestuário', estoque: 54, min: 25, preco: 129.9, vendidos: 132 },
    { sku: 'ALF-CAM-0077', nome: 'Camiseta Dry-Fit ALLE', cat: 'Vestuário', estoque: 210, min: 60, preco: 79.9, vendidos: 488 },
    { sku: 'ALF-WHY-0900', nome: 'Whey Protein 900g Baunilha', cat: 'Suplementos', estoque: 8, min: 20, preco: 169.9, vendidos: 96 },
    { sku: 'ALF-CRT-0300', nome: 'Creatina Monohidratada 300g', cat: 'Suplementos', estoque: 0, min: 20, preco: 99.9, vendidos: 121 },
    { sku: 'ALF-GRF-1000', nome: 'Garrafa Térmica 1L', cat: 'Acessórios', estoque: 64, min: 20, preco: 94.9, vendidos: 77 },
    { sku: 'ALF-JQT-0310', nome: 'Jaqueta Corta-Vento', cat: 'Vestuário', estoque: 19, min: 15, preco: 279.9, vendidos: 41 },
  ],
  movements: [
    { tipo: 'Entrada', produto: 'Camiseta Dry-Fit ALLE', qtd: 120, quando: 'Hoje, 09:12', ref: 'NF 8812 · TexFit' },
    { tipo: 'Saída', produto: 'Legging Compressão Preta', qtd: -25, quando: 'Ontem, 17:15', ref: 'PED-48207' },
    { tipo: 'Ajuste', produto: 'Garrafa Térmica 1L', qtd: -2, quando: 'Ontem, 11:40', ref: 'Avaria' },
    { tipo: 'Transferência', produto: 'Top Alça Dupla Lime', qtd: 30, quando: '26/11, 15:03', ref: 'Matriz → Moema' },
  ],
  cashflow: { labels: ['Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov'], entradas: [182, 196, 188, 214, 231, 268], saidas: [151, 160, 172, 169, 184, 196] },
  expenses: [
    { label: 'Pessoal', value: 46, color: 'var(--chart-1)' },
    { label: 'Fornecedores', value: 28, color: 'var(--chart-2)' },
    { label: 'Ocupação', value: 12, color: 'var(--chart-3)' },
    { label: 'Marketing', value: 9, color: 'var(--chart-4)' },
    { label: 'Outros', value: 5, color: 'var(--chart-5)' },
  ],
  bills: [
    { id: 1, desc: 'Fornecedor TexFit — NF 8812', cat: 'Fornecedores', venc: '28/11/2026', valor: -18420, status: 'Vence hoje' },
    { id: 2, desc: 'Meta Ads — novembro', cat: 'Marketing', venc: '25/11/2026', valor: -6240, status: 'Atrasado' },
    { id: 3, desc: 'Repasse marketplace', cat: 'E-commerce', venc: '27/11/2026', valor: 24810, status: 'Recebido' },
    { id: 4, desc: 'Academia Pulse — boleto PED-48212', cat: 'Atacado', venc: '02/12/2026', valor: 3196, status: 'A receber' },
    { id: 5, desc: 'Aluguel loja Moema', cat: 'Ocupação', venc: '05/12/2026', valor: -12800, status: 'Agendado' },
    { id: 6, desc: 'Folha de pagamento — novembro', cat: 'Pessoal', venc: '05/12/2026', valor: -142300, status: 'Agendado' },
  ],
  people: [
    { id: 1, nome: 'Camila Rocha', cargo: 'Executiva de vendas', setor: 'Comercial', unidade: 'Matriz', admissao: '03/2022', status: 'Ativo' },
    { id: 2, nome: 'Bruno Lima', cargo: 'Consultor B2B', setor: 'Comercial', unidade: 'Matriz', admissao: '08/2023', status: 'Ativo' },
    { id: 3, nome: 'Júlia Melo', cargo: 'Vendedora', setor: 'Lojas', unidade: 'Moema', admissao: '01/2024', status: 'Férias' },
    { id: 4, nome: 'Rafael Dias', cargo: 'Analista de estoque', setor: 'Logística', unidade: 'CD Barueri', admissao: '11/2021', status: 'Ativo' },
    { id: 5, nome: 'Ana Souza', cargo: 'Analista financeira', setor: 'Financeiro', unidade: 'Matriz', admissao: '05/2023', status: 'Ativo' },
    { id: 6, nome: 'Lucas Ferreira', cargo: 'Social media', setor: 'Marketing', unidade: 'Matriz', admissao: '02/2025', status: 'Afastado' },
    { id: 7, nome: 'Beatriz Nunes', cargo: 'Gerente de loja', setor: 'Lojas', unidade: 'Pinheiros', admissao: '06/2020', status: 'Ativo' },
  ],
  requests: [
    { id: 1, nome: 'Júlia Melo', tipo: 'Férias', detalhe: '02/12 → 16/12 · 15 dias', icon: 'plane' },
    { id: 2, nome: 'Rafael Dias', tipo: 'Reembolso', detalhe: 'Combustível · R$ 184,60', icon: 'receipt' },
    { id: 3, nome: 'Beatriz Nunes', tipo: 'Banco de horas', detalhe: '+6h · novembro', icon: 'clock' },
  ],
  headcount: [['Lojas', 32], ['Comercial', 24], ['Logística', 12], ['Marketing', 7], ['Financeiro', 6], ['Administrativo', 5]],
  campaigns: [
    { id: 1, nome: 'Black Friday ALLE', canal: 'Meta Ads', status: 'Ativa', orcamento: 8000, gasto: 6240, leads: 1180, roas: 5.1 },
    { id: 2, nome: 'Lançamento Linha Lime', canal: 'Instagram', status: 'Ativa', orcamento: 4500, gasto: 2980, leads: 640, roas: 3.8 },
    { id: 3, nome: 'Google Shopping', canal: 'Google Ads', status: 'Ativa', orcamento: 3000, gasto: 2210, leads: 310, roas: 4.4 },
    { id: 4, nome: 'Parceria Academias', canal: 'B2B', status: 'Pausada', orcamento: 2300, gasto: 1420, leads: 210, roas: 2.6 },
    { id: 5, nome: 'E-mail Recompra', canal: 'E-mail', status: 'Agendada', orcamento: 600, gasto: 0, leads: 0, roas: 0 },
  ],
  leadsWeekly: [['S1', 380, 210], ['S2', 420, 240], ['S3', 510, 260], ['S4', 690, 310]].map(([label, pago, organico]) => ({ label, pago, organico })),
  pipeline: [
    { stage: 'Prospecção', deals: [{ id: 'd1', nome: 'Academia Corpo em Forma', desc: 'Uniformes equipe · 30 kits', valor: 6400, dono: 'Bruno Lima' }, { id: 'd2', nome: 'Studio Pilates Vida', desc: 'Revenda tops e leggings', valor: 2100, dono: 'Camila Rocha' }] },
    { stage: 'Proposta', deals: [{ id: 'd3', nome: 'Rede SmartGym Regional', desc: '6 unidades · contrato anual', valor: 28900, dono: 'Bruno Lima' }, { id: 'd4', nome: 'CrossFit Leste', desc: 'Kit atleta + garrafas', valor: 4750, dono: 'Camila Rocha' }] },
    { stage: 'Negociação', deals: [{ id: 'd5', nome: 'Academia Pulse', desc: 'Reposição trimestral', valor: 12800, dono: 'Bruno Lima' }] },
    { stage: 'Fechado', deals: [{ id: 'd6', nome: 'CrossBox Vila Nova', desc: '25 leggings · PED-48207', valor: 3247.5, dono: 'Camila Rocha' }, { id: 'd7', nome: 'Box 360', desc: 'Camisetas personalizadas', valor: 5120, dono: 'Bruno Lima' }] },
  ],
  team: [
    { nome: 'Camila Rocha', vendido: 86400, meta: 90000, pedidos: 214 },
    { nome: 'Bruno Lima', vendido: 71200, meta: 80000, pedidos: 38 },
    { nome: 'Júlia Melo', vendido: 48900, meta: 60000, pedidos: 302 },
    { nome: 'Beatriz Nunes', vendido: 41300, meta: 60000, pedidos: 266 },
  ],
};
const brl = (v, dec = 2) => (v < 0 ? '- ' : '') + 'R$ ' + Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const ALLE_TONE = { Pago: 'success', Entregue: 'success', Recebido: 'success', Ativo: 'success', Ativa: 'success', 'Em estoque': 'success', Pendente: 'danger', Atrasado: 'danger', Esgotado: 'danger', Afastado: 'danger', 'Em separação': 'warning', 'Vence hoje': 'warning', 'Baixo estoque': 'warning', Férias: 'warning', Pausada: 'warning', Enviado: 'info', 'A receber': 'info', Agendado: 'neutral', Agendada: 'info', Cancelado: 'neutral' };
const stockStatus = (p) => (p.estoque === 0 ? 'Esgotado' : p.estoque < p.min ? 'Baixo estoque' : 'Em estoque');
Object.assign(window, { ALLE_DATA, ALLE_MONTHS, ALLE_TONE, brl, stockStatus });
