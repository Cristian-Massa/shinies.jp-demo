import { getProductById } from '#lib/server/catalog.ts';
import type { CartEntry, CartLine } from '#lib/types/cart.ts';

/**
 * Convierte las entradas de la cookie en líneas con datos del catálogo.
 * Descarta productos o variantes que ya no existen y ajusta cantidades al stock.
 */
export function resolveCartLines(entries: CartEntry[]): CartLine[] {
	const lines: CartLine[] = [];
	for (const entry of entries) {
		const product = getProductById(entry.productId);
		const variant = product?.variants.find((v) => v.id === entry.variantId);
		if (!product || !variant || variant.stock === 0) continue;
		if (lines.some((l) => l.productId === entry.productId && l.variantId === entry.variantId))
			continue;

		lines.push({
			productId: product.id,
			variantId: variant.id,
			quantity: Math.min(entry.quantity, variant.stock),
			slug: product.slug,
			name: product.name,
			variantLabel: product.variantLabel,
			variantName: variant.name,
			price: variant.price,
			stock: variant.stock,
			image: product.image
		});
	}
	return lines;
}
