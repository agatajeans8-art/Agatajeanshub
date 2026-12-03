import { expect, test, type Page } from '@playwright/test';

/**
 * Fluxos ponta a ponta contra um banco com o seed de demonstração.
 * Defina E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD (ex.: admin@demo.agatahub.com.br, ver .demo-credentials.json).
 */
const email = process.env.E2E_ADMIN_EMAIL;
const password = process.env.E2E_ADMIN_PASSWORD;
test.skip(!email || !password, 'Sem credenciais de E2E');
// estes testes CRIAM pedidos, vendas e movimentações: só rodam com liberação explícita
// (nunca contra a produção com dados reais)
const allowWrites = process.env.E2E_ALLOW_WRITES === '1';
test.describe.configure({ mode: 'serial' });

async function login(page: Page) {
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(email!);
  await page.getByLabel('Senha').fill(password!);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/\/painel/, { timeout: 30_000 });
}

test('painel mostra valor vendido e meta', async ({ page }) => {
  await login(page);
  await expect(page.getByText('Valor vendido', { exact: true }).first()).toBeVisible();
  await expect(page.getByText(/Andamento da meta/).first()).toBeVisible();
});

test('entrada de estoque por grade', async ({ page }) => {
  test.skip(!allowWrites, 'Cria dados: defina E2E_ALLOW_WRITES=1 (ambiente de teste)');
  await login(page);
  await page.goto('/estoque/movimentar');
  await page.getByPlaceholder('Buscar REF ou nome').fill('AG');
  await page.locator('ul button').first().click();
  await page
    .getByRole('button', { name: /grade fechada/ })
    .first()
    .click();
  await page.getByRole('button', { name: /Confirmar/ }).click();
  await expect(page.getByText('Estoque atualizado')).toBeVisible();
});

test('venda no PDV com Pix', async ({ page, isMobile }) => {
  test.skip(!allowWrites, 'Cria dados: defina E2E_ALLOW_WRITES=1 (ambiente de teste)');
  test.skip(isMobile, 'PDV é pensado para desktop');
  await login(page);
  await page.goto('/pdv');
  const open = page.getByRole('button', { name: 'Abrir caixa' });
  if (await open.isVisible().catch(() => false)) await open.click();
  await page.getByPlaceholder('Buscar por REF ou nome').fill('AG');
  await page
    .getByRole('button', { name: /^AG\d+ / })
    .first()
    .click();
  await page
    .getByRole('button', { name: /grade fechada/ })
    .first()
    .click();
  await page.getByRole('button', { name: 'Adicionar ao carrinho' }).click();
  await page.keyboard.press('F8');
  await page.getByRole('button', { name: /^Pix$/ }).click();
  await page.getByRole('button', { name: 'Finalizar venda' }).click();
  await expect(page.getByText('Venda concluída')).toBeVisible();
});

test('pedido do WhatsApp até o envio', async ({ page, isMobile }) => {
  test.skip(!allowWrites, 'Cria dados: defina E2E_ALLOW_WRITES=1 (ambiente de teste)');
  test.skip(isMobile, 'Fluxo completo validado no desktop');
  await login(page);
  await page.goto('/pedidos/novo');
  await page.getByPlaceholder('Nome, loja, WhatsApp ou CNPJ').fill('a');
  await page.locator('ul li button').first().click();
  await page.getByPlaceholder('Buscar REF ou nome').fill('AG');
  await page
    .getByRole('button', { name: /^AG\d+ .*disp\./ })
    .first()
    .click();
  await page
    .getByRole('button', { name: /grade fechada/ })
    .first()
    .click();
  await page
    .getByRole('button', { name: /grade fechada/ })
    .first()
    .click();
  await page.getByRole('button', { name: 'Enviar para pagamento' }).click();
  await expect(page.getByText(/enviado para pagamento/)).toBeVisible();
  await page.getByRole('link', { name: 'Ver pedido' }).click();
  await page.getByRole('button', { name: 'Registrar pagamento' }).click();
  await page.getByRole('button', { name: /Confirmar pagamento/ }).click();
  await expect(page.getByText(/estoque baixado/)).toBeVisible();
  await page.getByRole('button', { name: 'Iniciar separação' }).click();
  await page.getByRole('button', { name: 'Marcar como conferido' }).click();
  await page.getByRole('button', { name: /Marcar como embalado/ }).click();
  await page.getByLabel('Código de rastreio').fill('BR123456789AG');
  await page.getByRole('button', { name: /Marcar como enviado/ }).click();
  await expect(page.getByText('Enviado').first()).toBeVisible();
});

test('nenhuma tela de gestão tem rolagem horizontal em 390 px', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Checagem de celular');
  test.setTimeout(240_000);
  await login(page);
  const bad: string[] = [];
  for (const path of [
    '/painel',
    '/pedidos',
    '/pedidos/novo',
    '/produtos',
    '/estoque',
    '/estoque/movimentar',
    '/estoque/analise',
    '/clientes',
    '/clientes/rfm',
    '/metas',
    '/marketing',
    '/relatorios',
    '/configuracoes?aba=usuarios',
    '/pdv/caixa',
  ]) {
    await page.goto(path, { waitUntil: 'load' });
    await page.locator('main').first().waitFor();
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    if (sw > 391) bad.push(`${path}=${sw}`);
  }
  expect(bad).toEqual([]);
});

const sellerEmail = process.env.E2E_SELLER_EMAIL;
const sellerPassword = process.env.E2E_SELLER_PASSWORD;

test('vendedora: painel próprio, sem acesso à gestão e sem estouro no celular', async ({
  page,
  isMobile,
}) => {
  test.skip(!sellerEmail || !sellerPassword, 'Sem credenciais de vendedora');
  test.setTimeout(180_000);
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(sellerEmail!);
  await page.getByLabel('Senha').fill(sellerPassword!);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/\/vendedora/, { timeout: 30_000 });
  await expect(page.getByText('Minhas vendas')).toBeVisible();
  await expect(page.getByText('Minha meta do mês')).toBeVisible();
  await page.goto('/painel');
  await expect(page).toHaveURL(/\/vendedora/);
  await page.goto('/configuracoes');
  await expect(page).toHaveURL(/\/vendedora/);
  if (isMobile) {
    for (const path of [
      '/vendedora',
      '/vendedora/pedidos',
      '/vendedora/clientes',
      '/vendedora/estoque',
      '/vendedora/novo',
    ]) {
      await page.goto(path, { waitUntil: 'load' });
      await page.locator('main').first().waitFor();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
    }
  }
});
