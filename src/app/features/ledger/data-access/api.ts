import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { map, expand, EMPTY, reduce } from 'rxjs';
import { CONFIG, ensure } from '../../../core/config';
import { problem } from '../../../core/http';
import { account, client, movement, decode, id, Row, Kind } from '../models/records';
import { cents } from '../utils/money';
export const parse = { clients: client, accounts: account, inputs: movement };
export function failure(error: unknown, posting = false) {
  if (
    posting &&
    (!(error instanceof HttpErrorResponse) ||
      error.status === 0 ||
      error.status === 408 ||
      error.status >= 500 ||
      error.status < 400)
  )
    return 'uncertain';
  if (error instanceof HttpErrorResponse) {
    let data = error.error;
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
      } catch {
        data = null;
      }
    }
    if (
      error.status === 422 &&
      data?.code === 'validation_error' &&
      typeof data.detail === 'string'
    )
      return 'bad';
    if (error.status === 404) return 'recordMissing';
  }
  return problem(error);
}
@Injectable()
export class LedgerApi {
  private http = inject(HttpClient);
  private base = inject(CONFIG).apis[0].base + '/';
  request(method: string, path: string, body?: object) {
    return this.http
      .request(method, this.base + path, { responseType: 'text', observe: 'response', body })
      .pipe(
        map((res) => {
          if (method === 'DELETE') {
            ensure(res.status === 204);
            return null;
          }
          ensure(typeof res.body === 'string');
          return decode(res.body);
        }),
      );
  }
  one<T extends Row>(kind: Kind, key: string, read: (v: unknown) => T) {
    return this.request('GET', kind + '/' + id(key)).pipe(
      map((v) => {
        const row = read(v);
        ensure(row.id === key);
        return row;
      }),
    );
  }
  balance(key: string) {
    return this.request('GET', 'clients/' + id(key) + '/balance').pipe(
      map((v) => {
        const b = v as { client_id: string; balance: string };
        ensure(id(b.client_id) === key);
        return cents(b.balance);
      }),
    );
  }
  page<T extends Row>(path: string, read: (v: unknown) => T, before: string | null = null) {
    return this.request(
      'GET',
      path + '?limit=50' + (before ? '&before_id=' + id(before) : ''),
    ).pipe(
      map((v) => {
        const p = v as { items: unknown[]; next_before_id: string | null };
        ensure(Array.isArray(p.items) && p.items.length <= 50);
        const rows = p.items.map(read);
        const [scope, key] = path.split('/');
        for (const [i, row] of rows.entries()) {
          const previous = i ? rows[i - 1].id : before;
          ensure(!previous || BigInt(row.id) < BigInt(previous));
          if (key && scope === 'accounts') ensure('account_id' in row && row.account_id === key);
          if (key && scope === 'clients' && 'client_id' in row) ensure(row.client_id === key);
        }
        const next = p.next_before_id === null ? null : id(p.next_before_id);
        ensure(!next || (next === rows.at(-1)?.id && (!before || BigInt(next) < BigInt(before))));
        return { rows, next };
      }),
    );
  }
  batch<T extends Row>(
    path: string,
    read: (v: unknown) => T,
    before: string | null = null,
    max = 20,
  ) {
    return this.page(path, read, before).pipe(
      expand(({ next }, i) => (next && i + 1 < max ? this.page(path, read, next) : EMPTY), 1),
      reduce((all, p) => ({ rows: merge(all.rows, p.rows), next: p.next }), {
        rows: [] as T[],
        next: null as string | null,
      }),
    );
  }
}
export function merge<T extends Row>(a: T[], b: T[]) {
  return [...new Map([...a, ...b].map((r) => [r.id, r])).values()];
}
