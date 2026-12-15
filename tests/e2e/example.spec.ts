import { test, expect } from '@playwright/test';
async function login(page: Page, name = 'Test') {
  await page.goto('/login');
  await page.getByLabel('Usuario').fill(name);
  await page.locator('#password').fill('test-only');
  await page.getByText('Iniciar sesión', { exact: true }).click();
  await expect(page.getByRole('heading', { name })).toBeVisible();
}
test('example permissions', async ({ page }) => {
  await login(page, 'reader');
  await expect(page.getByText('Registros')).toHaveCount(0);
  await page.goto('/example');
  await expect(page.getByRole('heading', { name: 'Acceso denegado' })).toBeVisible();
});
test('example CRUD and safe text', async ({ page }) => {
  await login(page);
  await page.locator('main').getByText('Registros').click();
  await page.getByLabel('Siguiente').click();
  await expect(page.getByText('Zeta', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /Nuevo registro/ }).click();
  await page.getByText('Guardar', { exact: true }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  const field = page.getByRole('dialog').getByRole('textbox');
  await field.fill('<b>text</b>');
  await page.getByText('Guardar', { exact: true }).click();
  await expect(page.getByText('<b>text</b>', { exact: true })).toBeVisible();
  await page.getByLabel('Editar <b>text</b>').click();
  await field.fill('AAA');
  await page.getByText('Guardar', { exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByLabel('Editar AAA')).toBeVisible();
  const filtered = page.waitForResponse(
    (r) => new URL(r.url()).searchParams.get('filter') === 'AAA',
  );
  await page.getByRole('searchbox').fill('AAA');
  await filtered;
  await expect(page.getByRole('searchbox')).toHaveValue('AAA');
  await expect(page.getByText('Alpha', { exact: true })).toHaveCount(0);
  page.once('dialog', (d) => d.accept());
  await page.getByLabel('Eliminar AAA').click();
  await expect(page.getByText('Sin resultados')).toBeVisible();
});
