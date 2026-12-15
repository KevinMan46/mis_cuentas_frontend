import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { configuration } from './app.config';
import { config } from './core/config';
import { display } from './shared/format';
it('navigates the standalone shell with a real bearer session flow and translated forms', async () => {
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  const c = config({
    name: 'App',
    language: 'es',
    environment: 'local',
    brand: 'teal',
    theme: 'system',
    version: '1',
    observability: false,
    features: ['ledger'],
    apis: [{ base: '/api', timeout: 5000, credentials: true }],
    auth: { profile: 'bearer', login: 'auth/login', identity: 'auth/me', logout: 'auth/logout' },
  });
  TestBed.configureTestingModule({
    providers: [...configuration(c).providers, provideHttpClientTesting()],
  });
  const fixture = TestBed.createComponent(App),
    app = fixture.componentInstance,
    router = TestBed.inject(Router),
    http = TestBed.inject(HttpTestingController);
  fixture.detectChanges();
  await router.navigateByUrl('/');
  fixture.detectChanges();
  const el = fixture.nativeElement;
  expect(el.textContent).toContain('Iniciar sesión');
  el.querySelector('button.primary').click();
  fixture.detectChanges();
  expect(el.textContent).toContain('Campo obligatorio');
  el.querySelector('.eye').click();
  for (const input of el.querySelectorAll('input')) {
    input.value = 'demo';
    input.dispatchEvent(new Event('input'));
  }
  el.querySelector('button.primary').click();
  await Promise.resolve();
  http
    .expectOne('/api/auth/login')
    .flush({ access_token: 'a'.repeat(43), expires_in: 3600, token_type: 'bearer' });
  await Promise.resolve();
  const expires_at = Math.floor(Date.now() / 1000) + 60;
  http.expectOne('/api/auth/me').flush({ subject: 'tester', expires_at });
  await vi.waitFor(() => {
    fixture.detectChanges();
    expect(el.textContent).toContain('Resumen');
  });
  expect(app.access.user()?.expires).toBe(expires_at * 1000);
  expect(app.links()).toContain('clientes');
  for (const k of ['clients', 'accounts'])
    http.expectOne('/api/' + k + '?limit=50').flush('{"items":[],"next_before_id":null}');
  fixture.detectChanges();
  expect(el.textContent).toContain('Resumen');
  el.querySelector('header button').click();
  await router.navigateByUrl('/ajustes');
  fixture.detectChanges();
  expect(el.textContent).toContain('Español');
  await router.navigateByUrl('/not-found');
  fixture.detectChanges();
  expect(el.textContent).toContain('Página no encontrada');
  el.querySelector('details button').click();
  http.expectOne('/api/auth/logout').flush(null, { status: 204, statusText: 'OK' });
  await fixture.whenStable();
  expect(router.url).toBe('/login');
  http.verify();
  vi.unstubAllGlobals();
});
it('renders regional numbers and dates', () => {
  const f = display('en-US');
  expect(f.money(15n, 'USD')).toContain('15.00');
  expect(f.date(new Date('2025-01-01T00:00Z'), 'America/Lima')).toContain('2024');
  expect(f.plural(1)).toBe('one');
});
