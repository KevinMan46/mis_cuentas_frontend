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
    const user = identity(await firstValueFrom(this.http.get(this.base + this.auth.identity)));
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
    await this.csrf();
    const data = await firstValueFrom(this.http.post(this.base + a.login, input));
    if (!this.cookie) this.bearer(data);
    await this.verify();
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
      ? firstValueFrom(this.http.post(this.base + this.auth.logout, {}))
      : undefined;
    this.access.clear();
    await revocation;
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
