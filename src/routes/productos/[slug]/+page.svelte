<script lang="ts">
	import Breadcrumb from '#lib/components/Breadcrumb.svelte';
	import Button from '#lib/components/Button.svelte';
	import Carousel from '#lib/components/Carousel.svelte';
	import ImageViewer from '#lib/components/ImageViewer.svelte';
	import ProductCard from '#lib/components/ProductCard.svelte';
	import VariantPicker from '#lib/components/VariantPicker.svelte';
	import { getCart } from '#lib/cart.svelte.ts';
	import { STORE_NAME } from '#lib/config.ts';
	import { categoryTint } from '#lib/theme.ts';
	import type { Product } from '#lib/types/catalog.ts';
	import { formatPrice } from '#lib/utils/currency.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const LOW_STOCK = 3;
	const ADDED_FEEDBACK_MS = 1600;

	const cart = getCart();

	let product = $derived(data.product);
	let tint = $derived(categoryTint(product.categorySlug));

	// Por defecto, la primera variante con stock. Se reinicia al cambiar de producto (similares).
	let variantId = $derived((product.variants.find((v) => v.stock > 0) ?? product.variants[0]).id);
	let variant = $derived(product.variants.find((v) => v.id === variantId) ?? product.variants[0]);
	let soldOut = $derived(variant.stock === 0);
	let remaining = $derived(cart.remaining(product, variant));
	let inCart = $derived(cart.quantityOf(product.id, variant.id));

	let viewerOpen = $state(false);
	let justAdded = $state(false);
	let feedbackTimer: ReturnType<typeof setTimeout> | undefined;

	function addToCart() {
		cart.add(product, variant);
		justAdded = true;
		clearTimeout(feedbackTimer);
		feedbackTimer = setTimeout(() => (justAdded = false), ADDED_FEEDBACK_MS);
	}

	$effect(() => () => clearTimeout(feedbackTimer));
</script>

<svelte:head>
	<title>{product.name} | {STORE_NAME}</title>
	<meta name="description" content={product.description} />
</svelte:head>

