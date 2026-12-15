import {
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  OnInit,
  AfterViewInit,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Ui } from '../../../shared/ui';
import { ensure } from '../../../core/config';
import { Client, Account, Draft, fullname, title, Row, id } from '../models/records';
import { decimal, cents, soles, date } from '../utils/money';
import { LedgerApi, failure, parse } from '../data-access/api';
@Component({ selector: 'app-editor', imports: [ReactiveFormsModule], templateUrl: './editor.html' })
export class Editor implements OnInit, AfterViewInit {
  partial = input(false);
  draft = input.required<Draft>();
  clients = input.required<Client[]>();
  accounts = input.required<Account[]>();
  notice = input('');
  closed = output<boolean>();
  saved = output<{ again: boolean; draft: Draft }>();
  dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  api = inject(LedgerApi);
  ui = inject(Ui);
  destroy = inject(DestroyRef);
  form = inject(NonNullableFormBuilder).group({
    client: '',
    account: '',
    first: '',
    last: '',
    phone: '',
    amount: '',
    description: '',
    negative: false,
  });
  pending = signal(false);
  error = signal('');
  uncertain = signal(false);
  solesValue = (s: string) => soles(cents(s));
  fullname = fullname;
  title = title;
  soles = soles;
  date = date;
  get v() {
    return this.form.getRawValue();
  }
  get options() {
    return this.accounts().filter((a) => a.client_id === this.v.client);
  }
  get selected() {
    return this.options.find((a) => a.id === this.v.account);
  }
  get previous() {
    const r = this.draft().item;
    return r && 'input_amount' in r ? cents(r.input_amount) : 0n;
  }
  get amount() {
    try {
      const s = this.v.amount.trim();
      if (this.draft().kind === 'accounts') return cents(s, 'initial');
      if (s.startsWith('-')) return null;
      return cents(s, 'movement') * (this.v.negative ? -1n : 1n);
    } catch {
      return null;
    }
  }
  get estimate() {
    const a = this.selected,
      value = this.draft().remove ? 0n : this.amount;
    return a && value !== null ? cents(a.balance) - this.previous + value : null;
  }
  ngOnInit() {
    const d = this.draft(),
      r = d.item;
    this.form.patchValue({ client: d.client, account: d.account, negative: d.negative });
    if (!d.account) this.choose();
    if (r && 'first_name' in r)
      this.form.patchValue({
        first: r.first_name ?? '',
        last: r.last_name ?? '',
        phone: r.phone ?? '',
      });
    else if (r && 'input_amount' in r)
      this.form.patchValue({
        amount: r.input_amount.replace(/^-/, ''),
        negative: this.previous < 0n,
        description: r.input_desc ?? '',
      });
    else
      this.form.patchValue({
        amount: r?.initial_amount ?? (d.kind === 'accounts' ? '0.00' : ''),
        description: r?.account_desc ?? '',
      });
  }
  ngAfterViewInit() {
    this.dialog().nativeElement.showModal();
  }
  choose() {
    this.form.controls.account.setValue(
      !this.partial() && this.options.length === 1 ? this.options[0].id : '',
    );
  }
  cancel() {
    if (!this.pending()) {
      this.dialog().nativeElement.close();
      this.closed.emit(this.uncertain());
    }
  }
  createAccount() {
    this.saved.emit({
      again: true,
      draft: { ...this.draft(), kind: 'accounts', client: this.v.client, account: '' },
    });
  }
  submit(again = false) {
    if (this.pending() || this.uncertain()) return;
    const d = this.draft(),
      r = d.item,
      v = this.v;
    let path: string;
    const body: Record<string, string | null> = {};
    try {
      path = r
        ? d.kind + '/' + id(r.id)
        : d.kind === 'clients'
          ? 'clients'
          : d.kind === 'accounts'
            ? 'clients/' + id(v.client) + '/accounts'
            : 'accounts/' + id(v.account) + '/inputs';
      if (d.kind !== 'clients') ensure(this.clients().some((c) => c.id === v.client));
      if (d.kind === 'inputs')
        ensure(this.selected && (!r || ('account_id' in r && r.account_id === v.account)));
      if (!d.remove) {
        if (d.kind === 'clients') {
          const prev = r && 'first_name' in r ? r : undefined;
          if (!prev || v.first.trim() !== (prev.first_name ?? '')) {
            ensure(v.first.trim());
            body['first_name'] = v.first.trim();
          }
          if (!prev || v.last.trim() !== (prev.last_name ?? '')) {
            ensure(v.last.trim());
            body['last_name'] = v.last.trim();
          }
          if (!prev || v.phone.trim() !== (prev.phone ?? ''))
            body['phone'] = v.phone.trim() || null;
        } else {
          const n = this.amount;
          ensure(n !== null);
          const prefix = d.kind === 'accounts' ? 'account' : 'input';
          const old = r && 'initial_amount' in r ? cents(r.initial_amount) : this.previous;
          if (!r || old !== n)
            body[d.kind === 'accounts' ? 'initial_amount' : 'input_amount'] = decimal(n);
          const desc =
            r && 'account_desc' in r
              ? r.account_desc
              : r && 'input_desc' in r
                ? r.input_desc
                : null;
          if (!r || (v.description.trim() || null) !== desc)
            body[prefix + '_desc'] = v.description.trim() || null;
        }
        if (!Object.keys(body).length) {
          this.error.set('No hay cambios para guardar.');
          return;
        }
        ensure(Object.values(body).every((x) => !x || x.length <= 191));
      }
    } catch {
      this.error.set('Revisa los campos obligatorios, la cuenta y el importe.');
      return;
    }
    this.pending.set(true);
    this.error.set('');
    const fail = (e: unknown) => {
      this.pending.set(false);
      const key = failure(e, !r && d.kind === 'inputs');
      this.uncertain.set(key === 'uncertain');
      this.error.set(this.ui.t(key));
    };
    this.api
      .request(d.remove ? 'DELETE' : r ? 'PATCH' : 'POST', path, d.remove ? undefined : body)
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (data) => {
          try {
            if (!d.remove) {
              const result: Row = parse[d.kind](data);
              ensure(!r || r.id === result.id);
              if ('account_id' in result) ensure(result.account_id === v.account);
              if ('client_id' in result) ensure(result.client_id === v.client);
            }
          } catch (e) {
            fail(e);
            return;
          }
          this.dialog().nativeElement.close();
          this.saved.emit({
            again,
            draft: { ...d, client: v.client, account: v.account, negative: v.negative },
          });
        },
        error: fail,
      });
  }
}
