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
    features: ['files'],
    apis: [{ base: '/api', timeout: 5000, credentials: true }],
    auth: { profile: 'bearer', login: 'login', identity: 'me' },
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
  http.expectOne('/api/login').flush({ token: 'short' });
  await Promise.resolve();
  http.expectOne('/api/me').flush({
    name: 'Test',
    expires: Date.now() + 20000,
    roles: [],
    permissions: ['files.read'],
    scopes: [],
    claims: {},
  });
  await fixture.whenStable();
  el.querySelector('header button').click();
  const selections = el.querySelectorAll('select');
  selections[0].value = 'en';
  selections[0].dispatchEvent(new Event('change'));
  selections[1].value = 'dark';
  selections[1].dispatchEvent(new Event('change'));
  expect(app.ui.language()).toBe('en');
  expect(app.ui.theme()).toBe('dark');
  fixture.detectChanges();
  expect(app.links()).toEqual(['files']);
  expect(el.textContent).toContain('Workspace');
  await router.navigateByUrl('/files');
  fixture.detectChanges();
  expect(el.querySelector('main h1').textContent).toContain('Files');
  await router.navigateByUrl('/not-found');
  fixture.detectChanges();
  expect(el.textContent).toContain('Page not found');
  el.querySelector('details button').click();
  await fixture.whenStable();
  fixture.detectChanges();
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
