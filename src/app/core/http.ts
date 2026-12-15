import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpContextToken,
  HttpXsrfTokenExtractor,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { NEVER, retry, takeUntil, tap, throwError, timer } from 'rxjs';
import { CONFIG, destination } from './config';
import { Access } from './policy';
export const IDEMPOTENCY = new HttpContextToken(() => '');
export function problem(err: unknown) {
  if (!(err instanceof HttpErrorResponse)) return 'invalid';
  const codes: Record<number, string> = {
    0: err.error?.name === 'TimeoutError' ? 'timeout' : 'offline',
    400: 'bad',
    401: 'unauthorized',
    403: 'denied',
    404: 'missing',
    409: 'conflict',
    422: 'bad',
    429: 'busy',
    500: 'error',
    502: 'unavailable',
    503: 'unavailable',
    504: 'unavailable',
  };
  return codes[err.status] ?? 'error';
}
export function delayFor(e: HttpErrorResponse, n: number) {
  const header = e.headers?.get('Retry-After');
  if (!header) return 300 * 2 ** (n - 1) + Math.random() * 250;
  return /^\d+$/.test(header)
    ? Number(header) * 1000
    : Math.max(0, Date.parse(header) - Date.now());
}
export const transport: HttpInterceptorFn = (request, next) => {
  const c = inject(CONFIG),
    access = inject(Access),
    api = destination(c, request.url);
  const active = access.user();
  if (active && active.expires <= Date.now()) {
    access.clear(true);
    return throwError(() => Error('Session expired'));
  }
  if (!api) return throwError(() => Error('Destination rejected'));
  const cookie = api.credentials && ['cookie', 'bff'].includes(c.auth.profile);
  let headers = request.headers
    .delete('Authorization')
    .delete('X-XSRF-TOKEN')
    .set('X-Request-ID', crypto.randomUUID());
  if (api.credentials && access.token && !cookie)
    headers = headers.set('Authorization', 'Bearer ' + access.token);
  const key = request.context.get(IDEMPOTENCY);
  if (key) headers = headers.set('Idempotency-Key', key);
  if (cookie && !['GET', 'HEAD'].includes(request.method)) {
    const csrf = inject(HttpXsrfTokenExtractor).getToken();
    if (!csrf) return throwError(() => Error('Missing CSRF'));
    headers = headers.set('X-XSRF-TOKEN', csrf);
  }
  return next(
    request.clone({
      headers,
      timeout: api.timeout,
      withCredentials: false,
      credentials: cookie ? 'same-origin' : 'omit',
      redirect: 'error',
      cache: 'no-store',
    }),
  ).pipe(
    retry({
      count: request.method === 'GET' ? 2 : 0,
      delay: (e, n) => {
        const ms = delayFor(e, n);
        return [429, 502, 503, 504].includes(e.status) && ms <= 15000
          ? timer(ms)
          : throwError(() => e);
      },
    }),
    tap({
      error: (e) => {
        if (api.credentials && e.status === 401 && active && access.user() === active)
          access.clear(true);
      },
    }),
    takeUntil(
      !!c.auth.logout &&
        request.method === 'POST' &&
        request.url === c.apis[0].base + '/' + c.auth.logout
        ? NEVER
        : access.ended,
    ),
  );
};
