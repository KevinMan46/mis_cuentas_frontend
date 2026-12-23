import { test, expect } from '@playwright/test';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

test('only a production build on main can publish the fixed proxy', async () => {
  const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
  expect(config.git.deploymentEnabled).toEqual({ '**': false, main: true });
  expect(config.rewrites.map((r: { destination: string }) => r.destination)).toEqual([
    'https://mis-cuentas-api-iota.vercel.app/api/v1/:path',
    '/index.html',
    '/404.json',
  ]);
  expect(config.rewrites[0].respectOriginCacheControl).toBe(false);
  const contract = JSON.parse(readFileSync('contracts/ledger.json', 'utf8'));
  const proxy = new RegExp('^' + config.rewrites[0].source.replace(':path', '') + '$');
  for (const template of Object.keys(contract.paths).filter((p) => p.startsWith('/api/'))) {
    const path = template.replace(/\{\w+\}/g, '18446744073709551615');
    const suffix = proxy.exec(path)?.[1];
    expect(config.rewrites[0].destination.replace(':path', suffix)).toBe(
      'https://mis-cuentas-api-iota.vercel.app' + path,
    );
  }
  for (const path of [
    '/api/v1/../test',
    '/api/v1/%2f',
    '/api/v1//example.org',
    '/api/v1/https://example.org',
  ])
    expect(proxy.test(path)).toBe(false);
  for (const [environment, branch, allowed] of [
    ['production', 'main', true],
    ['preview', 'main', false],
    ['production', 'feature/one', false],
    ['', '', false],
  ] as const) {
    const result = spawnSync(process.execPath, ['deploy/verify.mjs'], {
      env: { ...process.env, VERCEL: '1', VERCEL_ENV: environment, VERCEL_GIT_COMMIT_REF: branch },
    });
    expect(result.status).toBe(allowed ? 0 : 1);
  }
});

test('static CSP, hashed files, API isolation and missing resources', async ({ request }) => {
  const index = await request.get('/index.html');
  const headers = index.headers();
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['permissions-policy']).toContain('camera=()');
  expect(headers['referrer-policy']).toBe('no-referrer');
  expect(headers['strict-transport-security']).toContain('max-age=31536000');
  expect(headers['cache-control']).toBe('no-store');
  const csp = headers['content-security-policy'];
  expect(csp).not.toMatch(/unsafe-|nonce/i);
  for (const value of [
    "script-src 'self';",
    "style-src 'self';",
    "connect-src 'self';",
    "require-trusted-types-for 'script'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "worker-src 'none'",
  ])
    expect(csp).toContain(value);
  const html = await index.text();
  expect(html).not.toMatch(/nonce|<style/i);
  for (const [, file] of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)) {
    const response = await request.get('/' + file);
    expect(response.status()).toBe(200);
    expect(response.headers()['cache-control']).toContain('immutable');
  }
  const config = await request.get('/config.json');
  expect(config.headers()['cache-control']).toBe('no-store');
  expect((await config.json()).apis).toEqual([
    { base: '/api/v1', credentials: true, timeout: 12000 },
  ]);
  for (const path of [
    '/api',
    '/api/v2/clients',
    '/api/v10/auth/me',
    '/api/v1/api/v1/clients',
    '/api/v1/https://example.org',
    '/missing.js',
    '/assets/file',
    '/media/bad.woff2',
    '/main-abcdefgh.js',
    '/main.js.map',
    '/.env',
  ]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    expect(response.headers()['content-type']).toContain('application/json');
  }
  // El servidor local corta la salida antes de contactar al destino externo.
  for (const method of ['GET', 'POST', 'PATCH', 'DELETE']) {
    const response = await request.fetch('/api/v1/clients/1?limit=50', { method });
    expect(response.status()).toBe(503);
    expect(response.headers()['cache-control']).toContain('no-store');
    expect(response.headers()['vercel-cdn-cache-control']).toBe('no-store');
    expect(response.headers()['x-vercel-enable-rewrite-caching']).toBe('0');
    expect(await response.json()).toEqual({});
  }
});

test('deep links, reloads and unknown pages under static CSP', async ({ page }) => {
  for (const path of [
    '/',
    '/login',
    '/clientes',
    '/clientes/1',
    '/cuentas',
    '/cuentas/2',
    '/movimientos',
    '/ajustes',
  ]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    expect(response?.headers()['cache-control']).toBe('no-store');
    await expect(page.getByLabel('Usuario')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  }
  for (const path of ['/denied', '/expired', '/error', '/unavailable', '/desconocida']) {
    await page.goto(path);
    await page.reload();
    await expect(page.locator('h1')).toBeVisible();
    await expect(page).toHaveURL(new RegExp(path + '$'));
  }
  await expect(page.locator('h1')).toHaveText('Página no encontrada');
  await expect(page.locator('style,[nonce]')).toHaveCount(0);
});

test('failed login is sanitized, releases the form and never retries a POST', async ({ page }) => {
  let status = 0,
    count = 0;
  await page.route('**/api/v1/auth/login', (route) => {
    count++;
    if (!status) return route.abort('internetdisconnected');
    return route.fulfill({ status, json: { detail: 'SQL trace private' } });
  });
  await page.goto('/login');
  await page.getByLabel('Usuario').fill('tester');
  const submit = page.getByRole('button', { name: 'Iniciar sesión' });
  for (const [i, code] of [0, 400, 401, 403, 404, 409, 422, 429, 500, 502, 503, 504].entries()) {
    status = code;
    await page.locator('#password').fill(randomBytes(16).toString('hex'));
    await submit.click();
    await expect(page.locator('#password')).toHaveValue('');
    await expect(submit).toBeEnabled();
    const alert = page.getByRole('alert');
    await expect(alert).toBeVisible();
    await expect(alert).not.toContainText('SQL');
    if (code === 401) await expect(alert).toContainText('incorrectos');
    if (code === 403) await expect(alert).toContainText('denegado');
    if (code === 429) await expect(alert).toContainText('Demasiadas');
    expect(count).toBe(i + 1);
  }
});
