# Passo a passo: sair do demonstração e cadastrar a equipe real

## 1. Remover os dados de demonstração

Remove pedidos, clientes, produtos, estoque, metas, eventos do Meta e os usuários `@demo.agatahub.com.br`.
Configurações da loja, grades e categorias são mantidas.

```bash
npm run seed:clear
# pede para digitar REMOVER (irreversível). Em automação: npm run seed:clear -- --sim
```

> Produtos demo que tenham entrado em algum pedido real não são apagados: ficam **inativos**.

## 2. Criar a sua conta de admin (a dona)

Faça uma vez só, porque ainda não existe nenhum admin real para criar os outros:

1. No painel da Supabase, abra **Authentication → Users → Add user → Create new user**.
2. Informe o seu e-mail e uma senha forte e marque **Auto Confirm User**.
3. Abra **User metadata** (ou edite o usuário depois de criado) e cole o JSON abaixo, trocando o nome e o WhatsApp:
   ```json
   {
     "store_id": "<NEXT_PUBLIC_STORE_ID do .env.local>",
     "full_name": "Seu nome",
     "role": "admin",
     "phone": "+5562999999999"
   }
   ```
   O sistema cria o perfil automaticamente ao salvar.
4. Entre em https://agatahub-jeans.vercel.app/login com esse e-mail e senha.

> Se o usuário já existia sem metadados, abra o **SQL Editor** da Supabase e rode:
> `insert into profiles (id, store_id, full_name, email, role) select id, '<STORE_ID>', 'Seu nome', email, 'admin' from auth.users where email = 'seu@email.com';`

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
