import { error } from '@sveltejs/kit';
import {
	filterProducts,
	getCategoriesWithCount,
	getCategory,
	getPriceBounds
} from '#lib/server/catalog.ts';
import { clamp } from '#lib/utils/math.ts';
import { parseNumberParam, parseTextParam } from '#lib/utils/search-params.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params, url }) => {
	// La categoría es parte de la ruta (/catalogo/peluches); sin ella, todo el catálogo.
	const category = params.categoria ? getCategory(params.categoria) : undefined;
	if (params.categoria && !category) error(404, 'Categoría no encontrada');

	const bounds = getPriceBounds();
	const search = url.searchParams;
	const min = parseNumberParam(search, 'min');
	const max = parseNumberParam(search, 'max');
	const filters = {
		query: parseTextParam(search, 'q'),
		category: category?.slug,
		// Dentro de los límites del catálogo y con min ≤ max aunque la URL venga al revés.
		minPrice:
			min === undefined ? undefined : clamp(Math.min(min, max ?? min), bounds.min, bounds.max),
		maxPrice:
			max === undefined ? undefined : clamp(Math.max(max, min ?? max), bounds.min, bounds.max)
	};

	return {
		category,
		filters,
		bounds,
		categories: getCategoriesWithCount(),
		products: filterProducts(filters)
	};
};
