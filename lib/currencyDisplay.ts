import { getCurrency } from '@/shared/constants/currencies';

/** Symbol shown before amounts in forms and invoice preview (matches currency dropdown). */
export function getCurrencySymbol(currencyCode: string): string {
  const code = currencyCode?.trim().toUpperCase() ?? '';
  return getCurrency(code)?.symbol ?? `${code || '?'} `;
}
