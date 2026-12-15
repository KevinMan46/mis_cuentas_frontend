import { FormControl } from '@angular/forms';
import { available, nonBlank } from './forms';
import { of, throwError } from 'rxjs';
it('debounces validation, cancels old values and reports network failures', async () => {
  vi.useFakeTimers();
  try {
    const check = vi.fn((name: string) =>
      name === 'error' ? throwError(() => Error()) : of(name === 'free'),
    );
    const field = new FormControl(' ', nonBlank, available(check));
    expect(field.hasError('required')).toBe(true);
    field.setValue('old');
    field.setValue('free');
    await vi.advanceTimersByTimeAsync(301);
    expect(field.valid).toBe(true);
    expect(check).toHaveBeenCalledTimes(1);
    field.setValue('used');
    await vi.advanceTimersByTimeAsync(301);
    expect(field.hasError('unavailable')).toBe(true);
    field.setValue('error');
    await vi.advanceTimersByTimeAsync(301);
    expect(field.hasError('verificationFailed')).toBe(true);
  } finally {
    vi.useRealTimers();
  }
});
