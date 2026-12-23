import { test, expect, Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { randomBytes } from 'node:crypto';
const real = process.env['MC_DISPOSABLE_PORT'];
const btn = (p: Page, name: string) => p.getByRole('button', { name, exact: true });
async function login(page: Page, ttl = 3600) {
  const token = randomBytes(32).toString('base64url');
  let person: Record<string, string> | undefined, account: Record<string, string> | undefined;
  const rows: Record<string, string>[] = [];
  const times = { created_at: null, updated_at: null };
  let sequence = 10;
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request(),
      path = new URL(req.url()).pathname.slice(8),
      method = req.method();
    if (real && ttl === 3600 && /^\d{4,5}$/.test(real))
      return route.fulfill({
        response: await route.fetch({
          url: 'http://127.0.0.1:' + real + '/api/v1/' + path + new URL(req.url()).search,
        }),
      });
    const send = (json: unknown, status = 200) => route.fulfill({ json, status });
    if (path === 'auth/login')
      return send({ access_token: token, token_type: 'bearer', expires_in: ttl });
    if (req.headers()['authorization'] !== 'Bearer ' + token) return send({}, 401);
    if (path === 'auth/me')
      return send({ subject: 'tester', expires_at: Math.floor(Date.now() / 1000) + ttl });
    if (path === 'auth/logout') return route.fulfill({ status: 204 });
    const body = req.postDataJSON() ?? {};
    const sum = rows.reduce((n, r) => n + BigInt(r.input_amount.replace('.', '')), 0n);
    const abs = sum < 0n ? -sum : sum,
      balance = (sum < 0n ? '-' : '') + abs / 100n + '.' + String(abs % 100n).padStart(2, '0');
    const list = (items: unknown[]) => send({ items, next_before_id: null });
    if (path === 'clients') {
      if (method === 'POST') return send((person = { ...body, ...times, id: 1 }), 201);
      return list(person ? [person] : []);
    }
    if (path === 'clients/1/balance') return send({ client_id: 1, balance });
    if (path === 'clients/1') {
      if (method === 'DELETE') {
        if (account) return send({ code: 'has_children' }, 409);
        person = undefined;
        return route.fulfill({ status: 204 });
      }
      return send((person = { ...person, ...body }));
    }
    if (path === 'accounts' || path === 'clients/1/accounts') {
      if (method === 'POST')
        return send((account = { ...times, ...body, id: 2, client_id: 1, balance }), 201);
      return list(account ? [{ ...account, balance }] : []);
    }
    if (path === 'accounts/2') {
      if (method === 'DELETE') {
        if (rows.length) return send({}, 409);
        account = undefined;
        return route.fulfill({ status: 204 });
      }
      return send((account = { ...account, ...body, balance }));
    }
    if (path.endsWith('/inputs')) {
      if (method === 'POST') {
        const r = { ...body, ...times, id: sequence++, account_id: 2 };
        rows.unshift(r);
        return send(r, 201);
      }
      return list(rows);
    }
    const index = rows.findIndex((r) => 'inputs/' + r.id === path);
    if (index < 0) return send({}, 404);
    if (method === 'DELETE') {
      rows.splice(index, 1);
      return route.fulfill({ status: 204 });
    }
    return send(Object.assign(rows[index], body));
  });
  await page.goto('/login');
  await page.getByLabel('Usuario').fill('tester');
  await page
    .locator('#password')
    .fill(
      real && ttl === 3600 ? process.env['MC_DISPOSABLE_LOGIN']! : randomBytes(16).toString('hex'),
    );
  await btn(page, 'Iniciar sesión').click();
  await expect(page.getByRole('heading', { name: 'Resumen' })).toBeVisible();
}
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
}
test('CSP, responsive, theme and accessibility', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.text().includes('Content Security Policy')) errors.push(m.text());
  });
  const response = await page.goto('/login');
  expect(response?.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
  await page.getByLabel('Tema').selectOption('dark');
  await expect(page.locator('html')).toHaveClass(/dark/);
  await axe(page);
  await login(page);
  await page.getByLabel('Tema').selectOption('light');
  await axe(page);
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 740 });
    await btn(page, 'Nuevo cliente').click();
    await expect(page.getByLabel('Nombres')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    expect(await page.locator('dialog').evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog')).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});
test('expiry clears private page', async ({ page }) => {
  await login(page, 3);
  await expect(page).toHaveURL(/expired/);
  await expect(page.getByText('Resumen')).toHaveCount(0);
});
test('reload loses the bearer and requires a new login', async ({ page }) => {
  await login(page);
  await page.reload();
  await expect(page.getByLabel('Usuario')).toBeVisible();
  expect(
    await page.evaluate(async () => [
      localStorage.length,
      sessionStorage.length,
      (await indexedDB.databases()).length,
      (await navigator.serviceWorker.getRegistrations()).length,
    ]),
  ).toEqual([0, 0, 0, 0]);
});

for (const width of [390, 768, 1440]) {
  test('navigation, lists, movement editor and deletion at ' + width, async ({ page }) => {
    const violations: string[] = [];
    page.on('console', (m) => {
      if (/content security policy/i.test(m.text())) violations.push(m.type());
    });
    await page.setViewportSize({ width, height: 800 });
    const fits = async () => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
    };
    const click = (name: string) => btn(page, name).click();
    const visit = async (name: string) => {
      if (width < 960) await click('Menú');
      await page.locator('aside').getByRole('link', { name }).click();
      await expect(page.locator('h1')).toHaveText(name);
    };
    await page.goto('/login');
    await expect(page.getByLabel('Usuario')).toBeVisible();
    await fits();
    await login(page);
    await visit('Clientes');
    await click('Nuevo cliente');
    await page.getByLabel('Nombres', { exact: true }).fill('Ana');
    await page.getByLabel('Apellidos').fill('Pérez');
    await click('Guardar');
    const person = page.getByRole('link', { name: 'Ana Pérez' });
    await expect(person).toBeVisible();
    await fits();
    await person.click();
    await click('Nueva cuenta');
    await page.getByRole('dialog').getByLabel('Descripción').fill('Viaje');
    await fits();
    await click('Guardar');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await visit('Cuentas');
    const account = page.getByRole('link', { name: /Viaje/ });
    await expect(account).toBeVisible();
    await fits();
    await visit('Movimientos');
    await click('Registrar movimiento');
    await page.getByRole('dialog').getByLabel('Cliente').selectOption({ index: 1 });
    await page.getByLabel('Importe').fill('0.01');
    await fits();
    expect(await page.locator('dialog').evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
    await click('Cancelar');
    await visit('Cuentas');
    await account.click();
    for (const title of [/Viaje/, /Ana Pérez/]) {
      await expect(page.locator('h1')).toHaveText(title);
      await click('Eliminar');
      await click('Confirmar eliminación');
    }
    await expect(page.locator('h1')).toHaveText('Clientes');
    await expect(person).toHaveCount(0);
    expect(violations).toEqual([]);
  });
}
test('ledger lifecycle', async ({ page }) => {
  await login(page);
  const click = (s: string) => btn(page, s).click();
  const field = (s: string) => page.getByRole('dialog').getByLabel(s);
  const amount = field('Importe');
  const heading = page.locator('h1');
  await click('Nuevo cliente');
  await field('Nombres').fill('Ana');
  await field('Apellidos').fill('Pérez');
  await click('Guardar');
  await page.getByRole('link', { name: 'Ana Pérez' }).click();
  await click('Editar');
  await field('Teléfono').fill('123');
  await click('Guardar');
  await expect(page.getByText('123', { exact: true })).toBeVisible();
  await click('Nueva cuenta');
  await field('Descripción').fill('Viaje');
  await click('Guardar');
  await page.getByRole('link', { name: /Viaje/ }).click();
  await expect(heading).toContainText('Viaje');
  await click('Editar');
  await field('Descripción').fill('Gastos');
  await click('Guardar');
  await expect(heading).toContainText('Gastos');
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 740 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  await page.setViewportSize({ width: 390, height: 740 });
  await click('− Disminuir');
  await axe(page);
  await amount.fill('100');
  await click('Guardar y registrar otro');
  await expect(page.getByRole('dialog')).toContainText('−S/ 100.00');
  await click('+ Aumenta');
  await amount.fill('25,00');
  await click('Guardar movimiento');
  await expect(page.locator('.amount')).toContainText('−S/ 75.00');
  await page.locator('tbody tr').first().getByText('Editar').click();
  await amount.fill('30');
  await click('Guardar movimiento');
  await expect(page.locator('.amount')).toContainText('−S/ 70.00');
  await page.locator('tbody tr').first().getByText('Eliminar').click();
  await expect(page.getByRole('dialog')).toContainText('−S/ 100.00');
  await click('Confirmar eliminación');
  await expect(page.locator('.amount')).toContainText('−S/ 100.00');
  await btn(page, 'Eliminar').first().click();
  await click('Confirmar eliminación');
  await expect(page.getByRole('alert')).toContainText('relacionados');
  await click('Cancelar');
  await page.getByRole('link', { name: /Ana Pérez/ }).click();
  await expect(page.locator('.amount')).toContainText('−S/ 100.00');
  await btn(page, 'Menú').click();
  await page.locator('aside').getByRole('link', { name: 'Inicio' }).click();
  await expect(page.locator('.hero')).toContainText('−S/ 100.00');
  await click('Registrar movimiento');
  await field('Cliente').selectOption({ index: 1 });
  await expect(field('Cuenta')).not.toHaveValue('');
  await click('Cancelar');
  await click('Menú');
  await page.locator('aside').getByRole('link', { name: 'Movimientos' }).click();
  await page.getByRole('combobox', { name: 'Cliente', exact: true }).selectOption({ index: 1 });
  await expect(page.locator('tbody')).toContainText('−S/ 100.00');
  await page.getByLabel('Signo').selectOption('positive');
  await expect(page.locator('tbody')).toContainText('Sin movimientos');
  await page.getByLabel('Signo').selectOption('negative');
  await expect(page.locator('tbody')).toContainText('−S/ 100.00');

  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  await page.locator('summary').click();
  const revoked = page.waitForResponse((r) => r.url().endsWith('/auth/logout'));
  await click('Cerrar sesión');
  expect((await revoked).status()).toBe(204);
  await expect(page).toHaveURL(/login/);
  await page.goto('/clientes');
  await expect(page.getByLabel('Usuario')).toBeVisible();
});
