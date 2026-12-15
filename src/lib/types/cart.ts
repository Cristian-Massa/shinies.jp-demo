/** Lo único que se guarda en la cookie: qué producto, qué variante y cuántos. */
export interface CartEntry {
	productId: string;
	variantId: string;
	quantity: number;
}

/** Línea completa para mostrar; nombre, precio y stock vienen siempre del catálogo. */
export interface CartLine extends CartEntry {
	slug: string;
	name: string;
	variantLabel: string;
	variantName: string;
	price: number;
	stock: number;
	image?: string;
}
