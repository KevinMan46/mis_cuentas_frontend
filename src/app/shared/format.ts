export function identifier(raw: unknown) {
  if (typeof raw !== 'string' || !/^[-a-zA-Z0-9_]{1,128}$/.test(raw)) throw Error('Invalid ID');
  return raw;
}
export function minorUnits(decimal: string, scale: number) {
  if (!/^-?\d+(\.\d+)?$/.test(decimal) || !Number.isInteger(scale) || scale < 0 || scale > 20)
    throw RangeError();
  const [whole, part = ''] = decimal.split('.');
  if (part.length > scale) throw RangeError();
  return BigInt(whole + part.padEnd(scale, '0'));
}
export function display(locale: string) {
  return {
    date: (value: Date, timeZone: string) =>
      new Intl.DateTimeFormat(locale, { timeZone, dateStyle: 'medium', timeStyle: 'short' }).format(
        value,
      ),
    money: (amount: bigint, currency: string) =>
      new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount),
    number: (value: number | bigint | null) =>
      value === null ? '—' : new Intl.NumberFormat(locale).format(value),
    plural: (value: number) => new Intl.PluralRules(locale).select(value),
  };
}
