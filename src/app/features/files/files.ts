import { Component, DestroyRef, inject, signal } from '@angular/core';
import { HttpClient, HttpEventType } from '@angular/common/http';
import { Subscription, from, concatMap, finalize, tap } from 'rxjs';
import { CONFIG, ensure } from '../../core/config';
import { Access } from '../../core/policy';
import { Ui } from '../../shared/ui';
import { identifier } from '../../shared/format';
const max = 5 * 1024 * 1024;
export async function validateFile(blob: Blob) {
  ensure(blob.size > 0 && blob.size <= max);
  const bytes = new Uint8Array(await blob.slice(0, 8).arrayBuffer());
  const magic: Record<string, number[]> = {
    'image/png': [137, 80, 78, 71, 13, 10, 26, 10],
    'image/jpeg': [255, 216, 255],
    'application/pdf': [37, 80, 68, 70, 45],
  };
  ensure(Object.hasOwn(magic, blob.type) && magic[blob.type].every((b, i) => bytes[i] === b));
  return { 'image/png': 'png', 'image/jpeg': 'jpg', 'application/pdf': 'pdf' }[blob.type];
}
@Component({
  template: `<h1>{{ t('files') }}</h1>
    <section class="panel grid gap-4">
      @if (access.allows({ permission: 'files.write' })) {
        <label
          >{{ t('upload') }} (PNG, JPG, PDF · 5 MiB)<input
            type="file"
            accept="image/png,image/jpeg,application/pdf"
            #pick
            (change)="upload(pick.files?.item(0))"
        /></label>
      }
      <label>ID<input #key maxlength="128" /></label
      ><button (click)="download(key.value)">{{ t('download') }}</button>
      @if (busy()) {
        <progress max="100" [value]="progress()" [attr.aria-label]="t('loading')"></progress
        ><button (click)="cancel()">{{ t('cancel') }}</button>
      }
      @if (error()) {
        <p role="alert">{{ t('bad') }}</p>
      }
      @if (result()) {
        <p role="status">ID · {{ result() }}</p>
      }
      @if (url()) {
        <a [href]="url()" [download]="filename">{{ t('download') }}</a>
        @if (filename.endsWith('.pdf')) {
          <a [href]="url()" target="_blank" rel="noopener noreferrer">{{ t('preview') }} PDF</a>
        } @else {
          <img [src]="url()" [alt]="t('preview')" />
        }
      }
    </section>`,
})
export class Files {
  t = inject(Ui).t;
  access = inject(Access);
  private http = inject(HttpClient);
  private base = inject(CONFIG).apis[0].base + '/files/';
  progress = signal(0);
  busy = signal(false);
  error = signal(false);
  url = signal('');
  result = signal('');
  filename = '';
  private task?: Subscription;
  private revision = 0;
  constructor() {
    inject(DestroyRef).onDestroy(() => this.cancel());
  }
  cancel() {
    this.revision++;
    this.task?.unsubscribe();
    if (this.url()) URL.revokeObjectURL(this.url());
    this.url.set('');
    this.progress.set(0);
    this.error.set(false);
    this.busy.set(false);
    this.result.set('');
  }
  async upload(file?: File | null) {
    this.cancel();
    const rev = this.revision;
    if (!file || !this.access.allows({ permission: 'files.write' })) return;
    try {
      const ext = await validateFile(file);
      if (rev !== this.revision) return;
      const id = crypto.randomUUID(),
        size = 262144,
        count = Math.ceil(file.size / size);
      this.busy.set(true);
      this.task = from(Array.from({ length: count }, (_, i) => i))
        .pipe(
          concatMap((i) =>
            this.http
              .put(this.base + id + '/' + i, file.slice(i * size, (i + 1) * size, file.type), {
                params: { count, filename: 'file.' + ext },
              })
              .pipe(tap(() => this.progress.set(((i + 1) * 100) / count))),
          ),
          finalize(() => this.busy.set(false)),
        )
        .subscribe({ error: () => this.error.set(true), complete: () => this.result.set(id) });
    } catch {
      this.error.set(true);
    }
  }
  download(id: string) {
    this.cancel();
    const rev = this.revision;
    try {
      const path = this.base + identifier(id);
      this.busy.set(true);
      this.task = this.http
        .get(path, { responseType: 'blob', observe: 'events', reportProgress: true })
        .pipe(
          tap((event) => {
            if (event.type === HttpEventType.DownloadProgress) {
              ensure(event.loaded <= max);
              this.progress.set((event.loaded * 100) / (event.total || max));
            }
            if (event.type === HttpEventType.Response && event.body) this.preview(event.body, rev);
          }),
          finalize(() => this.busy.set(false)),
        )
        .subscribe({ error: () => this.error.set(true) });
    } catch {
      this.error.set(true);
    }
  }
  private async preview(blob: Blob, rev: number) {
    try {
      const ext = await validateFile(blob);
      if (rev === this.revision) {
        this.filename = 'file.' + ext;
        this.url.set(URL.createObjectURL(blob));
      }
    } catch {
      this.error.set(true);
    }
  }
}
