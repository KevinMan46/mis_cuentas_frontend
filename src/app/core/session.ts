import { inject, Injectable, EnvironmentInjector } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { CONFIG, ensure } from './config';
import { Access, identity } from './policy';
@Injectable({ providedIn: 'root' })
export class Session {
  private http = inject(HttpClient);
  private access = inject(Access);
  private config = inject(CONFIG);
  private base = this.config.apis[0].base + '/';
  private env = inject(EnvironmentInjector);
  readonly auth = this.config.auth;
  readonly cookie = ['cookie', 'bff'].includes(this.auth.profile);
  private renewal?: Promise<void>;
  private async csrf() {
    if (this.cookie) await firstValueFrom(this.http.get(this.base + this.auth.csrf));
  }
  private bearer(data: unknown) {
    const token = (data as { token: string }).token;
    ensure(typeof token === 'string' && /^[\w.~+/=-]+$/.test(token));
    this.access.token = token;
  }
  async verify(limit = Infinity) {
    const epoch = this.access.generation;
    const data = await firstValueFrom(this.http.get(this.base + this.auth.identity));
    ensure(epoch === this.access.generation);
    const { subject, expires_at } = data as { subject: string; expires_at: number };
    const ledger = this.config.features.includes('ledger');
    if (ledger)
      ensure(
        typeof subject === 'string' &&
          /^[\w.-]{1,64}$/.test(subject) &&
          Number.isSafeInteger(expires_at),
      );
    const user = identity(
      ledger
        ? {
            name: subject,
            expires: expires_at * 1000,
            roles: ['ledger-admin'],
            permissions: ['ledger:manage'],
            scopes: [],
            claims: {},
          }
        : data,
    );
    this.access.accept({ ...user, expires: Math.min(limit, user.expires) });
  }
  async login(input: { username: string; password: string }) {
    const a = this.auth;
    if (a.profile === 'bff') {
      location.assign(this.base + a.login);
      return;
    }
    if (a.profile === 'oidc') {
      const result = await (await import('./oidc')).connect(this.env, a);
      if (result) {
        this.bearer(result);
        await this.verify(result.expires);
      }
      return;
    }
    const epoch = this.access.generation;
    await this.csrf();
    ensure(epoch === this.access.generation);
    const data = await firstValueFrom(this.http.post(this.base + a.login, input));
    ensure(epoch === this.access.generation);
    if (this.config.features.includes('ledger')) {
      try {
        const { access_token, token_type, expires_in } = data as {
          access_token: string;
          token_type: string;
          expires_in: number;
        };
        ensure(
          typeof access_token === 'string' &&
            /^[A-Za-z0-9_-]{43}$/.test(access_token) &&
            token_type === 'bearer' &&
            Number.isSafeInteger(expires_in) &&
            expires_in > 0 &&
            Number.isSafeInteger(expires_in * 1000 + Date.now()),
        );
        this.access.token = access_token;
        await this.verify(Date.now() + expires_in * 1000);
      } catch (error) {
        if (epoch === this.access.generation) this.access.clear();
        throw error;
      }
    } else {
      if (!this.cookie) this.bearer(data);
      await this.verify();
    }
  }
  renew() {
    if (!this.auth.renew || !this.access.user() || this.auth.profile === 'oidc')
      return Promise.reject(Error('Unavailable'));
    return (this.renewal ??= this.refresh().finally(() => (this.renewal = undefined)));
  }
  private async refresh() {
    try {
      const data = await firstValueFrom(this.http.post(this.base + this.auth.renew, {}));
      if (!this.cookie) this.bearer(data);
      await this.verify();
    } catch (e) {
      this.access.clear(true);
      throw e;
    }
  }
  async logout() {
    const revocation = this.auth.logout
      ? firstValueFrom(this.http.post(this.base + this.auth.logout, {}, { observe: 'response' }))
      : undefined;
    this.access.clear();
    const result = await revocation;
    if (this.config.features.includes('ledger')) ensure(result?.status === 204);
  }
  async restore() {
    try {
      if (this.cookie) {
        await this.csrf();
        await this.verify();
      } else if (
        this.auth.profile === 'oidc' &&
        location.pathname === '/login' &&
        new URLSearchParams(location.search).has('code')
      )
        await this.login({ username: '', password: '' });
    } catch {
      this.access.clear();
    }
  }
}
