import type { ProductSuggestion } from '#lib/types/catalog.ts';

/** Cliente del endpoint de búsqueda; `signal` permite cancelar peticiones ya obsoletas. */
export async function fetchProductSuggestions(
	query: string,
	signal?: AbortSignal
): Promise<ProductSuggestion[]> {
	const params = new URLSearchParams({ q: query });
	const response = await fetch(`/api/productos/buscar?${params}`, { signal });
	if (!response.ok) throw new Error(`Búsqueda fallida (${response.status})`);
	return (await response.json()) as ProductSuggestion[];
}
