import { EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OAuthService } from 'angular-oauth2-oidc';
import { connect, TransactionStorage } from './oidc';
const auth = {
  profile: 'oidc',
  issuer: 'https://id.example.org',
  clientId: 'web',
  identity: 'me',
  scope: 'openid profile',
} as const;
afterEach(() => {
  history.replaceState(null, '', '/');
  vi.restoreAllMocks();
});
it('uses discovery, code flow and PKCE', async () => {
  const load = vi
    .spyOn(OAuthService.prototype, 'loadDiscoveryDocument')
    .mockResolvedValue({} as never);
  const start = vi
    .spyOn(OAuthService.prototype, 'initCodeFlow')
    .mockImplementation(() => undefined);
  await connect(TestBed.inject(EnvironmentInjector), auth);
  expect(load).toHaveBeenCalled();
  expect(start.mock.instances[0]).toMatchObject({
    responseType: 'code',
    disablePKCE: false,
    issuer: auth.issuer,
    requireHttps: true,
  });
});
it('rejects callbacks without transaction state and clears the URL', async () => {
  vi.spyOn(OAuthService.prototype, 'loadDiscoveryDocument').mockResolvedValue({} as never);
  history.replaceState(null, '', '/login?code=test');
  await expect(connect(TestBed.inject(EnvironmentInjector), auth)).rejects.toThrow();
  expect(location.search).toBe('');
});
it('accepts only a validated response and clears the transaction', async () => {
  const s = new TransactionStorage();
  s.setItem('nonce', 'tx');
  s.setItem('PKCE_verifier', 'proof');
  history.replaceState(null, '', '/login?code=test&state=tx');
  const p = OAuthService.prototype;
  vi.spyOn(p, 'loadDiscoveryDocument').mockResolvedValue({} as never);
  let valid = false;
  vi.spyOn(p, 'tryLoginCodeFlow').mockImplementation(async () => {
    valid = true;
  });
  vi.spyOn(p, 'hasValidIdToken').mockImplementation(() => valid);
  vi.spyOn(p, 'hasValidAccessToken').mockImplementation(() => valid);
  vi.spyOn(p, 'getAccessToken').mockReturnValue('opaque');
  vi.spyOn(p, 'getAccessTokenExpiration').mockReturnValue(12345);
  expect(await connect(TestBed.inject(EnvironmentInjector), auth)).toEqual({
    token: 'opaque',
    expires: 12345,
  });
  expect(s.getItem('nonce')).toBeNull();
  expect(s.getItem('PKCE_verifier')).toBeNull();
});
