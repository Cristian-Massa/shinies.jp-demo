export interface Category {
	slug: string;
	name: string;
}

export interface ProductVariant {
	id: string;
	name: string;
	/** Precio en la moneda de la tienda (ver `CURRENCY` en config). */
	price: number;
	stock: number;
}

export interface ProductFeature {
	label: string;
	value: string;
}

export interface Product {
	id: string;
	slug: string;
	name: string;
	categorySlug: string;
	/** URL de la imagen; sin imagen se muestra un sustituto. */
	image?: string;
	description: string;
	features: ProductFeature[];
	/** Qué distingue a las variantes (idioma, estado, color…). */
	variantLabel: string;
	/** La primera es la variante por defecto (la que añaden las tarjetas). */
	variants: ProductVariant[];
}

export interface CategorySection {
	category: Category;
	products: Product[];
}

/** Resultado ligero para el autocompletado del buscador. */
export interface ProductSuggestion {
	id: string;
	slug: string;
	name: string;
	image?: string;
}

export interface CategoryWithCount extends Category {
	productCount: number;
}

export interface ProductFilters {
	query?: string;
	/** Slug de la categoría (viene de la ruta: /catalogo/[categoria]). */
	category?: string;
	minPrice?: number;
	maxPrice?: number;
}

export interface PriceBounds {
	min: number;
	max: number;
}
