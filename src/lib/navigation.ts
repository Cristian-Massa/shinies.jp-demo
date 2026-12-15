export interface NavLink {
	href: string;
	label: string;
}

/** Enlaces principales: los usa el navbar y la columna "Enlaces" del footer. */
export const NAV_LINKS: NavLink[] = [
	{ href: '/', label: 'Inicio' },
	{ href: '/catalogo', label: 'Productos' },
	{ href: '/nosotros', label: 'Nosotros' }
];

export const LEGAL_LINKS: NavLink[] = [
	{ href: '/legal/aviso-legal', label: 'Aviso legal' },
	{ href: '/legal/terminos', label: 'Términos y condiciones' },
	{ href: '/legal/privacidad', label: 'Política de privacidad' },
	{ href: '/legal/cookies', label: 'Política de cookies' }
];

/** Acceso del equipo de la tienda (no hay cuentas de clientes). */
export const STAFF_LINKS = {
	login: '/login'
} as const;
