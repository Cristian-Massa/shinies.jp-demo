import { CURRENCY, LOCALE } from '#lib/config.ts';

// Sin decimales: los precios de la tienda son enteros ($ 1.490, no $ 1.490,00).
const formatter = new Intl.NumberFormat(LOCALE, {
	style: 'currency',
	currency: CURRENCY,
	maximumFractionDigits: 0
});

export function formatPrice(amount: number): string {
	return formatter.format(amount);
}
