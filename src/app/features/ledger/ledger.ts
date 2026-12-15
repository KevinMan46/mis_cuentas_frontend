import { MovementsTable } from './movements/movements';
import { AccountsTable } from './accounts/accounts';
import { PeopleTable } from './clients/clients';
import { Overview } from './dashboard/dashboard';
import { Component, computed, inject, signal, DestroyRef } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription, forkJoin, of } from 'rxjs';
import { Ui } from '../../shared/ui';
import { Access } from '../../core/policy';
import { LedgerApi, failure, merge } from './data-access/api';
import {
  Account,
  Client,
  Movement,
  Row,
  Draft,
  Kind,
  account,
  client,
  movement,
  fullname,
  title,
  summary,
  id,
} from './models/records';
import { day, cents, soles, tone, state } from './utils/money';
import { Editor } from './components/editor';
@Component({
  imports: [RouterLink, FormsModule, Overview, PeopleTable, AccountsTable, MovementsTable, Editor],
  providers: [LedgerApi],
  templateUrl: './ledger.html',
})
export class Ledger {
  api = inject(LedgerApi);
  route = inject(ActivatedRoute);
  router = inject(Router);
  ui = inject(Ui);
  section = this.route.snapshot.routeConfig?.path?.split('/')[0] || 'home';
  clients = signal<Client[]>([]);
  accounts = signal<Account[]>([]);
  entries = signal<Movement[]>([]);
  clientKey = signal('');
  accountKey = signal('');
  owner = signal<Client | null>(null);
  detail = signal<Account | null>(null);
  total = signal(0n);
  nextClient = signal<string | null>(null);
  nextAccount = signal<string | null>(null);
  nextInput = signal<string | null>(null);
  complete = computed(
    () =>
      !this.nextClient() &&
      !this.nextAccount() &&
      this.accounts().every((a) => this.names().has(a.client_id)),
  );
  names = computed(() => new Map(this.clients().map((c) => [c.id, fullname(c)])));
  totals = computed(() => summary(this.accounts()));
  scoped = computed(() => this.accounts().filter((a) => a.client_id === this.clientKey()));
  busy = signal(false);
  loading = signal(false);
  error = signal('');
  notice = signal('');
  draft = signal<Draft | null>(null);
  search = signal('');
  pending = signal(false);
  sort = signal(false);
  filter = signal('');
  sign = signal('');
  from = signal('');
  until = signal('');
  people = computed(() => {
    const q = this.search().toLocaleLowerCase().trim();
    const rows = this.clients().filter(
      (c) =>
        (fullname(c) + ' ' + (c.phone ?? '')).toLocaleLowerCase().includes(q) &&
        (!this.pending() || this.balance(c.id)),
    );
    if (this.sort()) rows.sort((a, b) => fullname(a).localeCompare(fullname(b), 'es'));
    return rows;
  });
  history = computed(() =>
    this.entries().filter((r) => {
      const when = day(r.created_at);
      return (
        (r.input_desc ?? '').toLowerCase().includes(this.filter().toLowerCase()) &&
        (!this.sign() || tone(cents(r.input_amount)) === this.sign()) &&
        (!this.from() || when >= this.from()) &&
        (!this.until() || (when && when <= this.until()))
      );
    }),
  );

