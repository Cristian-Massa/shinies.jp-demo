import { json } from '@sveltejs/kit';
import { searchProducts } from '#lib/server/catalog.ts';
import type { RequestHandler } from './$types';

const MIN_QUERY_LENGTH = 2;
const MAX_RESULTS = 20;

export const GET: RequestHandler = ({ url }) => {
	const query = url.searchParams.get('q')?.trim() ?? '';
	if (query.length < MIN_QUERY_LENGTH) return json([]);
	return json(searchProducts(query, MAX_RESULTS));
};
