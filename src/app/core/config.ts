import { InjectionToken } from '@angular/core';
export interface Config {
  name: string;
  brand: 'indigo' | 'teal';
  language: 'es' | 'en';
  theme: 'light' | 'dark' | 'system';
  environment: 'production' | 'staging' | 'local';
  version: string;
  observability: boolean;
  features: string[];
  apis: { base: string; credentials: boolean; timeout: number }[];
  auth: {
    profile: 'bearer' | 'cookie' | 'oidc' | 'bff';
    identity: string;
    login?: string;
    logout?: string;
    csrf?: string;
    renew?: string;
    issuer?: string;
    clientId?: string;
    scope?: string;
  };
}
export const CONFIG = new InjectionToken<Config>('runtime');
export function ensure(value: unknown): asserts value {
  if (!value) throw Error('Invalid data');
}
export function simplePath(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]+(\/[a-zA-Z0-9_-]+)*$/.test(value);
}
export function loopback() {
  return ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
}
export function config(data: unknown): Config {
  const c = data as Config,
    a = c.auth;
  ensure(loopback() || location.protocol === 'https:');
  ensure(
    typeof c.name === 'string' &&
      c.name.trim() &&
      c.name.length <= 60 &&
      typeof c.version === 'string' &&
      typeof c.observability === 'boolean',
  );
  ensure(
    ['production', 'staging', 'local'].includes(c.environment) &&
      ['indigo', 'teal'].includes(c.brand) &&
      ['es', 'en'].includes(c.language) &&
      ['dark', 'light', 'system'].includes(c.theme),
  );
  ensure(
    Array.isArray(c.features) &&
      c.features.every((f) => ['example', 'files', 'ledger'].includes(f)),
  );
  ensure(['cookie', 'bearer', 'bff', 'oidc'].includes(a.profile) && simplePath(a.identity));
  if (c.features.includes('ledger'))
    ensure(
      a.profile === 'bearer' &&
        a.login === 'auth/login' &&
        a.identity === 'auth/me' &&
        a.logout === 'auth/logout' &&
        !a.renew &&
        c.language === 'es',
    );
  for (const path of [a.login, a.logout, a.renew, a.csrf])
    if (path !== undefined) ensure(simplePath(path));
  if (a.profile === 'oidc') {
    ensure(
      a.issuer &&
        new URL(a.issuer).protocol === 'https:' &&
        /^https:\/\/[\w.:-]+(\/[\w-]+)*\/?$/.test(a.issuer) &&
        typeof a.clientId === 'string' &&
        a.clientId &&
        typeof a.scope === 'string' &&
        a.scope.split(' ').includes('openid'),
    );
  } else ensure(a.login);
  if (['cookie', 'bff'].includes(a.profile)) ensure(a.logout && a.csrf);
  ensure(Array.isArray(c.apis) && c.apis[0]?.credentials === true);
  const bases: string[] = [];
  for (const api of c.apis) {
    ensure(typeof api.base === 'string');
    const u = new URL(api.base, location.origin);
    ensure(
      typeof api.credentials === 'boolean' &&
        Number.isInteger(api.timeout) &&
        api.timeout >= 500 &&
        api.timeout <= 60000,
    );
    ensure(
      (api.base === u.pathname || api.base === u.origin + u.pathname) &&
        simplePath(u.pathname.slice(1)) &&
        (u.origin === location.origin || u.protocol === 'https:'),
    );
    if (['bff', 'cookie'].includes(a.profile))
      ensure(api.credentials ? api.base === u.pathname : u.origin !== location.origin);
    ensure(
      !bases.some((b) => (b + '/').startsWith(u.href + '/') || (u.href + '/').startsWith(b + '/')),
    );
    bases.push(u.href);
  }
  return c;
}
export function destination(c: Config, url: string) {
  const u = new URL(url, location.origin);
  const path = url.split('?')[0].slice(url.startsWith(u.origin) ? u.origin.length : 0);
  if (u.username || u.password || u.hash || /[%.\\]/.test(path)) return;
  return c.apis.find((api) => {
    const b = new URL(api.base, location.origin);
    return (
      ((url.startsWith('/') && !url.startsWith('//')) || url.startsWith(u.origin + '/')) &&
      u.origin === b.origin &&
      u.pathname.startsWith(b.pathname + '/') &&
      simplePath(u.pathname.slice(b.pathname.length + 1))
    );
  });
}