  cents = cents;
  soles = soles;
  tone = tone;
  state = state;
  fullname = fullname;
  title = title;
  balance = (key: string) => this.totals().balances.get(key) ?? 0n;
  private reads = new Subscription();
  private inputs = new Subscription();
  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
    inject(Access)
      .ended.pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.stop();
        this.clients.set([]);
        this.accounts.set([]);
        this.entries.set([]);
        this.draft.set(null);
        this.owner.set(null);
        this.detail.set(null);
        this.total.set(0n);
      });
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe(() => {
      this.clientKey.set('');
      this.accountKey.set('');
      this.notice.set('');
      this.reload();
    });
  }
  stop() {
    this.reads.unsubscribe();
    this.inputs.unsubscribe();
  }
  fail = (e: unknown) => {
    this.error.set(this.ui.t(failure(e)));
    this.busy.set(false);
    this.loading.set(false);
  };
  reload(reopen?: Draft) {
    this.stop();
    this.clients.set([]);
    this.accounts.set([]);
    this.loading.set(false);
    this.nextInput.set(null);
    this.draft.set(null);
    this.reads = new Subscription();
    this.busy.set(true);
    this.error.set('');
    this.entries.set([]);
    this.owner.set(null);
    this.detail.set(null);
    const p = this.route.snapshot.paramMap,
      c = p.get('clientId'),
      a = p.get('accountId');
    try {
      this.reads.add(
        forkJoin({
          clients: this.api.batch('clients', client),
          accounts: this.api.batch('accounts', account),
          owner: c ? this.api.one('clients', c, client) : of(null),
          detail: a ? this.api.one('accounts', a, account) : of(null),
          balance: c ? this.api.balance(c) : of(0n),
          local: c ? this.api.batch('clients/' + id(c) + '/accounts', account) : of(null),
        }).subscribe({
          next: (data) => {
            const { clients, accounts, owner, detail, balance, local } = data;
            this.clients.set(merge(clients.rows, owner ? [owner] : []));
            this.nextClient.set(clients.next);
            this.accounts.set(merge(accounts.rows, detail ? [detail] : (local?.rows ?? [])));
            this.nextAccount.set(accounts.next);
            this.owner.set(owner);
            this.detail.set(detail);
            this.total.set(balance);
            if (c || detail) this.clientKey.set(c ?? detail?.client_id ?? '');
            if (a) this.accountKey.set(a);
            if (!this.names().has(this.clientKey()) && !detail) this.clientKey.set('');
            if (!this.scoped().some((x) => x.id === this.accountKey())) this.accountKey.set('');
            this.busy.set(false);
            if (this.clientKey()) this.loadHistory();
            if (reopen) this.draft.set(reopen);
          },
          error: this.fail,
        }),
      );
    } catch (e) {
      this.fail(e);
    }
  }
  more(kind: 'clients' | 'accounts') {
    if (this.busy()) return;
    this.error.set('');
    this.busy.set(true);
    const stream: import('rxjs').Observable<{ rows: Row[]; next: string | null }> =
      kind === 'clients'
        ? this.api.page('clients', client, this.nextClient())
        : this.api.page('accounts', account, this.nextAccount());
    this.reads.add(
      stream.subscribe({
        next: (p) => {
          if (kind === 'clients') {
            this.clients.update((x) => merge(x, p.rows as Client[]));
            this.nextClient.set(p.next);
          } else {
            this.accounts.update((x) => merge(x, p.rows as Account[]));
            this.nextAccount.set(p.next);
          }
          this.busy.set(false);
        },
        error: this.fail,
      }),
    );
  }
  select(key: string, isClient = false) {
    if (isClient) {
      this.clientKey.set(key);
      this.accountKey.set('');
    } else this.accountKey.set(key);
    this.loadHistory();
  }
  loadHistory(more = false) {
    this.inputs.unsubscribe();
    this.loading.set(false);
    this.error.set('');
    if (!more) {
      this.entries.set([]);
      this.nextInput.set(null);
    }
    const c = this.clientKey(),
      a = this.accountKey();
    if (!c) return;
    this.loading.set(true);
    this.inputs = this.api
      .page((a ? 'accounts/' + id(a) : 'clients/' + id(c)) + '/inputs', movement, this.nextInput())
      .subscribe({
        next: (p) => {
          this.entries.update((x) => merge(x, p.rows));
          this.nextInput.set(p.next);
          this.loading.set(false);
        },
        error: this.fail,
      });
  }
  open(
    kind: Kind = 'inputs',
    clientKey = this.clientKey(),
    accountKey = this.accountKey(),
    negative = false,
    item?: Row,
    remove = false,
  ) {
    this.notice.set('');
    if (kind !== 'clients' && !this.clients().length) {
      this.notice.set('Primero crea un cliente.');
      return;
    }
    this.draft.set({ kind, client: clientKey, account: accountKey, negative, item, remove });
  }
  inspect(row: Movement, remove = false) {
    this.loading.set(true);
    this.inputs.unsubscribe();
    this.inputs = this.api.one('inputs', row.id, movement).subscribe({
      next: (r) => {
        this.loading.set(false);
        const a = this.scoped().find((x) => x.id === r.account_id);
        if (!a || (this.accountKey() && this.accountKey() !== a.id)) {
          this.fail(Error());
          return;
        }
        this.open('inputs', a.client_id, a.id, false, r, remove);
      },
      error: this.fail,
    });
  }
  closeEditor(uncertain: boolean) {
    this.draft.set(null);
    if (uncertain) {
      this.notice.set(this.ui.t('uncertain'));
      this.reload();
    }
  }
  saved({ again, draft: d }: { again: boolean; draft: Draft }) {
    const previous = this.draft();
    this.draft.set(null);
    if (previous?.kind !== d.kind) {
      this.reload(d);
      return;
    }
    this.notice.set(d.remove ? 'Registro eliminado' : 'Cambios guardados');
    if (
      d.remove &&
      d.item &&
      ((d.kind === 'clients' && this.owner()) || (d.kind === 'accounts' && this.detail()))
    ) {
      void this.router.navigateByUrl(d.kind === 'clients' ? '/clientes' : '/clientes/' + d.client);
      return;
    }
    if (this.section === 'movimientos') {
      this.clientKey.set(d.client);
      this.accountKey.set(d.account);
    }
    this.reload(again ? d : undefined);
  }
}
