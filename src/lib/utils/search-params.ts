/** Número entero no negativo de la URL; `undefined` si falta o no es válido. */
export function parseNumberParam(params: URLSearchParams, key: string): number | undefined {
	const raw = params.get(key)?.trim();
	if (!raw) return undefined;
	const value = Number(raw);
	return Number.isFinite(value) && value >= 0 ? Math.round(value) : undefined;
}

/** Texto de la URL sin espacios sobrantes; cadena vacía si falta. */
export function parseTextParam(params: URLSearchParams, key: string, maxLength = 100): string {
	return (params.get(key) ?? '').trim().slice(0, maxLength);
}

/** Valores repetidos (`?a=1&a=2`) sin vacíos ni duplicados. */
export function parseListParam(params: URLSearchParams, key: string): string[] {
	return [
		...new Set(
			params
				.getAll(key)
				.map((v) => v.trim())
				.filter(Boolean)
		)
	];
}
