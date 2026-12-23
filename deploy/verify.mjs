import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const { VERCEL, VERCEL_ENV, VERCEL_GIT_COMMIT_REF } = process.env;
if (VERCEL || VERCEL_ENV) {
  assert(
    VERCEL_ENV === 'production' && VERCEL_GIT_COMMIT_REF === 'main',
    'El proxy financiero solo se publica desde main en Production.',
  );
}

// El contexto Docker no incluye la configuración de Vercel.
if (existsSync('vercel.json') || VERCEL) {
  const read = (path) => readFileSync(path, 'utf8');
  const { outputDirectory: root } = JSON.parse(read('vercel.json'));
  assert.equal(root, 'dist/mis_cuentas_frontend/browser');
  const files = readdirSync(root, { recursive: true }).map((name) => name.replaceAll('\\', '/'));
  const bundle = /^(?:main|chunk|styles)-[\w-]{8}\.(?:js|css)$/;
  for (const file of files) {
    assert(
      ['index.html', 'config.json', '404.json', 'media'].includes(file) ||
        bundle.test(file) ||
        /^media\/primeicons-[\w-]{8}\.(?:woff2?|svg|eot|ttf)$/.test(file),
      'Archivo no aprobado en la salida pública',
    );
  }
  assert(files.includes('404.json') && files.some((name) => name.startsWith('chunk-')));
  const html = read(root + '/index.html');
  assert(!/nonce|<style\b|<script(?![^>]*\bsrc=)/i.test(html), 'CSP estática incompatible');
  for (const pattern of [/src="(main-[^"]+\.js)"/, /href="(styles-[^"]+\.css)"/]) {
    assert(files.includes(html.match(pattern)?.[1]));
  }
  const config = JSON.parse(read(root + '/config.json'));
  assert(config.environment === 'production' && config.auth.profile === 'bearer');
  assert(
    config.apis.length === 1 &&
      config.apis[0].base === '/api/v1' &&
      config.apis[0].credentials === true,
  );
  assert(!config.observability);
}
