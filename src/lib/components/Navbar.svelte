<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import Button from './Button.svelte';
	import UserMenu from './UserMenu.svelte';
	import { getCart } from '#lib/cart.svelte.ts';
	import { getChrome } from '#lib/chrome.svelte.ts';
	import { STORE_NAME } from '#lib/config.ts';
	import { NAV_LINKS } from '#lib/navigation.ts';
	import { clickOutside } from '#lib/utils/attachments.ts';
	import { isCurrentPath } from '#lib/utils/paths.ts';

	let menuOpen = $state(false);
	const cart = getCart();

	// En páginas con hero el navbar entra junto al buscador; en el resto está siempre visible.
	const chrome = getChrome();
	let reveal = $derived(page.data.navbarFollowsHero ? chrome.heroReveal : 1);
	let hidden = $derived(reveal < 0.5);
	const linksId = $props.id();

	// Al navegar se cierra el menú móvil.
	$effect(() => {
		void page.url.pathname;
		menuOpen = false;
	});

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && menuOpen) menuOpen = false;
	}
</script>

<svelte:window onkeydown={onKeydown} />

<header class="navbar-wrap" style:--reveal={reveal} inert={hidden}>
	<nav class="navbar" aria-label="Principal" {@attach clickOutside(() => (menuOpen = false))}>
		<a class="brand" href={resolve('/')}>{STORE_NAME}</a>

		<ul id={linksId} class="links" class:open={menuOpen}>
			{#each NAV_LINKS as link (link.href)}
				{@const current = isCurrentPath(page.url.pathname, link.href) ? 'page' : undefined}
				<li>
					<!-- Rutas definidas como datos (algunas aún no existen): no pasan por resolve(). -->
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<a href={link.href} aria-current={current}>{link.label}</a>
				</li>
			{/each}
		</ul>

		<div class="end">
			<Button
				variant="secondary"
				class="cart-button"
				aria-haspopup="dialog"
				onclick={() => (cart.isOpen = true)}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M5 8h14l-1.2 11.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9z" />
					<path d="M9 10V7a3 3 0 0 1 6 0v3" />
				</svg>
				<span class="visually-hidden">
					Carrito, {cart.count === 1 ? '1 producto' : `${cart.count} productos`}
				</span>
				{#if cart.count > 0}
					<span class="badge" aria-hidden="true">{cart.count > 99 ? '99+' : cart.count}</span>
				{/if}
			</Button>
			<UserMenu />
			<Button
				variant="secondary"
				class="menu-toggle"
				aria-expanded={menuOpen}
				aria-controls={linksId}
				onclick={() => (menuOpen = !menuOpen)}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					{#if menuOpen}
						<path d="M6 6l12 12M18 6L6 18" />
					{:else}
						<path d="M4 7h16M4 12h16M4 17h16" />
					{/if}
				</svg>
				<span class="visually-hidden">Menú</span>
			</Button>
		</div>
	</nav>
</header>

<style>
	.navbar-wrap {
		position: fixed;
		inset: 1rem 1rem auto;
		z-index: 50;
		display: flex;
		justify-content: center;
		/* El contenedor no tapa clics; solo la barra. */
		pointer-events: none;
	}

	/* Mismo lenguaje que los botones blancos: relleno blanco, contorno y borde inferior verdes. */
	.navbar {
		--ink: #1f5b3f;
		--focus-ring: #0f3324;

		position: relative;
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		width: min(76rem, 100%);
		padding: 0.5rem 0.5rem 0.5rem 1.5rem;
		border: 2px solid var(--ink);
		border-radius: 999px;
		background: #ffffff;
		box-shadow: 0 0.3rem 0 var(--ink);
		pointer-events: auto;
		/* Entrada desde arriba (en la portada, al ritmo del buscador del hero). */
		opacity: var(--reveal, 1);
		transform: translateY(calc((1 - var(--reveal, 1)) * -140%));
	}

	.brand {
		justify-self: start;
		font-family: 'Gluten Variable', cursive;
		font-size: 1.5rem;
		font-weight: 800;
		line-height: 1;
		color: var(--ink);
		text-decoration: none;
	}

	.links {
		display: flex;
		gap: 0.25rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.links a {
		display: block;
		padding: 0.5rem 1.125rem;
		border-radius: 999px;
		font-weight: 700;
		color: var(--ink);
		text-decoration: none;
	}

	.links a:hover {
		background: #ecf6f0;
	}

	.links a[aria-current='page'] {
		background: var(--ink);
		color: #ffffff;
	}

	.brand:focus-visible,
	.links a:focus-visible {
		outline: 3px solid var(--focus-ring);
		outline-offset: 2px;
		border-radius: 999px;
	}

	.end {
		display: flex;
		justify-self: end;
		align-items: center;
		gap: 0.5rem;
	}

	.end :global(.cart-button) {
		position: relative;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
	}

	/* Contador en forma de pegatina amarilla, como el anillo de foco del buscador. */
	.badge {
		position: absolute;
		top: -0.4rem;
		right: -0.4rem;
		min-width: 1.375rem;
		height: 1.375rem;
		padding: 0 0.3rem;
		border: 2px solid var(--ink);
		border-radius: 999px;
		background: #ffd54a;
		font-size: 0.75rem;
		font-weight: 700;
		line-height: 1.1rem;
		text-align: center;
		color: var(--ink);
	}

	.end :global(.menu-toggle) {
		display: none;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
	}

	.end svg {
		width: 1.375rem;
		height: 1.375rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.5;
		stroke-linecap: round;
	}

	/* Móvil: los enlaces pasan a un panel desplegable bajo la barra. */
	@media (max-width: 48rem) {
		.navbar {
			grid-template-columns: 1fr auto;
			padding-left: 1.25rem;
		}

		.links {
			position: absolute;
			top: calc(100% + 0.875rem);
			right: 0;
			left: 0;
			display: none;
			flex-direction: column;
			padding: 0.5rem;
			border: 2px solid var(--ink);
			border-radius: 1.25rem;
			background: #ffffff;
			box-shadow: 0 0.3rem 0 var(--ink);
		}

		.links.open {
			display: flex;
		}

		.links a {
			padding: 0.875rem 1rem;
			border-radius: 0.875rem;
		}

		.end :global(.menu-toggle) {
			display: inline-flex;
		}
	}
</style>
