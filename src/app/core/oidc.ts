import { createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import { provideHttpClient, withNoXsrfProtection } from '@angular/common/http';
import { provideOAuthClient, OAuthService, OAuthStorage, OAuthLogger } from 'angular-oauth2-oidc';
import { Config, ensure } from './config';
export class TransactionStorage implements OAuthStorage {
  private memory = new Map<string, string>();
  private transient(key: string) {
    return ['nonce', 'PKCE_verifier'].includes(key);
  }
  getItem(key: string) {
    return this.transient(key)
      ? sessionStorage.getItem('oidc.' + key)
      : (this.memory.get(key) ?? null);
  }
  setItem(key: string, value: string) {
    if (this.transient(key)) sessionStorage.setItem('oidc.' + key, value);
    else this.memory.set(key, value);
  }
  removeItem(key: string) {
    sessionStorage.removeItem('oidc.' + key);
    this.memory.delete(key);
  }
}
export async function connect(parent: EnvironmentInjector, a: Config['auth']) {
  const storage = new TransactionStorage();
  const child = createEnvironmentInjector(
    [
      provideHttpClient(withNoXsrfProtection()),
      provideOAuthClient(),
      { provide: OAuthStorage, useValue: storage },
      {
        provide: OAuthLogger,
        useValue: {
          log: () => undefined,
          warn: () => undefined,
          error: () => undefined,
          debug: () => undefined,
          info: () => undefined,
        },
      },
    ],
    parent,
  );
  const oauth = child.get(OAuthService);
  oauth.configure({
    issuer: a.issuer,
    clientId: a.clientId,
    scope: a.scope,
    redirectUri: location.origin + '/login',
    responseType: 'code',
    disablePKCE: false,
    requireHttps: true,
    strictDiscoveryDocumentValidation: true,
    oidc: true,
    showDebugInformation: false,
  });
  const callback = new URLSearchParams(location.search).has('code');
  try {
    await oauth.loadDiscoveryDocument();
    const params = new URLSearchParams(location.search);
    if (!params.has('code')) {
      oauth.initCodeFlow();
      return;
    }
    ensure(params.get('state') && storage.getItem('nonce') && storage.getItem('PKCE_verifier'));
    await oauth.tryLoginCodeFlow();
    ensure(oauth.hasValidIdToken() && oauth.hasValidAccessToken());
    return { token: oauth.getAccessToken(), expires: oauth.getAccessTokenExpiration() };
  } finally {
    if (callback) {
      storage.removeItem('nonce');
      storage.removeItem('PKCE_verifier');
      history.replaceState(null, '', '/login');
    }
    child.destroy();
  }
}
