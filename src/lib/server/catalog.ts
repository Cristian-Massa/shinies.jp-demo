import type {
	Category,
	CategorySection,
	CategoryWithCount,
	PriceBounds,
	ProductFilters,
	Product,
	ProductFeature,
	ProductSuggestion,
	ProductVariant
} from '#lib/types/catalog.ts';
import { normalizeText } from '#lib/server/utils/text.ts';
import { resizeImageUrl, unsplashImage } from '#lib/utils/images.ts';

// Catálogo de DEMO: sustituir por la fuente real (base de datos, CMS, API…).
// Las imágenes se enlazan desde Unsplash (licencia Unsplash) y son ilustrativas:
// no corresponden al producto exacto. En producción usar fotos propias o del distribuidor.
// Créditos (unsplash.com/photos/…): Branden Skeli, Patrick Von, Akin Cakiner, Declan Sun,
// Giorgio Trovato, Halfcut Pokemon, Thimo Pedersen, Erik Mclean, Alex de Koning,
// Steven Cordes, Emre Turkan, Gian Paul Guinto.

const categories: Category[] = [
	{ slug: 'sobres', name: 'Sobres' },
	{ slug: 'peluches', name: 'Peluches' },
	{ slug: 'cartas-sueltas', name: 'Cartas sueltas' },
	{ slug: 'accesorios', name: 'Accesorios' }
];

/** Datos base de cada producto; variantes, descripción y características se derivan por categoría. */
interface ProductSeed {
	id: string;
	slug: string;
	name: string;
	categorySlug: string;
	price: number;
	stock: number;
	image?: string;
}

