import { CART_COOKIE, parseCartEntries } from '#lib/cart-cookie.ts';
import { resolveCartLines } from '#lib/server/cart.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ cookies }) => ({
	cart: resolveCartLines(parseCartEntries(cookies.get(CART_COOKIE)))
});
