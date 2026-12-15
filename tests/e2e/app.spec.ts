import { test, expect, Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
export async function login(page: Page, name = 'Test') {
  await page.goto('/login');
  await page.getByLabel('Usuario').fill(name);
  await page.locator('#password').fill('test-only');
  await page.getByText('Iniciar sesión', { exact: true }).click();
  await expect(page.getByRole('heading', { name })).toBeVisible();
}
test('CSP, responsive, theme, language and accessibility', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.text().includes('Content Security Policy')) errors.push(m.text());
  });
  const r = await page.goto('/login');
  expect(r?.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
  await page.getByLabel('Idioma').selectOption('en', { timeout: 6000 });
  await page.getByLabel('Theme').selectOption('dark');
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.setViewportSize({ width: 360, height: 740 });
  await expect(page.getByText('Sign in')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  expect(errors).toEqual([]);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
});
test('session and logout', async ({ page }) => {
  await login(page);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  await page.getByLabel('Cuenta').click();
  await page.getByText('Cerrar sesión').click();
  await expect(page).toHaveURL(/login/);
  await page.reload();
  await expect(page.getByLabel('Usuario')).toBeVisible();
});
test('expiry clears private page', async ({ page }) => {
  await page.route('**/api/session', async (route) => {
    const r = await route.fetch();
    if (!r.ok()) return route.fulfill({ response: r });
    await route.fulfill({ json: { ...(await r.json()), expires: Date.now() + 1500 } });
  });
  await login(page);
  await expect(page).toHaveURL(/expired/);
  await expect(page.getByText('Test', { exact: true })).toHaveCount(0);
});
