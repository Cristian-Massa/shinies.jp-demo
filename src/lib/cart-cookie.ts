import type { CartEntry } from '#lib/types/cart.ts';

export const CART_COOKIE = 'cart';

/** Máximo de líneas que se aceptan de la cookie (el contenido lo controla el cliente). */
const MAX_ENTRIES = 50;
const ENTRY_SEPARATOR = '|';
const FIELD_SEPARATOR = ':';

/** Formato compacto: `p01:jp:2|p09:center:1`. */
export function serializeCartEntries(entries: CartEntry[]): string {
	return entries
		.map((e) => [e.productId, e.variantId, e.quantity].join(FIELD_SEPARATOR))
		.join(ENTRY_SEPARATOR);
}

/** Interpreta la cookie descartando lo malformado. No valida contra el catálogo. */
export function parseCartEntries(value: string | undefined): CartEntry[] {
	if (!value) return [];
	return value
		.split(ENTRY_SEPARATOR)
		.slice(0, MAX_ENTRIES)
		.flatMap((raw) => {
			const [productId, variantId, quantityText] = raw.split(FIELD_SEPARATOR);
			const quantity = Number(quantityText);
			if (!productId || !variantId || !Number.isInteger(quantity) || quantity < 1) return [];
			return [{ productId, variantId, quantity }];
		});
}
