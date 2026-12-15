import { minorUnits, display } from '../../../shared/format';
export function cents(raw: string, kind: 'initial' | 'movement' | 'balance' = 'balance') {
  const text = raw.trim().replace(',', '.');
  if (!/^-?\d{1,40}(\.\d{1,2})?$/.test(text)) throw RangeError();
  const value = minorUnits(text, 2),
    abs = value < 0n ? -value : value;
  if (
    (kind === 'movement' && (!abs || abs > 99999999n)) ||
    (kind === 'initial' && abs > 9999999999n)
  )
    throw RangeError();
  return value;
}
export function decimal(n: bigint) {
  const a = n < 0n ? -n : n;
  return (n < 0n ? '-' : '') + a / 100n + '.' + String(a % 100n).padStart(2, '0');
}
export function soles(n: bigint, signed = false) {
  const a = n < 0n ? -n : n;
  return (
    (n < 0n ? '−' : signed && n > 0n ? '+' : '') +
    'S/ ' +
    (a / 100n).toLocaleString('es-PE') +
    '.' +
    decimal(a).slice(-2)
  );
}
export const state = (n: bigint) => (n > 0n ? 'Me debe' : n < 0n ? 'Le debo' : 'Sin pendientes');
export const tone = (n: bigint) => (n > 0n ? 'positive' : n < 0n ? 'negative' : 'neutral');
export const date = (v: string | null) =>
  v ? display('es-PE').date(new Date(v), 'America/Lima') : 'Sin fecha';
const dayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Lima' });
export const day = (v: string | null) => (v ? dayFormat.format(new Date(v)) : '');
