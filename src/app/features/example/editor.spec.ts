import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { Ui } from '../../shared/ui';
import { Access } from '../../core/policy';
import { Records } from './records';
it('renders a remote page, validates edits, saves and removes selected items', () => {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: Ui, useValue: { config: { apis: [{ base: '/api' }] }, t: (k: string) => k } },
      { provide: Access, useValue: { allows: () => true } },
    ],
  });
  const fixture = TestBed.createComponent(Records),
    c = fixture.componentInstance,
    http = TestBed.inject(HttpTestingController);
  const row = { id: '1', name: 'First' };
  function load() {
    fixture.detectChanges();
    const req = http.expectOne((r) => r.url === '/api/items' && r.method === 'GET');
    expect(req.request.params.get('limit')).toBe('5');
    req.flush({ items: [row], total: 6 });
    fixture.detectChanges();
  }
  load();
  const el = fixture.nativeElement;
  expect(el.textContent).toContain('First');
  expect(c.pages()).toBe(2);
  const dialog = el.querySelector('dialog');
  dialog.showModal = () => (dialog.open = true);
  dialog.close = () => (dialog.open = false);
  el.querySelector('input[type=checkbox]').click();
  expect(c.selected()).toEqual(['1']);
  c.toggle('1');
  el.querySelector('button[aria-label=column]').click();
  fixture.detectChanges();
  el.querySelector('button.primary').click();
  c.save();
  fixture.detectChanges();
  expect(el.querySelector('[role=alert]').textContent).toContain('limit');
  c.form.setValue({ name: 'New' });
  c.save();
  c.save();
  http.expectOne('/api/items').flush(row);
  load();
  el.querySelector('tbody button').click();
  fixture.detectChanges();
  c.save();
  http.expectOne('/api/items/1').flush(null, { status: 409, statusText: 'Conflict' });
  load();
  expect(c.error()).toBe('conflict');
  el.querySelector('dialog button[type=button]').click();
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
  el.querySelectorAll('tbody button')[1].click();
  http.expectOne('/api/items/1').flush(null);
  load();
  confirm.mockRestore();
  el.querySelector('app-pager button[aria-label=next]').click();
  fixture.detectChanges();
  http
    .expectOne((r) => r.params.get('page') === '2')
    .flush(null, { status: 503, statusText: 'Unavailable' });
  fixture.detectChanges();
  expect(el.textContent).toContain('unavailable');
  http.verify();
});
