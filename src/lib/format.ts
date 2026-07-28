import { CurrencyFormatter, type CurrencyInfo } from '@cocartheadless/sdk';

const formatter = new CurrencyFormatter();

// CoCart returns prices as smallest-currency-unit integers serialized as
// strings (e.g. "4599" for $45.99), so they're parsed before formatting
// rather than displayed raw or divided by a hardcoded 100.
export function formatPrice(amount: number | string, currency: CurrencyInfo): string {
  const minorUnits = typeof amount === 'number' ? amount : parseInt(amount, 10);
  if (!Number.isFinite(minorUnits)) return '';
  return formatter.format(minorUnits, currency);
}
