import { Injectable, InjectionToken, inject, signal } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { Subject } from 'rxjs';
import { ensure } from './config';
export interface Identity {
  name: string;
  roles: string[];
  permissions: string[];
  scopes: string[];
  claims: Record<string, string>;
  expires: number;
}
export interface Policy {
  permission?: string;
  role?: string;
  scope?: string;
  claim?: [string, string];
  resource?: unknown;
}
export const ABAC = new InjectionToken<(i: Identity, r: unknown) => boolean>('ABAC');
export function identity(value: unknown) {
  const i = value as Identity;
  ensure(
    typeof i.name === 'string' &&
      i.name.trim() &&
      Number.isSafeInteger(i.expires) &&
      i.expires > Date.now(),
  );
  for (const set of [i.roles, i.permissions, i.scopes])
    ensure(Array.isArray(set) && set.every((x) => typeof x === 'string'));
  ensure(
    i.claims &&
      typeof i.claims === 'object' &&
      !Array.isArray(i.claims) &&
      Object.values(i.claims).every((x) => typeof x === 'string'),
  );
  return i;
}
@Injectable({ providedIn: 'root' })
export class Access {
  private abac = inject(ABAC, { optional: true });
  private current = signal<Identity | null>(null);
  readonly user = this.current.asReadonly();
  readonly ended = new Subject<void>();
  generation = 0;
  token = '';
  private timer?: ReturnType<typeof setTimeout>;
  private router = inject(Router);
  accept(i: Identity) {
    this.current.set(identity(i));
    this.schedule();
  }
  private schedule() {
    clearTimeout(this.timer);
    const remaining = (this.user()?.expires ?? 0) - Date.now();
    if (remaining <= 0) this.clear(true);
    else this.timer = setTimeout(() => this.schedule(), Math.min(remaining, 2147483647));
  }
  clear(expired = false) {
    clearTimeout(this.timer);
    this.generation++;
    this.token = '';
    this.current.set(null);
    this.ended.next();
    if (expired) void this.router.navigateByUrl('/expired');
  }
  allows(p: Policy) {
    const i = this.user();
    return !!(
      i &&
      i.expires > Date.now() &&
      (p.permission || p.role || p.scope || p.claim || p.resource !== undefined) &&
      (!p.permission || i.permissions.includes(p.permission)) &&
      (!p.role || i.roles.includes(p.role)) &&
      (!p.scope || i.scopes.includes(p.scope)) &&
      (!p.claim || (Object.hasOwn(i.claims, p.claim[0]) && i.claims[p.claim[0]] === p.claim[1])) &&
      (p.resource === undefined || this.abac?.(i, p.resource))
    );
  }
}
export const guard =
  (policy?: Policy): CanActivateFn =>
  () => {
    const access = inject(Access),
      router = inject(Router);
    if (!access.user()) return router.parseUrl('/login');
    return !policy || access.allows(policy) || router.parseUrl('/denied');
  };
