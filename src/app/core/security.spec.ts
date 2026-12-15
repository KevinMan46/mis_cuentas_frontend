import { config, destination } from './config';
import { identity, Access, guard } from './policy';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { minorUnits, identifier, display } from '../shared/format';
import { TransactionStorage } from './oidc';
import { problem, delayFor } from './http';
import { HttpErrorResponse, HttpHeaders } from '@angular/common/http';
const data = {
  name: 'Portal',
  version: '1',
  language: 'es',
  brand: 'teal',
  theme: 'dark',
  observability: false,
  features: [],
  environment: 'production',
  apis: [{ base: '/api', timeout: 5000, credentials: true }],
  auth: { profile: 'bearer', login: 'token', identity: 'me' },
};
const user = {
  name: 'A',
  roles: ['reader'],
  permissions: ['read'],
  claims: { group: 'a' },
  scopes: ['public'],
  expires: Date.now() + 60000,
};
it('rejects unconfigured authentication and ambiguous origins', () => {
  expect(() => config({ ...data, auth: {} })).toThrow();
  const c = config(data);
  for (const url of [
    '//evil.org/api/login',
    '/apix/login',
    '/api/../login',
    '/api/%2f',
    'https://localhost.invalid/api/login',
    '/api/a\\b',
  ])
    expect(destination(c, url)).toBeUndefined();
  expect(destination(c, '/api/items?x=test')).toBeTruthy();
});
it('denies unknown policies and clears the session', () => {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const a = TestBed.inject(Access);
  expect(TestBed.runInInjectionContext(() => guard()({} as never, {} as never)).toString()).toBe(
    '/login',
  );
  expect(() => identity({ ...user, expires: 0 })).toThrow();
  a.accept(user);
  expect(a.allows({})).toBe(false);
  expect(
    a.allows({ role: 'reader', permission: 'read', scope: 'public', claim: ['group', 'a'] }),
  ).toBe(true);
  expect(a.allows({ role: 'reader', permission: 'write' })).toBe(false);
  expect(a.allows({ resource: 1 })).toBe(false);
  a.clear();
  expect(a.user()).toBeNull();
});
it('stores only transaction state across redirects', () => {
  const s = new TransactionStorage();
  s.setItem('access_token', 'secret');
  s.setItem('nonce', 'one');
  const fresh = new TransactionStorage();
  expect(fresh.getItem('access_token')).toBeNull();
  expect(fresh.getItem('nonce')).toBe('one');
  s.removeItem('nonce');
});
it('preserves precision and rejects untrusted ids', () => {
  expect(minorUnits('-0.25', 2)).toBe(-25n);
  expect(minorUnits('9007199254740993.99', 2)).toBe(900719925474099399n);
  expect(() => minorUnits('2.123', 2)).toThrow();
  expect(() => identifier(10)).toThrow();
  expect(display('en').number(null)).toBe('—');
});
it('maps errors without exposing details and honors retry-after', () => {
  const e = new HttpErrorResponse({
    status: 429,
    error: 'private',
    headers: new HttpHeaders({ 'Retry-After': '10' }),
  });
  expect(problem(e)).toBe('busy');
  expect(delayFor(e, 1)).toBe(10000);
});
