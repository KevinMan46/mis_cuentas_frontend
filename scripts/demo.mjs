import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { hosting, resolveRequest } from './hosting.mjs';

const root = hosting?.outputDirectory ?? 'dist/mis_cuentas_frontend/browser';
const types = {
  js: 'text/javascript',
  css: 'text/css',
  woff2: 'font/woff2',
  html: 'text/html; charset=utf-8',
  json: 'application/json',
};
const server = createServer((req, res) => {
  try {
    if (!['localhost', '127.0.0.1'].includes(req.headers.host?.split(':')[0]))
      return res.writeHead(403).end();
    const path = new URL(req.url, 'http://localhost').pathname;
    if (!/^\/[\w./-]*$/.test(path) || path.includes('..'))
      return res.writeHead(404, { 'Content-Type': 'application/json' }).end('{}');
    const { file, status, headers } = resolveRequest(path);
    // Las respuestas de FastAPI solo se simulan en Playwright.
    if (!file.startsWith('/'))
      return res.writeHead(503, { ...headers, 'Content-Type': 'application/json' }).end('{}');
    const content = readFileSync(root + file);
    const type = types[file.split('.').pop()] ?? 'application/octet-stream';
    res.writeHead(status, { ...headers, 'Content-Type': type }).end(content);
  } catch {
    res.writeHead(404).end();
  }
});
server.listen(4311, '127.0.0.1');
