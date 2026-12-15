import type { components } from '../../../generated/api';
import { ensure } from '../../../core/config';
import { cents } from '../utils/money';
type Schema = components['schemas'];
export type Client = Omit<Schema['ClientRead'], 'id'> & { id: string };
export type Account = Omit<Schema['AccountRead'], 'id' | 'client_id'> & {
  id: string;
  client_id: string;
};
export type Movement = Omit<Schema['InputRead'], 'id' | 'account_id'> & {
  id: string;
  account_id: string;
};
export type Row = Client | Account | Movement;
export type Kind = 'clients' | 'accounts' | 'inputs';
export type Draft = {
  kind: Kind;
  client: string;
  account: string;
  negative: boolean;
  item?: Row;
  remove?: boolean;
};
export function id(value: unknown): string {
  ensure(
    typeof value === 'string' &&
      /^[1-9]\d{0,19}$/.test(value) &&
      BigInt(value) <= 18446744073709551615n,
  );
  return value;
}
export function decode(raw: string): unknown {
  // Parse primitive numeric lexemes before any rounded value reaches the domain.
  return JSON.parse(raw, (key: string, value: unknown, ctx?: { source?: string }) => {
    if (
      ['id', 'client_id', 'account_id', 'next_before_id'].includes(key) &&
      typeof value === 'number'
    ) {
      return id(ctx?.source ?? (Number.isSafeInteger(value) ? String(value) : null));
    }
    return value;
  });
}
function base(row: Row) {
  id(row.id);
  for (const v of [row.created_at, row.updated_at])
    ensure(
      v === null ||
        (typeof v === 'string' && /(Z|\+00:00)$/.test(v) && Number.isFinite(Date.parse(v))),
    );
}
function label(v: unknown) {
  ensure(v === null || (typeof v === 'string' && v.length <= 382));
}
export function client(value: unknown) {
  const r = value as Client;
  base(r);
  label(r.first_name);
  label(r.last_name);
  label(r.phone);
  return r;
}
export function account(value: unknown) {
  const r = value as Account;
  base(r);
  id(r.client_id);
  label(r.account_desc);
  cents(r.initial_amount, 'initial');
  cents(r.balance);
  return r;
}
export function movement(value: unknown) {
  const r = value as Movement;
  base(r);
  id(r.account_id);
  label(r.input_desc);
  cents(r.input_amount, 'movement');
  return r;
}
export const fullname = (c: Client) =>
  [c.first_name, c.last_name].filter(Boolean).join(' ') || 'Cliente #' + c.id;
export const title = (a: Account) => (a.account_desc || 'Cuenta') + ' · #' + a.id;
export function summary(accounts: Account[]) {
  const balances = new Map<string, bigint>();
  for (const a of accounts)
    balances.set(a.client_id, (balances.get(a.client_id) ?? 0n) + cents(a.balance));
  let positive = 0n,
    negative = 0n,
    pending = 0;
  for (const b of balances.values()) {
    if (b) pending++;
    if (b > 0n) positive += b;
    else negative -= b;
  }
  return { balances, positive, negative, pending, net: positive - negative };
}
