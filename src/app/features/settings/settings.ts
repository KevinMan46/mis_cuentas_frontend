import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Ui } from '../../shared/ui';
import { Session } from '../../core/session';
import { Access } from '../../core/policy';
import { display } from '../../shared/format';
@Component({
  imports: [FormsModule],
  template: `<h1>Ajustes</h1>
    <section class="panel grid gap-4">
      <strong>{{ ui.config.name }} · {{ ui.config.version }}</strong>
      <p>Español · Lima</p>
      <label
        >Tema<select [(ngModel)]="ui.theme">
          @for (m of ['system', 'dark', 'light']; track m) {
            <option [value]="m">{{ ui.t(m) }}</option>
          }
        </select></label
      >
      @if (access.user(); as u) {
        <p>
          {{ u.name }} · Sesión activa hasta {{ format.date(newDate(u.expires), 'America/Lima') }}
        </p>
      }
      <p>Si recargas la página tendrás que iniciar sesión de nuevo.</p>
      <button class="primary" (click)="logout()">Cerrar sesión</button>
    </section>`,
})
export class Settings {
  ui = inject(Ui);
  access = inject(Access);
  session = inject(Session);
  router = inject(Router);
  format = display('es-PE');
  newDate = (n: number) => new Date(n);
  logout() {
    void this.session.logout().catch(() => this.ui.notice.set('endFailed'));
    void this.router.navigateByUrl('/login');
  }
}
