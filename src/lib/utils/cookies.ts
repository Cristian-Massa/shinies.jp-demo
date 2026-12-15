interface CookieOptions {
	/** Segundos de vida; 0 la borra. */
	maxAge?: number;
	path?: string;
	sameSite?: 'Lax' | 'Strict' | 'None';
}

/** Escribe una cookie desde el navegador (no `httpOnly`: la lee también el servidor). */
export function setCookie(
	name: string,
	value: string,
	{ maxAge = 60 * 60 * 24 * 30, path = '/', sameSite = 'Lax' }: CookieOptions = {}
): void {
	const secure = location.protocol === 'https:' ? '; Secure' : '';
	document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=${path}; SameSite=${sameSite}${secure}`;
}
