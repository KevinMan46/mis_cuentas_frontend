import { Component, inject, signal, computed, ElementRef, viewChild } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { Ui } from './shared/ui';
import { Access } from './core/policy';
import { Session } from './core/session';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './app.html',
})
export class App {
  ui = inject(Ui);
  t = this.ui.t;
  access = inject(Access);
  session = inject(Session);
  router = inject(Router);
  expanded = signal(false);
  collapsed = signal(false);
  main = viewChild.required<ElementRef>('main');
  page = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.router.url.split(/[?#]/)[0].slice(1).split('/')[0] || 'home'),
    ),
    { initialValue: 'home' },
  );
  links = computed(() =>
    this.ui.config.features.includes('ledger') &&
    this.access.allows({ permission: 'ledger:manage' })
      ? ['clientes', 'cuentas', 'movimientos', 'ajustes']
      : [],
  );
  constructor() {
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.expanded.set(false);
        this.main().nativeElement.focus();
      });
  }
  toggle() {
    if (matchMedia('(min-width: 960px)').matches) this.collapsed.update((x) => !x);
    else this.expanded.update((x) => !x);
  }
  async logout() {
    this.ui.notice.set('');
    const pending = this.session.logout().catch(() => this.ui.notice.set('endFailed'));
    await this.router.navigateByUrl('/login');
    await pending;
  }
}
