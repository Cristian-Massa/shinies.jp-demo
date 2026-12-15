<script lang="ts">
	import '@fontsource-variable/gluten';
	import '@fontsource/atkinson-hyperlegible/400.css';
	import '@fontsource/atkinson-hyperlegible/700.css';
	import '../app.css';
	import { untrack } from 'svelte';
	import favicon from '#lib/assets/favicon.svg';
	import { Cart, setCart } from '#lib/cart.svelte.ts';
	import { PageChrome, setChrome } from '#lib/chrome.svelte.ts';
	import CartDrawer from '#lib/components/CartDrawer.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import Navbar from '#lib/components/Navbar.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	// Solo el valor inicial: luego el carrito vive en el cliente y se guarda solo en la cookie.
	setCart(new Cart(untrack(() => data.cart)));
	setChrome(new PageChrome());
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<Navbar />

<main>
	{@render children()}
</main>

<Footer />

<CartDrawer />