const seeds: ProductSeed[] = [
	// Sobres
	{
		id: 'p01',
		slug: 'sobre-expansion-jp',
		name: 'Sobre de expansión japonés',
		categorySlug: 'sobres',
		price: 190,
		stock: 40,
		image: unsplashImage('1647893977168-6316f6c9ae44')
	},
	{
		id: 'p02',
		slug: 'sobre-set-especial-jp',
		name: 'Sobre de set especial japonés',
		categorySlug: 'sobres',
		price: 290,
		stock: 12,
		image: unsplashImage('1640271215810-ce65ba65ef0b')
	},
	{
		id: 'p03',
		slug: 'pack-5-sobres-surtidos',
		name: 'Pack de 5 sobres surtidos',
		categorySlug: 'sobres',
		price: 790,
		stock: 3,
		image: unsplashImage('1647892591880-58c55fd726d8')
	},
	{
		id: 'p04',
		slug: 'sobre-expansion-anterior-jp',
		name: 'Sobre de la expansión anterior',
		categorySlug: 'sobres',
		price: 190,
		stock: 25,
		image: unsplashImage('1647893977173-59619da505d9')
	},
	{
		id: 'p05',
		slug: 'sobre-promo-jp',
		name: 'Sobre promocional',
		categorySlug: 'sobres',
		price: 190,
		stock: 0,
		image: unsplashImage('1632459250831-6ff93bd11e02')
	},
	{
		id: 'p06',
		slug: 'pack-10-sobres-surtidos',
		name: 'Pack de 10 sobres surtidos',
		categorySlug: 'sobres',
		price: 1590,
		stock: 5,
		image: unsplashImage('1613771404784-3a5686aa2be3')
	},

	// Peluches
	{
		id: 'p07',
		slug: 'peluches-umbreon-espeon',
		name: 'Peluches de Umbreon y Espeon',
		categorySlug: 'peluches',
		price: 1090,
		stock: 6,
		image: unsplashImage('1775410631978-e80a29ae9e23')
	},
	{
		id: 'p08',
		slug: 'peluche-mediano',
		name: 'Peluche mediano (30 cm)',
		categorySlug: 'peluches',
		price: 890,
		stock: 10,
		image: unsplashImage('1643725173053-ed68676f1878')
	},
	{
		id: 'p09',
		slug: 'peluche-grande',
		name: 'Peluche grande (45 cm)',
		categorySlug: 'peluches',
		price: 1490,
		stock: 2,
		image: unsplashImage('1698968411588-d2dd92496ac0')
	},
	{
		id: 'p10',
		slug: 'pack-3-peluches',
		name: 'Pack de 3 peluches pequeños',
		categorySlug: 'peluches',
		price: 1290,
		stock: 8,
		image: unsplashImage('1708032563896-06d7a8aef4e5')
	},
	{
		id: 'p11',
		slug: 'lote-peluches-surtidos',
		name: 'Lote de peluches surtidos',
		categorySlug: 'peluches',
		price: 2590,
		stock: 1,
		image: unsplashImage('1711830000433-c77fb98f3fec')
	},
	{
		id: 'p12',
		slug: 'peluche-regalo-con-cartas',
		name: 'Pack regalo: peluche y cartas',
		categorySlug: 'peluches',
		price: 1190,
		stock: 0,
		image: unsplashImage('1781232815711-1c1d9ec1ca44')
	},

	// Cartas sueltas
	{
		id: 'p13',
		slug: 'carta-ilustracion-especial',
		name: 'Carta de ilustración especial',
		categorySlug: 'cartas-sueltas',
		price: 1990,
		stock: 2,
		image: unsplashImage('1781275370961-0bf285c4c3ce')
	},
	{
		id: 'p14',
		slug: 'carta-holo-rara',
		name: 'Carta holo rara',
		categorySlug: 'cartas-sueltas',
		price: 590,
		stock: 1,
		image: unsplashImage('1611931960487-4932667079f1')
	},
	{
		id: 'p15',
		slug: 'lote-3-cartas-holo',
		name: 'Lote de 3 cartas holo',
		categorySlug: 'cartas-sueltas',
		price: 690,
		stock: 7,
		image: unsplashImage('1632459250847-34c071ec11d4')
	},
	{
		id: 'p16',
		slug: 'carta-promo-jp',
		name: 'Carta promocional japonesa',
		categorySlug: 'cartas-sueltas',
		price: 490,
		stock: 4,
		image: unsplashImage('1620939959698-859142b0bb9e')
	},
	{
		id: 'p17',
		slug: 'carta-arte-completo',
		name: 'Carta de arte completo',
		categorySlug: 'cartas-sueltas',
		price: 1390,
		stock: 1,
		image: unsplashImage('1616196334218-caffdc9b2317')
	},
	{
		id: 'p18',
		slug: 'lote-50-comunes',
		name: 'Lote de 50 cartas comunes',
		categorySlug: 'cartas-sueltas',
		price: 390,
		stock: 20,
		image: unsplashImage('1672759043716-620e810abac8')
	},

	// Accesorios (sin foto en Unsplash para fundas y toploaders: usan el sustituto)
	{
		id: 'p19',
		slug: 'set-pogs-slammers',
		name: 'Set de pogs y slammers',
		categorySlug: 'accesorios',
		price: 390,
		stock: 15,
		image: unsplashImage('1785053653510-139ca8a66ede')
	},
	{
		id: 'p20',
		slug: 'bola-exhibicion',
		name: 'Bola de exhibición para mesa',
		categorySlug: 'accesorios',
		price: 590,
		stock: 9,
		image: unsplashImage('1613771404721-1f92d799e49f')
	},
	{
		id: 'p21',
		slug: 'camara-instantanea-edicion-especial',
		name: 'Cámara instantánea edición especial',
		categorySlug: 'accesorios',
		price: 3790,
		stock: 3,
		image: unsplashImage('1792635926140-46af676b2402')
	},
	{
		id: 'p22',
		slug: 'vitrina-exhibicion',
		name: 'Vitrina de exhibición',
		categorySlug: 'accesorios',
		price: 3190,
		stock: 2,
		image: unsplashImage('1786919096418-42973094a74d')
	},
	{
		id: 'p23',
		slug: 'fundas-mate-64',
		name: 'Fundas mate (64 unidades)',
		categorySlug: 'accesorios',
		price: 290,
		stock: 30
	},
	{
		id: 'p24',
		slug: 'toploaders-25',
		name: 'Toploaders rígidos (25 unidades)',
		categorySlug: 'accesorios',
		price: 290,
		stock: 18
	}
];