<div class="page">
	<div class="inner">
		<Breadcrumb
			items={[
				{ label: 'Catálogo', href: '/catalogo' },
				{ label: data.category.name, href: `/catalogo/${data.category.slug}` },
				{ label: product.name }
			]}
		/>

		<article class="product">
			<div class="media" style:--tint={tint}>
				{#if product.image}
					<button type="button" class="open-viewer" onclick={() => (viewerOpen = true)}>
						<img src={product.image} alt={product.name} width="600" height="450" />
						<span class="zoom-hint">
							<svg viewBox="0 0 24 24" aria-hidden="true">
								<circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5 5M10.5 8v5M8 10.5h5" />
							</svg>
							Ampliar
						</span>
					</button>
				{:else}
					<div class="placeholder" role="img" aria-label="Sin foto todavía"></div>
				{/if}
			</div>

			<div class="info">
				<p class="category">{data.category.name}</p>
				<h1>{product.name}</h1>

				<p class="price">{formatPrice(variant.price)}</p>
				{#if soldOut}
					<p class="stock out">Agotado en {variant.name.toLowerCase()}</p>
				{:else if variant.stock <= LOW_STOCK}
					<p class="stock low">
						{variant.stock === 1 ? 'Queda 1 unidad' : `Quedan ${variant.stock} unidades`}
					</p>
				{/if}

				<p class="description">{product.description}</p>

				<VariantPicker
					label={product.variantLabel}
					variants={product.variants}
					bind:value={() => variantId, (id) => (variantId = id)}
				/>

				<div class="buy">
					<Button onclick={addToCart} disabled={soldOut || remaining === 0} class="add">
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
					{#if inCart > 0}
						<p class="in-cart">
							{inCart === 1 ? 'Tienes 1 en el carrito.' : `Tienes ${inCart} en el carrito.`}
							<button type="button" class="link" onclick={() => (cart.isOpen = true)}>
								Ver carrito
							</button>
						</p>
					{/if}
				</div>
				<p class="visually-hidden" aria-live="polite">
					{justAdded ? `${product.name} (${variant.name}) añadido al carrito` : ''}
				</p>
			</div>
		</article>

		<section class="features" aria-labelledby="features-title">
			<h2 id="features-title">Características</h2>
			<dl>
				{#each product.features as feature (feature.label)}
					<div>
						<dt>{feature.label}</dt>
						<dd>{feature.value}</dd>
					</div>
				{/each}
				<div>
					<dt>{product.variantLabel}</dt>
					<dd>{product.variants.map((v) => v.name).join(', ')}</dd>
				</div>
			</dl>
		</section>

		{#if data.similar.length > 0}
			<section class="similar">
				<Carousel items={data.similar} getKey={(p: Product) => p.id} label="Productos similares">
					{#snippet header()}
						<h2>Similares</h2>
					{/snippet}
					{#snippet slide(similar)}
						<ProductCard product={similar} categoryName={data.category.name} {tint} />
					{/snippet}
				</Carousel>
			</section>
		{/if}
	</div>
</div>

{#if data.zoomImage}
	<ImageViewer src={data.zoomImage} alt={product.name} bind:open={viewerOpen} />
{/if}

<style>
	.page {
		--ink: #1f5b3f;
		--focus-ring: #0f3324;

		background: #ffffff;
		color: #1f3b31;
		/* Hueco para el navbar flotante. */
		padding: 7.5rem 1.5rem clamp(4rem, 10vw, 7rem);
	}

	.inner {
		max-width: 76rem;
		margin: 0 auto;
	}

	.product {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		gap: clamp(2rem, 5vw, 4.5rem);
		align-items: start;
		margin-top: 1.75rem;
	}

	.media {
		overflow: hidden;
		border: 2px solid var(--ink);
		border-radius: 1.75rem;
		background: var(--tint);
		box-shadow: 0 0.5rem 0 var(--ink);
	}

	.open-viewer {
		position: relative;
		display: block;
		width: 100%;
		padding: 0;
		border: 0;
		background: none;
		cursor: zoom-in;
	}

	.open-viewer img {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}

	.open-viewer:focus-visible {
		outline: 3px solid var(--focus-ring);
		outline-offset: -6px;
	}

	.zoom-hint {
		position: absolute;
		right: 1rem;
		bottom: 1rem;
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		padding: 0.5rem 0.875rem;
		border: 2px solid var(--ink);
		border-radius: 999px;
		background: #ffffff;
		box-shadow: 0 0.2rem 0 var(--ink);
		font-weight: 700;
		color: var(--ink);
	}

	.zoom-hint svg {
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.5;
		stroke-linecap: round;
	}

	.placeholder {
		aspect-ratio: 4 / 3;
		background:
			linear-gradient(115deg, transparent 35%, rgb(255 255 255 / 0.75) 45%, transparent 55%)
				center / 30% 60% no-repeat,
			var(--tint);
	}

	.info {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.info > p {
		margin: 0;
	}

	.category {
		font-weight: 700;
		color: #4a6b5c;
	}

	h1 {
		margin: -0.75rem 0 0;
		font-family: 'Gluten Variable', cursive;
		font-size: clamp(2.25rem, 4.5vw, 3.25rem);
		font-weight: 800;
		line-height: 1.05;
		color: var(--ink);
		text-wrap: balance;
	}

	.price {
		font-family: 'Gluten Variable', cursive;
		font-size: 2rem;
		font-weight: 700;
		color: var(--ink);
	}

	.stock {
		margin-top: -1rem !important;
		font-weight: 700;
	}

	.stock.low {
		color: #a24b00;
	}

	.stock.out {
		color: #9a2c1f;
	}

	.description {
		max-width: 34rem;
		font-size: 1.0625rem;
		line-height: 1.6;
	}

	.buy {
		display: grid;
		gap: 0.875rem;
		max-width: 24rem;
		margin-top: 0.5rem;
	}

	.buy :global(.add) {
		font-size: 1.0625rem;
		padding-block: 1rem;
	}

	.in-cart {
		margin: 0;
		color: #4a6b5c;
	}

	.link {
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		font-weight: 700;
		color: var(--ink);
		text-decoration: underline;
		cursor: pointer;
	}

	.link:focus-visible {
		outline: 3px solid var(--focus-ring);
		outline-offset: 2px;
	}

	/* Separación entre la ficha y lo demás (la línea del boceto). */
	.features {
		margin-top: clamp(3rem, 7vw, 5rem);
		padding-top: clamp(2.5rem, 5vw, 3.5rem);
		border-top: 2px solid var(--ink);
	}

	h2 {
		margin: 0 0 1.5rem;
		font-family: 'Gluten Variable', cursive;
		font-size: clamp(1.75rem, 3vw, 2.25rem);
		font-weight: 800;
		color: var(--ink);
	}

	dl {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0 clamp(2rem, 5vw, 4.5rem);
		margin: 0;
	}

	dl div {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.875rem 0;
		border-bottom: 2px dashed #e1efe6;
	}

	dt {
		color: #4a6b5c;
	}

	dd {
		margin: 0;
		font-weight: 700;
		text-align: right;
	}

	.similar {
		margin-top: clamp(3.5rem, 8vw, 5.5rem);
	}

	.similar h2 {
		margin: 0;
	}

	@media (max-width: 52rem) {
		.product,
		dl {
			grid-template-columns: 1fr;
		}
		.buy {
			max-width: none;
		}
	}

	@media (max-width: 30rem) {
		.page {
			padding-inline: 1rem;
		}
	}
</style>
