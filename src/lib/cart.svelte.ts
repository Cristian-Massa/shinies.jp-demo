import { createContext } from 'svelte';
import { CART_COOKIE, serializeCartEntries } from '#lib/cart-cookie.ts';
import type { CartLine } from '#lib/types/cart.ts';
import type { Product, ProductVariant } from '#lib/types/catalog.ts';
import { setCookie } from '#lib/utils/cookies.ts';

export class Cart {
	lines = $state<CartLine[]>([]);
	/** Panel lateral del carrito abierto. */
	isOpen = $state(false);

	count = $derived(this.lines.reduce((total, line) => total + line.quantity, 0));
	total = $derived(this.lines.reduce((total, line) => total + line.price * line.quantity, 0));

	/** `initial` llega del servidor, que ya leyó la cookie y la validó contra el catálogo. */
	constructor(initial: CartLine[] = []) {
		this.lines = initial;
	}

	#find(productId: string, variantId: string): CartLine | undefined {
		return this.lines.find((l) => l.productId === productId && l.variantId === variantId);
	}

	quantityOf(productId: string, variantId: string): number {
		return this.#find(productId, variantId)?.quantity ?? 0;
	}

	/** Cuántas unidades más se pueden añadir sin superar el stock de la variante. */
	remaining(product: Product, variant: ProductVariant): number {
		return Math.max(0, variant.stock - this.quantityOf(product.id, variant.id));
	}

	add(product: Product, variant: ProductVariant = product.variants[0], quantity = 1): void {
		const amount = Math.min(quantity, this.remaining(product, variant));
		if (amount <= 0) return;

		const line = this.#find(product.id, variant.id);
		if (line) line.quantity += amount;
		else
			this.lines.push({
				productId: product.id,
				variantId: variant.id,
				quantity: amount,
				slug: product.slug,
				name: product.name,
				variantLabel: product.variantLabel,
				variantName: variant.name,
				price: variant.price,
				stock: variant.stock,
				image: product.image
			});
		this.#save();
	}

	/** Fija la cantidad de una línea (entre 1 y su stock); 0 o menos la quita. */
	setQuantity(line: CartLine, quantity: number): void {
		if (quantity <= 0) return this.remove(line);
		const target = this.#find(line.productId, line.variantId);
		if (!target) return;
		target.quantity = Math.min(quantity, target.stock);
		this.#save();
	}

	remove(line: CartLine): void {
		this.lines = this.lines.filter(
			(l) => !(l.productId === line.productId && l.variantId === line.variantId)
		);
		this.#save();
	}

	#save(): void {
		// Solo se guarda tras acciones del usuario, pero por si acaso no en SSR.
		if (typeof document !== 'undefined') setCookie(CART_COOKIE, serializeCartEntries(this.lines));
	}
}

// Contexto (no un módulo global) para que en SSR cada petición tenga su propio carrito.
export const [getCart, setCart] = createContext<Cart>();
