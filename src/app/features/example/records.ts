import { nonBlank } from '../../shared/forms';
import {
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
  DestroyRef,
} from '@angular/core';
import { ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { takeUntilDestroyed, toSignal, toObservable } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import {
  map,
  of,
  catchError,
  switchMap,
  startWith,
  debounceTime,
  distinctUntilChanged,
  from,
  concatMap,
  finalize,
} from 'rxjs';

import { Pager } from '../../shared/pager';
import { Ui } from '../../shared/ui';
import { identifier } from '../../shared/format';
import { Access } from '../../core/policy';
import { ensure } from '../../core/config';
import { problem } from '../../core/http';
import type { components } from '../../generated/api';
type Item = components['schemas']['Item'];
type Page = components['schemas']['Page'];
export function parsePage(data: unknown) {
  const p = data as Page;
  ensure(
    Number.isSafeInteger(p.total) &&
      p.total >= 0 &&
      Array.isArray(p.items) &&
      p.items.length <= p.total,
  );
  for (const item of p.items) {
    identifier(item.id);
    ensure(typeof item.name === 'string' && item.name.trim() && item.name.length <= 80);
  }
  return p;
}
@Component({ imports: [ReactiveFormsModule, Pager], templateUrl: './records.html' })
export class Records {
  private ui = inject(Ui);
  t = this.ui.t;
  private http = inject(HttpClient);
  private url = this.ui.config.apis[0].base + '/items';
  private destroy = inject(DestroyRef);
  private builder = inject(NonNullableFormBuilder);
  private access = inject(Access);
  write = computed(() => this.access.allows({ permission: 'example.write' }));
  search = this.builder.control('');
  private filter = toSignal(
    this.search.valueChanges.pipe(
      debounceTime(250),
      distinctUntilChanged(),
      map((value) => {
        this.go(1);
        return value.trim();
      }),
    ),
    { initialValue: '' },
  );
  page = signal(1);
  sort = signal('asc');
  version = signal(0);
  selected = signal<string[]>([]);
  showId = signal(false);
  private query = computed(() => ({
    page: this.page(),
    filter: this.filter(),
    sort: this.sort(),
    limit: 5,
  }));
  state = toSignal(
    toObservable(computed(() => ({ params: this.query(), version: this.version() }))).pipe(
      switchMap(({ params }) =>
        this.http.get<unknown>(this.url, { params }).pipe(
          map((data) => ({ status: 'ready', data: parsePage(data), error: '' })),
          startWith({ status: 'loading', data: null, error: '' }),
          catchError((e) => of({ status: 'failed', data: null, error: problem(e) })),
        ),
      ),
    ),
  );
  pages = computed(() => Math.max(1, Math.ceil((this.state()?.data?.total ?? 0) / 5)));
  form = this.builder.group({
    name: ['', [nonBlank, Validators.maxLength(80)]],
  });
  dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  current?: Item;
  busy = signal(false);
  notice = signal('');
  error = signal('');
  go(page: number) {
    this.selected.set([]);
    this.page.set(page);
  }
  toggle(id: string) {
    this.selected.update((set) => (set.includes(id) ? set.filter((i) => i !== id) : [...set, id]));
  }
  edit(item?: Item) {
    this.current = item;
    this.form.reset({ name: item?.name ?? '' });
    this.error.set('');
    this.dialog().nativeElement.showModal();
  }
  leave() {
    return !this.form.dirty || confirm(this.t('dirty'));
  }
  cancel() {
    if (!this.busy() && this.leave()) {
      this.form.reset();
      this.dialog().nativeElement.close();
    }
  }
  save() {
    if (this.form.invalid || this.form.pending) {
      this.form.markAllAsTouched();
      return;
    }
    const body: components['schemas']['Input'] = { name: this.form.controls.name.value.trim() };
    this.perform(
      this.current
        ? this.http.put(this.url + '/' + this.current.id, body)
        : this.http.post(this.url, body),
    );
  }
  remove(ids: string[]) {
    if (ids.length && confirm(this.t('confirm')))
      this.perform(
        from(ids).pipe(concatMap((id) => this.http.delete(this.url + '/' + identifier(id)))),
      );
  }
  private perform(action: import('rxjs').Observable<unknown>) {
    if (this.busy() || !this.write()) return;
    this.busy.set(true);
    this.error.set('');
    this.notice.set('');
    action
      .pipe(
        takeUntilDestroyed(this.destroy),
        finalize(() => this.busy.set(false)),
      )
      .subscribe({
        complete: () => {
          if (this.destroy.destroyed) return;
          this.form.reset();
          this.dialog().nativeElement.close();
          this.notice.set('saved');
          this.go(1);
          this.version.update((x) => x + 1);
        },
        error: (e) => {
          this.error.set(problem(e));
          this.selected.set([]);
          this.version.update((x) => x + 1);
        },
      });
  }
}