interface CategoryTemplate {
	variantLabel: string;
	/** `priceFactor` sobre el precio base; `stockShare` es la parte del stock base. */
	variants: { id: string; name: string; priceFactor: number; stockShare: number }[];
	description: (name: string) => string;
	features: ProductFeature[];
}

const IMPORT_FEATURE: ProductFeature = { label: 'Procedencia', value: 'Importado desde Japón' };

const TEMPLATES: Record<string, CategoryTemplate> = {
	sobres: {
		variantLabel: 'Idioma',
		variants: [
			{ id: 'jp', name: 'Japonés', priceFactor: 1, stockShare: 0.7 },
			{ id: 'kr', name: 'Coreano', priceFactor: 0.9, stockShare: 0.3 }
		],
		description: (name) =>
			`${name}, sellado de fábrica. Cada sobre trae 5 cartas al azar, con opción de holo, rara de ilustración o secreta. Sin abrir ni pesar: lo que sale es pura suerte.`,
		features: [
			{ label: 'Cartas por sobre', value: '5' },
			{ label: 'Estado', value: 'Sellado de fábrica' },
			IMPORT_FEATURE,
			{ label: 'Envío', value: 'Protegido en caja rígida' }
		]
	},
	peluches: {
		variantLabel: 'Edición',
		variants: [
			{ id: 'estandar', name: 'Estándar', priceFactor: 1, stockShare: 0.7 },
			{ id: 'center', name: 'Pokémon Center', priceFactor: 1.35, stockShare: 0.3 }
		],
		description: (name) =>
			`${name} de felpa suave, con ojos bordados y costuras reforzadas. Igual de bien en una repisa que en un abrazo. La edición Pokémon Center trae etiqueta original.`,
		features: [
			{ label: 'Material', value: 'Felpa de poliéster' },
			{ label: 'Relleno', value: 'Fibra hipoalergénica' },
			{ label: 'Cuidado', value: 'Lavar a mano en agua fría' },
			{ label: 'Edad recomendada', value: 'Desde 3 años' },
			IMPORT_FEATURE
		]
	},
	'cartas-sueltas': {
		variantLabel: 'Estado',
		variants: [
			{ id: 'nm', name: 'Near Mint', priceFactor: 1, stockShare: 0.5 },
			{ id: 'ex', name: 'Excelente', priceFactor: 0.8, stockShare: 0.3 },
			{ id: 'jugada', name: 'Jugada', priceFactor: 0.6, stockShare: 0.2 }
		],
		description: (name) =>
			`${name} en japonés, revisada a mano antes del envío. El estado indica el desgaste: Near Mint es como recién salida del sobre; Jugada puede tener marcas en bordes y esquinas.`,
		features: [
			{ label: 'Idioma', value: 'Japonés' },
			{ label: 'Revisión', value: 'Inspeccionada a mano' },
			{ label: 'Envío', value: 'En funda y toploader' },
			{ label: 'Autenticidad', value: 'Garantizada' }
		]
	},
	accesorios: {
		variantLabel: 'Color',
		variants: [
			{ id: 'verde', name: 'Verde', priceFactor: 1, stockShare: 0.4 },
			{ id: 'negro', name: 'Negro', priceFactor: 1, stockShare: 0.4 },
			{ id: 'blanco', name: 'Blanco', priceFactor: 1, stockShare: 0.2 }
		],
		description: (name) =>
			`${name} para guardar, proteger o lucir tu colección. Lo revisamos antes de enviarlo para que llegue sin rayones ni golpes.`,
		features: [
			IMPORT_FEATURE,
			{ label: 'Revisión', value: 'Inspeccionado antes del envío' },
			{ label: 'Envío', value: 'Embalaje acolchado' }
		]
	}
};

/** Precio "redondo" en pesos uruguayos, a la decena: 171 → 170, 1066 → 1070. */
function roundPrice(price: number): number {
	return Math.round(price / 10) * 10;
}

