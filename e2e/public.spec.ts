import { expect, test } from '@playwright/test';

test('login em PT-BR com a marca Agata', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible();
  await expect(page.getByAltText('Agata Jeans Wear').filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
});

test('página /design renderiza os componentes sem rolagem horizontal', async ({ page }) => {
  await page.goto('/design');
  await expect(page.getByText('design system')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test('rotas protegidas redirecionam para o login', async ({ page }) => {
  await page.goto('/painel');
  await expect(page).toHaveURL(/\/login/);
});

test('manifest do PWA', async ({ request }) => {
  const r = await request.get('/manifest.webmanifest');
  expect(r.ok()).toBeTruthy();
  const m = await r.json();
  expect(m.short_name).toBe('AgataHub');
  expect(m.theme_color).toBe('#1F2442');
});
