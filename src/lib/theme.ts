/** Fondo de las imágenes (y de su sustituto) según la categoría del producto. */
const CATEGORY_TINTS: Record<string, string> = {
	sobres: '#cfe6fb',
	peluches: '#fff0b8',
	'cartas-sueltas': '#d7f0dc',
	accesorios: '#f6dbe4'
};

const DEFAULT_TINT = '#d7f0dc';

export function categoryTint(categorySlug: string): string {
	return CATEGORY_TINTS[categorySlug] ?? DEFAULT_TINT;
}
