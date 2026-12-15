import { AsyncValidatorFn, ValidatorFn } from '@angular/forms';
import { Observable, catchError, map, of, switchMap, take, timer, timeout } from 'rxjs';
export const nonBlank: ValidatorFn = (control) =>
  typeof control.value === 'string' && control.value.trim() ? null : { required: true };
export function available(check: (value: string) => Observable<boolean>): AsyncValidatorFn {
  return (control) =>
    timer(300).pipe(
      switchMap(() => check(String(control.value).trim())),
      timeout(8000),
      take(1),
      map((ok) => (ok ? null : { unavailable: true })),
      catchError(() => of({ verificationFailed: true })),
    );
}
