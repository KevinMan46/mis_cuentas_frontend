import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { randomBytes, randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
const root = 'dist/angular-template-frontend/browser';
const config = JSON.parse(readFileSync('public/config.json'));
const sessions = new Map();
const dev = process.argv.includes('--dev');
const server = createServer(async (req, res) => {
  try {
    if (!['localhost', '127.0.0.1'].includes(req.headers.host?.split(':')[0]))
      return res.writeHead(403).end();
    const url = new URL(req.url, 'http://localhost');
    const path = url.pathname;
    const nonce = randomBytes(18).toString('base64');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; script-src 'self'; style-src 'self' 'nonce-CSP_NONCE'; connect-src 'self'; img-src 'self' data: blob:; font-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'; worker-src 'none'; require-trusted-types-for 'script'; trusted-types angular angular#bundler".replace(
        'CSP_NONCE',
        nonce,
      ),
    );
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    const send = (code, value) =>
      res.writeHead(code, { 'Content-Type': 'application/json' }).end(JSON.stringify(value));
    if (path === '/config.json')
      return send(200, {
        ...config,
        language: dev ? config.language : 'es',
        environment: 'local',
        apis: [{ base: '/api', timeout: 5000, credentials: true }],
        auth: {
          profile: 'cookie',
          login: 'login',
          logout: 'logout',
          identity: 'session',
          csrf: 'csrf',
        },
      });
    if (path === '/api' || path.startsWith('/api/')) {
      const cookies = Object.fromEntries(
        (req.headers.cookie ?? '').split('; ').map((x) => x.split('=')),
      );
      if (req.method === 'GET' && path === '/api/csrf') {
        res.setHeader(
          'Set-Cookie',
          'XSRF-TOKEN=' + (cookies['XSRF-TOKEN'] || randomUUID()) + '; Path=/; SameSite=Strict',
        );
        return send(204);
      }
      if (
        req.method !== 'GET' &&
        (!cookies['XSRF-TOKEN'] || req.headers['x-xsrf-token'] !== cookies['XSRF-TOKEN'])
      )
        return send(403);
      const chunks = [];
      let length = 0;
      for await (const chunk of req) {
        length += chunk.length;
        if (length > 262144) return send(413);
        chunks.push(chunk);
      }
      const bytes = Buffer.concat(chunks);
      const body = () => JSON.parse(bytes.toString());
      if (path === '/api/login' && req.method === 'POST') {
        const { username, password } = body();
        if (!username || !password) return send(401);
        const sid = randomUUID();
        sessions.set(sid, {
          name: username,
          expires: Date.now() + 900000,
          files: new Map(),
          // example:start
          items: ['Alpha', 'Beta', 'Delta', 'Gamma', 'Omega', 'Sigma', 'Zeta'].map((name, i) => ({
            id: String(i + 1),
            name,
          })),
          // example:end
        });
        res.setHeader('Set-Cookie', 'demo=' + sid + '; HttpOnly; Path=/; SameSite=Strict');
        return send(204);
      }
      const session = sessions.get(cookies.demo);
      if (!session || session.expires <= Date.now()) return send(401);
      if (path === '/api/logout' && req.method === 'POST') {
        sessions.delete(cookies.demo);
        res.setHeader('Set-Cookie', 'demo=; Max-Age=0; Path=/; HttpOnly; SameSite=Strict');
        return send(204);
      }
      if (path === '/api/session')
        return send(200, {
          name: session.name,
          expires: session.expires,
          roles: [],
          claims: {},
          scopes: [],
          permissions:
            session.name === 'reader'
              ? []
              : config.features.flatMap((f) => [f + '.read', f + '.write']),
        });
      if (session.name === 'reader') return send(403);
      const [, , resource, id, index] = path.split('/');
      if (resource === 'files' && config.features.includes('files')) {
        if (req.method === 'PUT' && Number(index) < 20) {
          const file = session.files.get(id) ?? { chunks: [], type: req.headers['content-type'] };
          file.chunks[index] = bytes;
          session.files.set(id, file);
          return send(204);
        }
        const file = session.files.get(id);
        if (file)
          return res.writeHead(200, { 'Content-Type': file.type }).end(Buffer.concat(file.chunks));
      }
      // example:start
      if (resource === 'items' && config.features.includes('example')) {
        const items = session.items,
          q = Object.fromEntries(url.searchParams);
        if (req.method === 'GET') {
          const filtered = items
            .filter((x) => x.name.toLowerCase().includes((q.filter ?? '').toLowerCase()))
            .sort((a, b) => a.name.localeCompare(b.name) * (q.sort === 'desc' ? -1 : 1));
          return send(200, {
            items: filtered.slice((q.page - 1) * q.limit, q.page * q.limit),
            total: filtered.length,
          });
        }
        const i = items.findIndex((x) => x.id === id);
        if (i < 0 && req.method !== 'POST') return send(404);
        if (req.method === 'DELETE') {
          items.splice(i, 1);
          return send(204);
        }
        const { name } = body();
        if (!name?.trim() || name.length > 80) return send(422);
        const item = { name, id: id ?? randomUUID() };
        if (req.method === 'POST') items.push(item);
        else items[i] = item;
        return send(200, item);
      }
      // example:end
      return send(404);
    }
    if (!/^\/[\w./-]*$/.test(path) || path.includes('..')) return send(404);
    const file = path.includes('.') ? path : '/index.html';
    if (!existsSync(root + file)) return send(404);
    const type =
      {
        js: 'text/javascript',
        css: 'text/css',
        woff2: 'font/woff2',
        html: 'text/html; charset=utf-8',
      }[file.split('.').pop()] ?? 'application/octet-stream';
    res
      .writeHead(200, { 'Content-Type': type })
      .end(
        file === '/index.html'
          ? readFileSync(root + file, 'utf8').replaceAll('CSP_NONCE', nonce)
          : readFileSync(root + file),
      );
  } catch {
    res.writeHead(400).end();
  }
});
setInterval(() => {
  for (const [key, s] of sessions) if (s.expires < Date.now()) sessions.delete(key);
}, 60000).unref();
server.listen(4311, '127.0.0.1', () => {
  if (dev)
    spawn(
      process.execPath,
      ['node_modules/@angular/cli/bin/ng.js', 'serve', '--proxy-config', 'scripts/proxy.json'],
      { stdio: 'inherit' },
    ).on('exit', (code) => process.exit(code ?? 1));
});
