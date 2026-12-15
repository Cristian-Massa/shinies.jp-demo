/** Si `href` corresponde a la página actual (la raíz solo coincide consigo misma). */
export function isCurrentPath(pathname: string, href: string): boolean {
	return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}
