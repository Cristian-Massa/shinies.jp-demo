import { CURRENCY, LOCALE } from '#lib/config.ts';

const formatter = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: CURRENCY });

export function formatPrice(amount: number): string {
	return formatter.format(amount);
}
