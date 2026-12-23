import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Access } from './policy';
import { CONFIG, config } from './config';
import { Session } from './session';
import { IDEMPOTENCY, transport } from './http';
import { firstValueFrom } from 'rxjs';
const identity = {
  name: 'Operator',
  roles: [],
  permissions: ['read'],
  scopes: [],
  claims: {},
  expires: Date.now() + 60000,
};
function setup(profile = 'bearer', ledger = false) {
  const data = config({
    brand: 'teal',
    version: '1',
    environment: 'local',
    theme: 'system',
    language: ledger ? 'es' : 'en',
    name: 'App',
    observability: false,
    features: ledger ? ['ledger'] : [],
    apis: [
      { base: '/api', credentials: true, timeout: 1000 },
      { base: 'https://public.example.org/v1', credentials: false, timeout: 2000 },
    ],
    auth: ledger
      ? { profile, login: 'auth/login', identity: 'auth/me', logout: 'auth/logout' }
      : {
          profile,
          login: 'login',
          logout: 'logout',
          identity: 'me',
          csrf: 'csrf',
          renew: 'renew',
        },
  });
  TestBed.configureTestingModule({
    providers: [
      { provide: CONFIG, useValue: data },
      provideRouter([{ path: 'expired', children: [] }]),
      provideHttpClient(withInterceptors([transport])),
      provideHttpClientTesting(),
    ],
  });
  return {
    session: TestBed.inject(Session),
    access: TestBed.inject(Access),
    http: TestBed.inject(HttpClient),
    mock: TestBed.inject(HttpTestingController),
  };
}
afterEach(() => {
  TestBed.inject(HttpTestingController).verify();
  document.cookie = 'XSRF-TOKEN=; Max-Age=0; Path=/';
});
it('authenticates an opaque token and cancels private reads on logout', async () => {
  const { session, access, http, mock } = setup();
  const pending = session.login({ username: 'test', password: 'test' });
  await Promise.resolve();
  mock.expectOne('/api/login').flush({ token: 'opaque' });
  await Promise.resolve();
  const req = mock.expectOne('/api/me');
  expect(req.request.headers.get('Authorization')).toBe('Bearer opaque');
  expect(req.request.cache).toBe('no-store');
  expect(req.request.redirect).toBe('error');
  req.flush(identity);
  await pending;
  expect(access.allows({ permission: 'read' })).toBe(true);
  http.get('/api/private').subscribe();
  const privateRead = mock.expectOne('/api/private');
  const done = session.logout();
  expect(privateRead.cancelled).toBe(true);
  expect(access.token).toBe('');
  const logout = mock.expectOne('/api/logout');
  expect(logout.request.headers.get('Authorization')).toBe('Bearer opaque');
  logout.flush(null);
  await done;
});
it('omits credentials outside authorized APIs and rejects unknown destinations', async () => {
  const { http, mock, access } = setup();
  access.token = 'abc';
  await expect(firstValueFrom(http.get('https://untrusted.example.org/api/me'))).rejects.toThrow();
  http
    .get('https://public.example.org/v1/users', { headers: { Authorization: 'secret' } })
    .subscribe();
  const r = mock.expectOne('https://public.example.org/v1/users');
  expect(r.request.headers.has('Authorization')).toBe(false);
  expect(r.request.credentials).toBe('omit');
  r.flush([]);
});
it.each(['GET', 'POST', 'PATCH', 'DELETE'])(
  'preserves ledger %s and its transport metadata',
  async (method) => {
    const { http, mock, access } = setup('bearer', true);
    access.token = 'x'.repeat(43);
    const url = '/api/clients/1?before_id=18446744073709551615';
    const body = ['POST', 'PATCH'].includes(method) ? { first_name: 'Ana' } : null;
    const result = firstValueFrom(
      http.request(method, url, {
        body,
        headers: { 'X-Correlation-ID': 'test', 'Content-Type': 'application/json' },
        context: new HttpContext().set(IDEMPOTENCY, 'operation'),
      }),
    );
    const req = mock.expectOne(url);
    expect(req.request.method).toBe(method);
    expect(req.request.body).toEqual(body);
    expect(req.request.credentials).toBe('omit');
    expect(req.request.redirect).toBe('error');
    expect(req.request.cache).toBe('no-store');
    const headers = req.request.headers;
    expect(headers.get('Authorization')).toBe('Bearer ' + access.token);
    expect(headers.get('Content-Type')).toBe('application/json');
    expect(headers.get('X-Request-ID')).toMatch(/^[a-f0-9-]{36}$/);
    expect(headers.get('X-Correlation-ID')).toBe('test');
    expect(headers.get('Idempotency-Key')).toBe('operation');
    req.flush({ code: 'test' }, { status: 409, statusText: 'Conflict' });
    await expect(result).rejects.toMatchObject({ status: 409, error: { code: 'test' } });
  },
);
it.each(['cookie', 'bff'])('requires CSRF on writes in %s', async (profile) => {
  const { http, mock, session, access } = setup(profile);
  await expect(firstValueFrom(http.put('/api/items', {}))).rejects.toThrow('CSRF');
  document.cookie = 'XSRF-TOKEN=signed; Path=/';
  const restoring = session.restore();
  mock.expectOne('/api/csrf').flush(null);
  await Promise.resolve();
  await Promise.resolve();
  mock.expectOne('/api/me').flush(identity);
  await restoring;
  http
    .post('/api/items', {}, { context: new HttpContext().set(IDEMPOTENCY, 'operation') })
    .subscribe();
  const r = mock.expectOne('/api/items');
  expect(r.request.headers.get('X-XSRF-TOKEN')).toBe('signed');
  expect(r.request.headers.get('Idempotency-Key')).toBe('operation');
  expect(r.request.withCredentials).toBe(false);
  expect(r.request.credentials).toBe('same-origin');
  r.flush({});
  access.clear();
});
it('coordinates renewal, keeps identity on 403 and clears it on 401', async () => {
  const { access, session, mock, http } = setup();
  access.accept(identity);
  const first = session.renew();
  expect(session.renew()).toBe(first);
  mock.expectOne('/api/renew').flush({ token: 'new' });
  await Promise.resolve();
  mock.expectOne('/api/me').flush(identity);
  await first;
  expect(access.token).toBe('new');
  for (const status of [403, 401]) {
    http.get('/api/data').subscribe({ error: () => undefined });
    mock.expectOne('/api/data').flush(null, { status, statusText: 'Denied' });
    expect(!!access.user()).toBe(status === 403);
  }
});

