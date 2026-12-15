import {
  ApplicationConfig,
  ErrorHandler,
  provideAppInitializer,
  inject,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  provideHttpClient,
  withInterceptors,
  withXsrfConfiguration,
  withNoXsrfProtection,
} from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { routes } from './app.routes';
import { Config, CONFIG } from './core/config';
import { transport } from './core/http';
import { Session } from './core/session';
export function configuration(c: Config): ApplicationConfig {
  return {
    providers: [
      { provide: CONFIG, useValue: c },
      provideBrowserGlobalErrorListeners(),
      provideRouter(routes),
      {
        provide: ErrorHandler,
        useFactory: () => {
          const router = inject(Router);
          return {
            handleError() {
              if (c.observability) performance.mark('client-error');
              if (router.url !== '/error') void router.navigateByUrl('/error');
            },
          };
        },
      },
      provideHttpClient(
        withInterceptors([transport]),
        ['bff', 'cookie'].includes(c.auth.profile)
          ? withXsrfConfiguration({ cookieName: 'XSRF-TOKEN', headerName: 'X-XSRF-TOKEN' })
          : withNoXsrfProtection(),
      ),
      provideAppInitializer(() => inject(Session).restore()),
    ],
  };
}
