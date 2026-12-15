import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
const run = (...args) =>
  spawnSync(process.execPath, ['scripts/bootstrap.mjs', ...args], { encoding: 'utf8' });
test('rejects traversal, unsafe profiles and overwrites', () => {
  for (const name of ['../outside', 'con', 'a/b']) assert.notEqual(run('--name', name).status, 0);
  const name = 'verify-' + randomUUID();
  const dir = path.resolve('products', name);
  assert(!fs.existsSync(dir));
  assert.notEqual(run('--name', name, '--auth', 'oidc').status, 0);
  const result = run('--name', name, '--features', 'files', '--brand', 'teal');
  assert.equal(result.status, 0, result.stderr);
  try {
    assert.notEqual(run('--name', name).status, 0);
    assert(fs.readFileSync(dir + '/PRODUCT.md', 'utf8').includes(name));
    assert(!fs.existsSync(dir + '/src/app/features/example'));
    assert(!fs.readFileSync(dir + '/scripts/demo.mjs', 'utf8').includes('Alpha'));
    assert.equal(spawnSync(process.execPath, ['--check', dir + '/scripts/demo.mjs']).status, 0);
    assert(!fs.readFileSync(dir + '/src/app/app.routes.ts', 'utf8').includes('features/example'));
    assert.equal(JSON.parse(fs.readFileSync(dir + '/public/config.json')).brand, 'teal');
    assert.match(JSON.parse(fs.readFileSync(dir + '/template-origin.json')).revision, /^sha256:/);
    assert(fs.existsSync(dir + '/.github/workflows/check.yml'));
  } finally {
    if (path.dirname(dir) === path.resolve('products') && fs.realpathSync(dir) === dir)
      fs.rmSync(dir, { recursive: true });
  }
});
