<script lang="ts">
	import Button from './Button.svelte';
	import { getCart } from '#lib/cart.svelte.ts';
	import { formatPrice } from '#lib/utils/currency.ts';
	import type { Product } from '#lib/types/catalog.ts';

	interface Props {
		product: Product;
		categoryName: string;
		/** Color de fondo del sustituto cuando no hay imagen. */
		tint?: string;
	}

	let { product, categoryName, tint = '#d7f0dc' }: Props = $props();

	const LOW_STOCK = 3;
	const ADDED_FEEDBACK_MS = 1600;

	const cart = getCart();
	let justAdded = $state(false);
	let feedbackTimer: ReturnType<typeof setTimeout> | undefined;

	// La tarjeta trabaja con la variante por defecto; las demás se eligen en la ficha.
	let variant = $derived(product.variants[0]);
	let soldOut = $derived(variant.stock === 0);
	let remaining = $derived(cart.remaining(product, variant));
	let href = $derived(`/productos/${product.slug}`);

	function addToCart() {
		cart.add(product, variant);
		justAdded = true;
		clearTimeout(feedbackTimer);
		feedbackTimer = setTimeout(() => (justAdded = false), ADDED_FEEDBACK_MS);
	}

	$effect(() => () => clearTimeout(feedbackTimer));
</script>

<article class="card">
	<div class="media" style:--tint={tint}>
		{#if product.image}
			<img src={product.image} alt="" loading="lazy" />
		{:else}
			<div class="placeholder" aria-hidden="true"></div>
		{/if}
	</div>

	<div class="body">
		<p class="category">{categoryName}</p>
		<h3 class="name">{product.name}</h3>

		<p class="price">{formatPrice(variant.price)}</p>
		{#if soldOut}
			<p class="stock out">Agotado</p>
		{:else if variant.stock <= LOW_STOCK}
			<p class="stock low">
				{variant.stock === 1 ? 'Queda 1 unidad' : `Quedan ${variant.stock} unidades`}
			</p>
		{/if}

		<div class="actions">
			<Button onclick={addToCart} disabled={soldOut || remaining === 0}>
				{#if soldOut}
					Agotado
				{:else if justAdded}
					Añadido al carrito
				{:else if remaining === 0}
					Ya tienes todo el stock
				{:else}
					Añadir al carrito
				{/if}
			</Button>
			<Button variant="secondary" {href}>Ver producto</Button>
		</div>
		<!-- Anuncia la confirmación a lectores de pantalla sin mover el foco. -->
		<p class="visually-hidden" aria-live="polite">
			{justAdded ? `${product.name} añadido al carrito` : ''}
		</p>
	</div>
</article>

<style>
	.card {
		display: flex;
		flex-direction: column;
		overflow: hidden;
		border-radius: 1.25rem;
		background: #ffffff;
		/* Contorno de pegatina: sobre fondo blanco la tarjeta necesita borde propio. */
		border: 2px solid #1f5b3f;
		box-shadow: 0 0.375rem 0 #1f5b3f;
		color: #1f3b31;
	}

	.media {
		display: grid;
		place-items: center;
		aspect-ratio: 4 / 3;
		background: var(--tint);
	}

	.media img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	/* Sustituto con forma de carta y un brillo diagonal. */
	.placeholder {
		width: 38%;
		aspect-ratio: 63 / 88;
		border-radius: 0.5rem;
		background:
			linear-gradient(115deg, transparent 35%, rgb(255 255 255 / 0.75) 45%, transparent 55%),
			rgb(31 91 63 / 0.18);
		outline: 3px solid rgb(31 91 63 / 0.35);
		outline-offset: -3px;
		rotate: -6deg;
	}

	.body {
		display: flex;
		flex: 1;
		flex-direction: column;
		padding: 1.25rem 1.25rem 1.5rem;
	}

	.category {
		margin: 0 0 0.25rem;
		font-size: 0.875rem;
		color: #4d6b60;
	}

	.name {
		margin: 0;
		font-family: 'Atkinson Hyperlegible', system-ui, sans-serif;
		font-size: 1.125rem;
		font-weight: 700;
		line-height: 1.3;
		text-wrap: balance;
	}

	.price {
		margin: 0.75rem 0 0;
		font-family: 'Gluten Variable', cursive;
		font-size: 1.625rem;
		font-weight: 700;
		line-height: 1.1;
		color: #1f5b3f;
	}

	.stock {
		margin: 0.25rem 0 0;
		font-size: 0.875rem;
		font-weight: 700;
	}

	.stock.low {
		color: #a35a00;
	}

	.stock.out {
		color: #8a3b3b;
	}

	.actions {
		display: grid;
		gap: 0.75rem;
		/* Empuja los botones al fondo para alinearlos entre tarjetas. */
		margin-top: auto;
		padding-top: 1.25rem;
	}
</style>
