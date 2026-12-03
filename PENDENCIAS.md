# Pendências — AgataHub Jeans

Itens que dependem de você (ou ficaram com padrão sensato até você confirmar).

## Bloqueios de conta (só você resolve)
- [ ] **Supabase:** a organização "thlosthub's Org" tem **faturas vencidas** e a Supabase recusou criar o projeto
      (`There are overdue invoices…`). Quite em https://supabase.com/dashboard/org/yjtnmldvppldfwbrctra/billing
      **ou** crie uma organização nova (free) e me passe o nome. Depois rodo `scripts/setup-remote.sh`.
- [ ] **GitHub:** concluir `gh auth login` (o código de dispositivo expira em ~15 min; peça um novo).

## Meta (integração pronta, em modo de teste/simulação até preencher)
Cole em `.env.local` (e na Vercel/Supabase secrets — o script faz isso):
- [ ] `META_PIXEL_ID`
- [ ] `META_CAPI_ACCESS_TOKEN`
- [ ] `META_WABA_ID` (Click-to-WhatsApp)
- [ ] `META_PAGE_ID`
- [ ] `META_TEST_EVENT_CODE` (Events Manager → Testar eventos), usado só em dev/preview
- Sem token, a Edge Function marca os eventos como `skipped` com o motivo “Meta não configurado”.

## Regras de negócio com valor padrão (confirme ou ajuste em Configurações)
- [ ] Nomes reais das vendedoras (o demo usa “Bianca Souza”, “Carla Mendes” e “Duda Lima”; cadastre as reais em Configurações → Usuários).
- [ ] Meta do mês: usando **R$ 100.000** dividida igualmente.
- [ ] Pedido mínimo: **10 peças** (modo “peças OU valor”; valor mínimo R$ 0 — se quiser “10 peças OU R$ 500”, ajuste em Configurações).
- [ ] Grade padrão **36–46**; grade fechada com **5%** de desconto sobre o atacado, configurável por REF.
- [ ] Comissão **3%** sobre pedido pago (mercadoria, sem frete) para todas; bônus de meta 0,5% no demo.
- [ ] Dias de funcionamento seg–sáb; cadastre os feriados em Configurações → Calendário.
- [ ] Limites de desconto: vendedora/caixa 5%, gerente 30%, admin 100%.
- [ ] Ranking da vendedora oculta valores das colegas (configurável).

## Fora do escopo agora (interface pronta)
- [ ] **Nota fiscal (NFC-e/NF-e):** interface `FiscalProvider` em `src/lib/fiscal.ts` com implementação “não fiscal”.
      Integrar um emissor (ex.: Focus NFe, eNotas, PlugNotas) exige certificado A1, CSC e regime tributário.
- [ ] **Marketing API (investimento automático):** hoje o investimento por campanha é informado manualmente.
- [ ] Gateway de pagamento (link/Pix automático): hoje o link/comprovante é anexado manualmente.

## Meta — passos no painel do Meta
- [ ] Webhook do WhatsApp: URL `https://<seu-domínio>/api/whatsapp/webhook`, token = `META_WEBHOOK_VERIFY_TOKEN` (já gerado no `.env.local`), campo `messages`; preencher `META_APP_SECRET` para validar a assinatura.
- [ ] Permissões `whatsapp_business_management` e `whatsapp_business_manage_events` (acesso avançado) para enviar eventos do Click-to-WhatsApp ao dataset do WABA.
- [ ] Graph API configurada em `META_GRAPH_API_VERSION=v27.0` (versão atual na documentação consultada em 02/12/2026).

## Técnicas
- [ ] macOS 13 não roda o Chromium do Playwright: os E2E usam o Google Chrome instalado (`CHROME_PATH`).
- [ ] Após o projeto Supabase existir: `npm run db:types` para trocar os tipos gerados via PGlite pelos oficiais.
- [ ] Gerar senhas definitivas dos usuários de demonstração (o seed imprime as senhas temporárias).