function buildProduct(seed: ProductSeed): Product {
	const template = TEMPLATES[seed.categorySlug];
	const [first, ...rest] = template.variants;
	const others: ProductVariant[] = rest.map((v) => ({
		id: v.id,
		name: v.name,
		price: roundPrice(seed.price * v.priceFactor),
		stock: Math.floor(seed.stock * v.stockShare)
	}));
	// La variante por defecto mantiene el precio base y se queda con el resto del stock.
	const defaultVariant: ProductVariant = {
		id: first.id,
		name: first.name,
		price: seed.price,
		stock: seed.stock - others.reduce((sum, v) => sum + v.stock, 0)
	};

	return {
		id: seed.id,
		slug: seed.slug,
		name: seed.name,
		categorySlug: seed.categorySlug,
		image: seed.image,
		description: template.description(seed.name),
		features: template.features,
		variantLabel: template.variantLabel,
		variants: [defaultVariant, ...others]
	};
}

const products: Product[] = seeds.map(buildProduct);

export function getProductBySlug(slug: string): Product | undefined {
	return products.find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
	return products.find((p) => p.id === id);
}

export function getCategory(slug: string): Category | undefined {
	return categories.find((c) => c.slug === slug);
}

/** Otros productos de la misma categoría. */
export function getSimilarProducts(product: Product, limit = 8): Product[] {
	return products
		.filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
		.slice(0, limit);
}

export function getCatalog(): { categories: Category[]; products: Product[] } {
	return { categories, products };
}

/** Filas de la portada: cada categoría con sus productos, sin categorías vacías. */
export function getCategorySections({
	maxCategories = 4,
	productsPerCategory = 12
} = {}): CategorySection[] {
	return categories
		.map((category) => ({
			category,
			products: products
				.filter((p) => p.categorySlug === category.slug)
				.slice(0, productsPerCategory)
		}))
		.filter((section) => section.products.length > 0)
		.slice(0, maxCategories);
}

/**
 * Productos cuyo nombre o categoría contienen todas las palabras de la búsqueda
 * (sin distinguir mayúsculas ni tildes). Primero los que empiezan por la búsqueda.
 */
export function searchProducts(query: string, limit = 20): ProductSuggestion[] {
	const terms = normalizeText(query).split(/\s+/).filter(Boolean);
	if (terms.length === 0) return [];

	const categoryNames = new Map(categories.map((c) => [c.slug, normalizeText(c.name)]));
	const normalizedQuery = terms.join(' ');

	return products
		.map((product) => {
			const name = normalizeText(product.name);
			const haystack = `${name} ${categoryNames.get(product.categorySlug) ?? ''}`;
			return { product, name, matches: terms.every((term) => haystack.includes(term)) };
		})
		.filter((entry) => entry.matches)
		.sort(
			(a, b) =>
				Number(b.name.startsWith(normalizedQuery)) - Number(a.name.startsWith(normalizedQuery))
		)
		.slice(0, limit)
		.map(({ product: { id, slug, name, image } }) => ({
			id,
			slug,
			name,
			// Miniatura: se muestra a 48 px, se pide al doble para pantallas de alta densidad.
			image: image && resizeImageUrl(image, 96, 96)
		}));
}

/** Precio que se muestra y se filtra: el de la variante por defecto. */
function listPrice(product: Product): number {
	return product.variants[0].price;
}

export function getCategoriesWithCount(): CategoryWithCount[] {
	return categories.map((category) => ({
		...category,
		productCount: products.filter((p) => p.categorySlug === category.slug).length
	}));
}

/** Precio mínimo y máximo del catálogo, para los límites del filtro. */
export function getPriceBounds(): PriceBounds {
	const prices = products.map(listPrice);
	return { min: Math.min(...prices), max: Math.max(...prices) };
}

/** Catálogo filtrado por nombre (sin tildes ni mayúsculas), categorías y rango de precio. */
export function filterProducts({
	query = '',
	category,
	minPrice,
	maxPrice
}: ProductFilters): Product[] {
	const terms = normalizeText(query).split(/\s+/).filter(Boolean);
	return products.filter((product) => {
		const price = listPrice(product);
		if (category && product.categorySlug !== category) return false;
		if (minPrice !== undefined && price < minPrice) return false;
		if (maxPrice !== undefined && price > maxPrice) return false;
		const name = normalizeText(product.name);
		return terms.every((term) => name.includes(term));
	});
}
