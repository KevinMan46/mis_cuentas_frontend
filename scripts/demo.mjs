import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
const root = 'dist/mis_cuentas_frontend/browser';
const config = JSON.parse(readFileSync('public/config.json'));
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
    if (path === '/config.json') return send(200, config);
    if (path.startsWith('/api/')) return send(404);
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
server.listen(4311, '127.0.0.1');
