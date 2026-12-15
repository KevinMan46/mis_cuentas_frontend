import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Ui } from '../../shared/ui';
import { Access } from '../../core/policy';
@Component({
  imports: [RouterLink],
  template: ` <section class="hero">
      <span class="badge"><i class="pi pi-check-circle"></i> {{ t('session') }}</span>
      <h1>{{ access.user()?.name }}</h1>
      <p>{{ ui.config.name }} · {{ t('space') }}</p>
    </section>
    <h2>{{ t('tools') }}</h2>
    @defer (on immediate) {
      <div class="cards">
        @for (f of features; track f) {
          <a class="panel flex items-center gap-4" [routerLink]="'/' + f"
            ><span class="tile"><i class="pi pi-folder"></i></span
            ><strong class="grow">{{ t(f) }}</strong
            ><i class="pi pi-arrow-up-right"></i
          ></a>
        } @empty {
          <p>{{ t('empty') }}</p>
        }
      </div>
    }`,
})
export class Home {
  ui = inject(Ui);
  t = this.ui.t;
  access = inject(Access);
  features = this.ui.config.features.filter((f) => this.access.allows({ permission: f + '.read' }));
}
