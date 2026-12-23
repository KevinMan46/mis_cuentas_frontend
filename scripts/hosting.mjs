// Interpretación local limitada a los patrones de este proyecto. Nunca reenvía tráfico.
import { existsSync, readFileSync, statSync } from 'node:fs';
export const hosting = existsSync('vercel.json') && JSON.parse(readFileSync('vercel.json'));

function match(source, path) {
  return new RegExp('^' + source.replace(':path', '') + '$').exec(path);
}
export function resolveRequest(path) {
  // Los derivados del generador no heredan el proxy de producción.
  if (!hosting) {
    const csp = readFileSync('deploy/nginx.conf', 'utf8').match(
      /Content-Security-Policy "([^"]+)"/,
    )[1];
    return {
      file: path.startsWith('/api/') ? '/404.json' : path.includes('.') ? path : '/index.html',
      status: path.startsWith('/api/') ? 404 : 200,
      headers: {
        'cache-control': 'no-store',
        'content-security-policy': csp.replace(" 'nonce-$request_id'", ''),
      },
    };
  }
  const headers = {};
  for (const rule of hosting.headers) {
    if (match(rule.source, path))
      for (const { key, value } of rule.headers) headers[key.toLowerCase()] = value;
  }
  if (statSync(hosting.outputDirectory + path, { throwIfNoEntry: false })?.isFile())
    return { file: path, status: 200, headers };
  for (const rule of hosting.rewrites) {
    const captures = match(rule.source, path);
    if (captures)
      return {
        file: rule.destination.replace(':path', captures[1]),
        status: rule.statusCode ?? 200,
        headers,
      };
  }
  throw Error('Ruta sin política');
}
