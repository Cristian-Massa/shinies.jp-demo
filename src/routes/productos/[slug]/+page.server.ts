import { error } from '@sveltejs/kit';
import { getCategory, getProductBySlug, getSimilarProducts } from '#lib/server/catalog.ts';
import { resizeImageUrl } from '#lib/utils/images.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	const product = getProductBySlug(params.slug);
	if (!product) error(404, 'Producto no encontrado');

	const category = getCategory(product.categorySlug);
	if (!category) error(404, 'Producto no encontrado');

	return {
		product,
		category,
		// Versión grande para el visor (la de las tarjetas es de 600 px).
		zoomImage: product.image && resizeImageUrl(product.image, 1600, 1200),
		similar: getSimilarProducts(product)
	};
};