it.each([401, 403, 429])('denies ledger login on HTTP %i', async (status) => {
  const { session, mock, access } = setup('bearer', true);
  const result = session.login({ username: 'tester', password: 'test-only' });
  await Promise.resolve();
  mock
    .expectOne('/api/auth/login')
    .flush({ code: 'invalid_credentials' }, { status, statusText: 'Denied' });
  await expect(result).rejects.toMatchObject({ status });
  expect(access.token).toBe('');
  expect(access.user()).toBeNull();
});
it.each(['bad', 'expired', 'failed', 'logout'])(
  'does not retain a ledger identity after %s verification',
  async (mode) => {
    const { session, mock, access } = setup('bearer', true);
    const result = session.login({ username: 'tester', password: 'test-only' });
    await Promise.resolve();
    mock.expectOne('/api/auth/login').flush({
      access_token: 'x'.repeat(43),
      token_type: 'bearer',
      expires_in: mode === 'bad' ? 0 : 3600,
    });
    await Promise.resolve();
    if (mode !== 'bad') {
      const me = mock.expectOne('/api/auth/me');
      expect(access.allows({ permission: 'ledger:manage' })).toBe(false);
      if (mode === 'logout') {
        const end = session.logout();
        expect(me.cancelled).toBe(true);
        mock.expectOne('/api/auth/logout').flush(null, { status: 503, statusText: 'Unavailable' });
        await expect(end).rejects.toBeTruthy();
      } else if (mode === 'expired') me.flush({ subject: 'tester', expires_at: 1 });
      else me.flush(null, { status: 403, statusText: 'Denied' });
    }
    await expect(result).rejects.toBeTruthy();
    expect(access.token).toBe('');
    expect(access.user()).toBeNull();
  },
);
