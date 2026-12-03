# Passo a passo: sair do demonstração e cadastrar a equipe real

## 1. Situação na entrega (03/12/2026)

- Os dados de demonstração e de teste **já foram apagados**: o sistema está zerado (0 pedidos, produtos, clientes e estoque).
- Foram mantidos: dados da loja, configurações (pedido mínimo de 10 peças, grade fechada com 5%), 5 grades de tamanho e 6 categorias.
- A numeração de pedidos recomeça em **#1001**.
- Para zerar de novo no futuro (irreversível): `npm run loja:zerar` (pede para digitar ZERAR).

## 2. Conta de admin da dona

- Já criada: **agatajeans@gmail.com**. Entre em https://agatahub-jeans.vercel.app/login.
- No primeiro acesso, troque a senha em **Meu perfil** (menu do avatar) por uma senha forte.
- Se precisar de outro admin, crie em **Configurações → Usuários → Novo usuário** com o perfil _Admin_.

## 3. Cadastrar a equipe pelo próprio sistema

Entre como admin e vá em **Configurações → Usuários → Novo usuário**. Para cada pessoa:

| Perfil                  | O que acessa                                                         | Observações                                                                                   |
| ----------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| **Gerente**             | Tudo, menos usuários, integrações sensíveis e margem                 | Aprova descontos acima do limite e ajustes de inventário                                      |
| **Vendedora**           | Só o painel `/vendedora`: os pedidos, clientes, meta e comissão dela | Informe a **comissão (%)** e o **WhatsApp**, que vai no link rastreado e no contato do pedido |
| **Caixa**               | PDV, abertura e fechamento de caixa, consulta de estoque             | Pode receber o limite de desconto em Configurações → Vendas                                   |
| **Estoque e expedição** | Entradas, saídas, inventário, separação e envio                      | Não vê pedidos em rascunho                                                                    |

- Use uma **senha temporária** de pelo menos 8 caracteres e passe para a pessoa; ela troca em **Meu perfil**.
- Para desligar alguém, use o botão **Ativo** (o histórico de vendas e comissões fica preservado).

## 4. Ajustes depois do cadastro

1. **Metas:** em Metas, informe a meta do mês e use **Salvar e dividir igualmente**. Depois ajuste cada vendedora, se precisar.
2. **Comissões:** na mesma tela, ajuste a % e o bônus de cada vendedora.
3. **Feriados e dias de funcionamento:** em Metas (entram no cálculo da meta do dia e da projeção).
4. **Configurações → Vendas:** pedido mínimo (peças/valor), desconto da grade fechada e limites de desconto.
5. **Configurações → Pagamentos e frete:** chave Pix e instruções que aparecem no link do pedido.
6. **Configurações → Loja:** razão social, CNPJ e WhatsApp (aparecem no romaneio e no comprovante).

## 5. Cadastrar o catálogo e o estoque inicial

1. **Produtos → Novo produto:** REF, nome, grade, lavagens e preço. As variações saem com SKU e código de barras.
2. **Produtos → Etiquetas:** escolha **Pelo estoque** depois da entrada, ou informe as quantidades.
3. **Estoque → Entrada / saída → Compra (NF)** ou **Retorno de facção:** bipe as peças ou lance pela grade.
