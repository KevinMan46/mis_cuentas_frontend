import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Ui } from '../shared/ui';
@Component({
  imports: [RouterLink],
  template: `<section class="panel text-center">
    <i class="pi pi-info-circle"></i>
    <h1>{{ t(key) }}</h1>
    <a routerLink="/">{{ t('home') }}</a>
  </section>`,
})
export class Status {
  t = inject(Ui).t;
  key = inject(ActivatedRoute).snapshot.data['key'];
}
