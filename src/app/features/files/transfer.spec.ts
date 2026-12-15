import { TestBed } from '@angular/core/testing';
import { provideHttpClient, HttpEventType } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { Ui } from '../../shared/ui';
import { CONFIG } from '../../core/config';
import { Access } from '../../core/policy';
import { Files } from './files';
it('chunks uploads, validates previews and releases URLs on cancellation', async () => {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: Ui, useValue: { t: (k: string) => k } },
      { provide: CONFIG, useValue: { apis: [{ base: '/api' }] } },
      { provide: Access, useValue: { allows: () => true } },
    ],
  });
  const fixture = TestBed.createComponent(Files),
    c = fixture.componentInstance,
    http = TestBed.inject(HttpTestingController);
  fixture.detectChanges();
  const file = new File(['%PDF-1.7', new Uint8Array(270000)], 'bad/name.pdf', {
    type: 'application/pdf',
  });
  await c.upload(file);
  fixture.detectChanges();
  for (const i of [0, 1]) {
    const req = http.expectOne((r) => r.url.endsWith('/' + i));
    expect(req.request.params.get('filename')).toBe('file.pdf');
    req.flush(null);
  }
  fixture.detectChanges();
  expect(c.result()).toBeTruthy();
  Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: () => 'blob:test' });
  const revoke = vi.fn();
  Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revoke });
  c.download('123');
  const r = http.expectOne('/api/files/123');
  r.event({ type: HttpEventType.DownloadProgress, loaded: 10, total: 20 });
  expect(c.progress()).toBe(50);
  r.flush(file);
  await vi.waitFor(() => expect(c.url()).toBe('blob:test'));
  fixture.detectChanges();
  c.cancel();
  expect(revoke).toHaveBeenCalledWith('blob:test');
  c.download('../outside');
  expect(c.error()).toBe(true);
  await c.upload(new File(['bad'], 'bad.pdf', { type: 'application/pdf' }));
  expect(c.error()).toBe(true);
  c.download('456');
  const pending = http.expectOne('/api/files/456');
  c.cancel();
  expect(pending.cancelled).toBe(true);
  http.verify();
});
