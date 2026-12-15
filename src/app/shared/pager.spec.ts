import { TestBed } from '@angular/core/testing';
import { Pager, offset } from './pager';
import { Ui } from './ui';
it('prevents backwards navigation from the first page and emits a next page', () => {
  TestBed.configureTestingModule({
    providers: [{ provide: Ui, useValue: { t: (k: string) => k } }],
  });
  const fixture = TestBed.createComponent(Pager);
  fixture.componentRef.setInput('page', 1);
  fixture.componentRef.setInput('pages', 2);
  fixture.detectChanges();
  const [prev, next] = fixture.nativeElement.querySelectorAll('button');
  expect(prev.disabled).toBe(true);
  let page = 1;
  fixture.componentInstance.change.subscribe((n) => (page = n));
  next.click();
  expect(offset(page, 5)).toBe(5);
});
