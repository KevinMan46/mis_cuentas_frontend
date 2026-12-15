import { parseArgs } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { format, resolveConfig } from 'prettier';
const keys = ['name', 'auth', 'features', 'api', 'brand', 'language', 'issuer', 'client', 'title'];
const { values: v } = parseArgs({
  options: Object.fromEntries(keys.map((k) => [k, { type: 'string' }])),
});
const {
  name,
  auth = 'cookie',
  features = '',
  api = '/api',
  brand = 'indigo',
  language = 'es',
  issuer,
  client,
  title = name,
} = v;
assert(
  name && /^[a-z][a-z0-9-]{1,47}$/.test(name) && !/^(aux|con|prn|nul|com\d|lpt\d)$/.test(name),
);
assert(title.trim() && title.length <= 60 && !/[\x00-\x1f<>]/.test(title));
assert(['cookie', 'bearer', 'oidc', 'bff'].includes(auth));
assert(['indigo', 'teal'].includes(brand) && ['es', 'en'].includes(language));
assert(/^\/[\w-]+(\/[\w-]+)*$/.test(api));
const flags = [...new Set(features ? features.split(',') : [])];
assert(flags.every((f) => ['files', 'example'].includes(f)));
assert(!flags.includes('example') || fs.existsSync('contracts/example.json'));
if (auth === 'oidc')
  assert(
    issuer &&
      /^https:\/\/[\w.:-]+(\/[\w-]+)*\/?$/.test(issuer) &&
      new URL(issuer) &&
      client &&
      /^[\w.-]+$/.test(client),
  );
const dir = 'products';
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
assert(fs.realpathSync(dir) === path.resolve(dir) && !fs.lstatSync(dir).isSymbolicLink());
const out = path.join(dir, name);
fs.mkdirSync(out);
const digest = createHash('sha256');
const options = await resolveConfig('src/app/app.routes.ts');
async function save(file, text) {
  const target = path.join(out, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, text, { flag: 'wx' });
}
const roots = ['.github', 'contracts', 'deploy', 'docs', 'public', 'scripts', 'src', 'tests'];
const allowed =
  /^(?:[A-Z_]+\.md|LICENSE|Dockerfile|\.gitignore|\.dockerignore|\.editorconfig|\.nvmrc|\.prettier(?:ignore|rc)|\.postcssrc.json|angular.json|compose.yaml|package(?:-lock)?.json|playwright.config.ts|eslint.config.mjs|tsconfig(?:.app|.spec)?.json)$/;
async function copy(dir = '') {
  for (const node of fs
    .readdirSync(dir || '.', { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
    const file = dir ? dir + '/' + node.name : node.name;
    if (
      (!dir && !roots.includes(file) && !allowed.test(file)) ||
      file === 'PRODUCT.md' ||
      node.name === 'node_modules' ||
      node.name.startsWith('.env') ||
      /\.(pem|key|pfx)$/.test(file)
    )
      continue;
    assert(!node.isSymbolicLink());
    if (node.isDirectory()) {
      await copy(file);
      continue;
    }
    let data = fs.readFileSync(file);
    digest.update(file).update(data);
    if (!flags.includes('example')) {
      if (
        /^(src\/app\/(features\/example\/|generated\/api.ts)|contracts\/example.json|tests\/e2e\/example.spec.ts)/.test(
          file,
        )
      )
        continue;
      if (file === 'src/app/app.routes.ts' || file === 'scripts/demo.mjs')
        data = data.toString().replace(/ *\/\/ example:start[\s\S]*?\/\/ example:end\r?\n/g, '');
    }
    if (file === 'public/config.json') {
      const c = JSON.parse(data);
      Object.assign(c, { name: title, language, brand, features: flags });
      c.apis[0].base = api;
      c.auth =
        auth === 'oidc'
          ? {
              profile: auth,
              issuer,
              clientId: client,
              scope: 'openid profile',
              identity: 'session',
            }
          : auth === 'bearer'
            ? { profile: auth, login: 'login', identity: 'session' }
            : { ...c.auth, profile: auth };
      data = await format(JSON.stringify(c), { ...options, parser: 'json' });
    }
    if (file === 'package.json' || file === 'package-lock.json') {
      const pkg = JSON.parse(data);
      pkg.name = name;
      if (pkg.packages) pkg.packages[''].name = name;
      data = JSON.stringify(pkg, null, 2) + '\n';
    }
    await save(file, data);
  }
}
await copy();
const origin = {
  template: 'angular-template-frontend',
  version: JSON.parse(fs.readFileSync('package.json')).version,
  revision: 'sha256:' + digest.digest('hex'),
};
await save('template-origin.json', JSON.stringify(origin, null, 2) + '\n');
await save(
  'PRODUCT.md',
  '# ' +
    name +
    '\n\nPerfil ' +
    auth +
    '. Revisar public/config.json y docs/PRODUCTION_CHECKLIST.md antes de publicar.\n',
);
console.log(path.resolve(out));
