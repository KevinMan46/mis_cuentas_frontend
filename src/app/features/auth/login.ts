import { nonBlank } from '../../shared/forms';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { Ui } from '../../shared/ui';
import { Session } from '../../core/session';
import { Access } from '../../core/policy';
import { problem } from '../../core/http';
@Component({
  imports: [ReactiveFormsModule],
  template: ` <section class="login">
    <div class="art" aria-hidden="true">
      <div class="orb"></div>
      <div class="gridlines"></div>
      <svg viewBox="0 0 500 500" fill="none">
        <defs>
          <linearGradient id="surface" x2="1" y2="1">
            <stop stop-color="white" stop-opacity=".56" />
            <stop offset=".85" stop-color="#abbbff" stop-opacity=".07" />
          </linearGradient>
        </defs>
        @for (y of [120, 60, 0, -60]; track y) {
          <path
            [attr.transform]="'translate(0 ' + y + ')'"
            d="M62 215 Q48 207 62 199 L231 110 Q250 100 269 110 L438 199 Q452 207 438 215 L269 304 Q250 314 231 304Z"
            fill="url(#surface)"
            stroke="#fff"
            stroke-opacity=".74"
          />
        }
      </svg>
      <div class="art-label">
        <i aria-hidden="true" class="pi pi-wallet"></i> {{ ui.config.name }}
      </div>
    </div>
    <form [formGroup]="form" (ngSubmit)="submit()" class="grid gap-5">
      <div>
        <h1>{{ ui.config.name }}</h1>
        @if (local) {
          <p>{{ t('intro') }}</p>
        }
      </div>
      @if (local) {
        <label
          >{{ t('username')
          }}<input maxlength="64" autocomplete="username" formControlName="username" required />
          @if (form.controls.username.touched && form.controls.username.invalid) {
            <small role="alert">{{ t('required') }}</small>
          }
        </label>
        <div>
          <label for="password">{{ t('password') }}</label>
          <div class="relative">
            <input
              maxlength="128"
              id="password"
              [type]="visible() ? 'text' : 'password'"
              autocomplete="current-password"
              formControlName="password"
              required
            />
            <button
              type="button"
              class="eye icon"
              (click)="visible.set(!visible())"
              [attr.aria-label]="t(visible() ? 'hide' : 'show')"
            >
              <i aria-hidden="true" [class]="visible() ? 'pi pi-eye-slash' : 'pi pi-eye'"></i>
            </button>
          </div>
          @if (form.controls.password.touched && form.controls.password.invalid) {
            <small role="alert">{{ t('required') }}</small>
          }
        </div>
      }
      @if (error()) {
        <p role="alert">{{ t(error()) }}</p>
      }
      <button class="primary" type="submit" [disabled]="pending()">
        {{ t(pending() ? 'loading' : 'login') }}
        <i aria-hidden="true" class="pi pi-arrow-right"></i>
      </button>
    </form>
  </section>`,
})
export class Login {
  ui = inject(Ui);
  t = this.ui.t;
  session = inject(Session);
  access = inject(Access);
  router = inject(Router);
  local = ['cookie', 'bearer'].includes(this.session.auth.profile);
  form = inject(NonNullableFormBuilder).group({
    username: ['', [nonBlank, Validators.pattern(/^[a-zA-Z0-9_.-]{1,64}$/)]],
    password: ['', Validators.required],
  });
  pending = signal(false);
  visible = signal(false);
  error = signal('');
  async submit() {
    if (this.pending()) return;
    if (this.local && this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.pending.set(true);
    this.error.set('');
    this.ui.notice.set('');
    try {
      await this.session.login(this.form.getRawValue());
      if (this.access.user()) await this.router.navigateByUrl('/');
    } catch (e) {
      this.access.clear();
      this.error.set(problem(e));
    } finally {
      this.pending.set(false);
      this.form.controls.password.reset();
    }
  }
}
