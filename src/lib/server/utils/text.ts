/** Minúsculas y sin tildes ni diacríticos, para comparar textos al buscar ("Peluché" → "peluche"). */
export function normalizeText(text: string): string {
	return text
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase()
		.trim();
}
