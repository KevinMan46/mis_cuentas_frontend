import { TestBed } from '@angular/core/testing';
import { provideHttpClient, HttpErrorResponse } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter, ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { CONFIG } from '../../core/config';
import { Ui } from '../../shared/ui';
import { Editor } from './components/editor';
import { LedgerApi, failure, merge } from './data-access/api';
import {
  Draft,
  client,
  account,
  movement,
  decode,
  id,
  summary,
  fullname,
  title,
} from './models/records';
import { cents, decimal, soles, state, tone, day, date } from './utils/money';
import { Ledger } from './ledger';
const base = { created_at: null, updated_at: null };
const person = client({ ...base, id: '1', first_name: null, last_name: null, phone: null });
const acc = account({
  ...base,
  id: '2',
  client_id: '1',
  account_desc: null,
  balance: '-75.00',
  initial_amount: '0.00',
});
const entry = movement({
  ...base,
  id: '3',
  account_id: '2',
  input_amount: '25.00',
  input_desc: 'Pago',
});
it('preserves PEN limits, direction and exact cents', () => {
  for (const invalid of ['0', '0.00', '1e4', '1.000', '1000000', 'NaN', ''])
    expect(() => cents(invalid, 'movement')).toThrow();
  expect(cents('-999999,99', 'movement')).toBe(-99999999n);
  expect(cents('99999999.99', 'initial')).toBe(9999999999n);
  expect(() => cents('100000000', 'initial')).toThrow();
  expect(decimal(-1n)).toBe('-0.01');
  expect(soles(101n, true)).toBe('+S/ 1.01');
  expect(soles(cents('-100') + cents('25'))).toBe('−S/ 75.00');
  expect([0n, 1n, -1n].map(state)).toEqual(['Sin pendientes', 'Me debe', 'Le debo']);
  expect([0n, 1n, -1n].map(tone)).toEqual(['neutral', 'positive', 'negative']);
  expect(day('2026-12-15T01:00:00Z')).toBe('2026-12-14');
  expect(date(null)).toBe('Sin fecha');
  expect(date('2026-12-15T01:00:00Z')).toContain('14');
  expect(summary([acc, { ...acc, balance: '100.00' }, { ...acc, client_id: '4' }])).toMatchObject({
    net: -5000n,
    positive: 2500n,
    negative: 7500n,
    pending: 2,
  });
});
it('decodes unsigned integers before rounding and rejects malformed records', () => {
  const max = '18446744073709551615';
  expect(decode('{"id":' + max + ',"next_before_id":9007199254740993}')).toEqual({
    id: max,
    next_before_id: '9007199254740993',
  });
  for (const x of [0, '01', '1.5', '18446744073709551616', '-1']) expect(() => id(x)).toThrow();
  expect(() => movement({ ...entry, input_amount: '0' })).toThrow();
  expect(() => account({ ...acc, created_at: 'yesterday' })).toThrow();
  expect(fullname(person)).toBe('Cliente #1');
  expect(title(acc)).toContain('#2');
  expect(merge([acc], [acc])).toHaveLength(1);
  expect(failure(new HttpErrorResponse({ status: 0 }), true)).toBe('uncertain');
  expect(failure(new HttpErrorResponse({ status: 409 }), true)).toBe('conflict');
});
function setup(params: Record<string, string> = {}) {
  const paramMap = convertToParamMap(params);
  TestBed.configureTestingModule({
    providers: [
      LedgerApi,
      provideHttpClient(),
      provideHttpClientTesting(),
      provideRouter([]),
      { provide: CONFIG, useValue: { apis: [{ base: '/api' }] } },
      { provide: Ui, useValue: { t: (key: string) => key } },
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap }, paramMap: of(paramMap) } },
    ],
  });
  return TestBed.inject(HttpTestingController);
}
function editor(d: Partial<Draft> = {}) {
  if (!HTMLDialogElement.prototype.showModal) HTMLDialogElement.prototype.showModal = vi.fn();
  if (!HTMLDialogElement.prototype.close) HTMLDialogElement.prototype.close = vi.fn();
  const http = setup(),
    fixture = TestBed.createComponent(Editor),
    e = fixture.componentInstance;
  fixture.componentRef.setInput('draft', {
    client: '1',
    account: '',
    kind: 'inputs',
    negative: false,
    ...d,
  });
  fixture.componentRef.setInput('clients', [person]);
  fixture.componentRef.setInput('accounts', [acc]);
  fixture.detectChanges();
  const close = vi.spyOn(e.dialog().nativeElement, 'close');
  return { http, e, close };
}
it('prevents duplicate and uncertain POST retries and changing owner', () => {
  const { http, e } = editor({ negative: true });
  e.form.patchValue({ amount: '0' });
  e.submit();
  expect(e.error()).toBeTruthy();
  e.form.patchValue({ amount: '100' });
  expect(e.estimate).toBe(-17500n);
  e.submit();
  e.submit();
  const post = http.expectOne('/api/accounts/2/inputs');
  expect(post.request.body).toEqual({ input_desc: null, input_amount: '-100.00' });
  post.error(new ProgressEvent('error'));
  expect(e.uncertain()).toBe(true);
  e.submit();
  http.verify();
  e.form.patchValue({ client: '4' });
  e.choose();
  expect(e.selected).toBeUndefined();
});
it('patches signed amount and clears description', () => {
  const { http, e, close } = editor({ item: entry, account: '2' });
  e.submit();
  expect(e.error()).toContain('cambios');
  e.form.patchValue({ amount: '10,25', negative: true, description: '' });
  expect(e.estimate).toBe(-11025n);
  e.submit();
  const r = http.expectOne('/api/inputs/3');
  expect(r.request.method).toBe('PATCH');
  expect(r.request.body).toEqual({ input_amount: '-10.25', input_desc: null });
  r.flush(JSON.stringify({ ...entry, ...r.request.body }));
  expect(close).toHaveBeenCalled();
});
it('deletes explicitly and handles conflicts', () => {
  const { http, e } = editor({ account: '2', item: entry, remove: true });
  expect(e.estimate).toBe(-10000n);
  e.submit();
  const r = http.expectOne('/api/inputs/3');
  expect(r.request.method).toBe('DELETE');
  r.flush(null, { status: 409, statusText: 'Conflict' });
  expect(e.error()).toBe('conflict');
  e.cancel();
});
it('creates a client with trimmed names', () => {
  const { http, e } = editor({ kind: 'clients' });
  e.submit();
  expect(e.error()).toBeTruthy();
  e.form.patchValue({ first: ' Ana ', last: 'Pérez' });
  e.submit();
  const r = http.expectOne('/api/clients');
  expect(r.request.body.first_name).toBe('Ana');
  r.flush(JSON.stringify(person));
});
it('creates a zero account', () => {
  const { http, e } = editor({ kind: 'accounts' });
  e.submit();
  const r = http.expectOne('/api/clients/1/accounts');
  expect(r.request.body.initial_amount).toBe('0.00');
  r.flush(JSON.stringify(acc));
});
it('loads client detail, cancels old history and validates cursors', () => {
  const http = setup({ clientId: '1' }),
    fixture = TestBed.createComponent(Ledger),
    page = fixture.componentInstance;
  const flush = (path: string, items: unknown[], next_before_id: string | null = null) =>
    http.expectOne('/api/' + path + '?limit=50').flush(JSON.stringify({ items, next_before_id }));
  flush('clients', [person]);
  flush('accounts', [acc]);
  flush('clients/1/accounts', [acc]);
  http.expectOne('/api/clients/1').flush(JSON.stringify(person));
  http.expectOne('/api/clients/1/balance').flush('{"balance":"-75.00","client_id":1}');
  fixture.detectChanges();
  expect(page.total()).toBe(-7500n);
  const old = http.expectOne('/api/clients/1/inputs?limit=50');
  page.select('2');
  expect(old.cancelled).toBe(true);
  flush('accounts/2/inputs', [entry], '3');
  page.loadHistory(true);
  http
    .expectOne('/api/accounts/2/inputs?limit=50&before_id=3')
    .flush('{"items":[],"next_before_id":null}');
  fixture.detectChanges();
  expect(page.history()).toEqual([entry]);
  page.sign.set('negative');
  expect(page.history()).toEqual([]);
  page.inspect(entry);
  http.expectOne('/api/inputs/3').flush(JSON.stringify(entry));
  expect(page.draft()?.item).toEqual(entry);
  expect(page.complete()).toBe(true);
  expect(page.people()).toEqual([person]);
  page.pending.set(true);
  expect(page.balance('1')).toBe(-7500n);
  page.select('', true);
  http.verify();
});
