import { Component, input, output, inject } from '@angular/core';
import { Ui } from './ui';
export function offset(page: number, size: number) {
  return (page - 1) * size;
}
@Component({
  selector: 'app-pager',
  template: `<div class="flex items-center justify-end gap-3 p-3">
    <button
      class="icon"
      [disabled]="page() <= 1"
      (click)="change.emit(page() - 1)"
      [attr.aria-label]="t('prev')"
    >
      <i class="pi pi-chevron-left"></i>
    </button>
    <span aria-live="polite">{{ page() }} / {{ pages() }}</span>
    <button
      class="icon"
      [disabled]="page() >= pages()"
      (click)="change.emit(page() + 1)"
      [attr.aria-label]="t('next')"
    >
      <i class="pi pi-chevron-right"></i>
    </button>
  </div>`,
})
export class Pager {
  page = input.required<number>();
  pages = input.required<number>();
  change = output<number>();
  t = inject(Ui).t;
}
