interface UnsplashOptions {
	width?: number;
	height?: number;
	quality?: number;
}

/**
 * URL enlazada (hotlink) de una foto de Unsplash, recortada y comprimida por su CDN.
 * `photoId` es el identificador de images.unsplash.com sin el prefijo `photo-`.
 */
export function unsplashImage(
	photoId: string,
	{ width = 600, height = 450, quality = 75 }: UnsplashOptions = {}
): string {
	const params = new URLSearchParams({
		w: String(width),
		h: String(height),
		fit: 'crop',
		auto: 'format',
		q: String(quality)
	});
	return `https://images.unsplash.com/photo-${photoId}?${params}`;
}

/**
 * Misma imagen a otro tamaño cuando la CDN lo permite (Unsplash redimensiona por parámetros).
 * Otras URLs se devuelven tal cual.
 */
export function resizeImageUrl(url: string, width: number, height: number): string {
	const parsed = new URL(url);
	if (parsed.hostname !== 'images.unsplash.com') return url;
	parsed.searchParams.set('w', String(width));
	parsed.searchParams.set('h', String(height));
	parsed.searchParams.set('fit', 'crop');
	return parsed.toString();
}
