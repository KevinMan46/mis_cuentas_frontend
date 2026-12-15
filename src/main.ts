import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { configuration } from './app/app.config';
import { config } from './app/core/config';
async function start() {
  const r = await fetch('/config.json', {
    cache: 'no-store',
    redirect: 'error',
    credentials: 'omit',
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw Error();
  const c = config(await r.json());
  document.title = c.name;
  await bootstrapApplication(App, configuration(c));
}
start().catch(() => {
  document.body.textContent = 'No se pudo iniciar la aplicación. / Application unavailable.';
});
