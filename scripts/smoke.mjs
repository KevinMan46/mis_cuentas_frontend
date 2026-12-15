import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
const base = 'http://127.0.0.1:' + (process.env.PORT || 8080);
assert.equal((await fetch(base + '/health')).status, 204);
assert.equal((await fetch(base + '/api/missing')).status, 404);
const home = await fetch(base + '/login');
const policy = home.headers.get('content-security-policy');
assert(policy.includes("frame-ancestors 'none'") && !policy.includes('unsafe-'));
assert.equal(home.headers.get('cache-control'), 'no-store');
const html = await home.text();
const nonce = html.match(/ngcspnonce="([^"]+)"/i)[1];
assert(nonce !== 'CSP_NONCE' && policy.includes(nonce));
assert(!(await (await fetch(base + '/login')).text()).includes(nonce));
const script = html.match(/src="(main-[^"]+)"/)[1];
assert((await fetch(base + '/' + script)).headers.get('cache-control').includes('immutable'));
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.text().includes('Content Security Policy')) errors.push(m.text());
  });
  await page.goto(base + '/login');
  await page.locator('main form').waitFor({ timeout: 8000 });
  assert.deepEqual(errors, []);
  console.log('OK nginx, nonce, assets, SPA, API, CSP, Chromium');
} finally {
  await browser.close();
}
