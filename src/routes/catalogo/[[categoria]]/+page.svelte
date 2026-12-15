<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import Button from '#lib/components/Button.svelte';
	import CatalogFilters from '#lib/components/CatalogFilters.svelte';
	import ProductCard from '#lib/components/ProductCard.svelte';
	import { STORE_NAME } from '#lib/config.ts';
	import { categoryTint } from '#lib/theme.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let categoryNames = $derived(new Map(data.categories.map((c) => [c.slug, c.name])));
	let count = $derived(data.products.length);
	let title = $derived(data.category?.name ?? 'Productos');
	let activeFilters = $derived(
		(data.filters.query ? 1 : 0) +
			(data.filters.category ? 1 : 0) +
			(data.filters.minPrice !== undefined || data.filters.maxPrice !== undefined ? 1 : 0)
	);

	// En móvil los filtros se pliegan; sin JS se quedan siempre a la vista.
	let enhanced = $state(false);
	let filtersOpen = $state(false);
	onMount(() => {
		enhanced = true;
	});
</script>

<svelte:head>
	<title>{title} | {STORE_NAME}</title>
	<meta
		name="description"
		content="Sobres, cartas sueltas, peluches y accesorios importados de Japón. Filtra por nombre, precio y categoría."
	/>
</svelte:head>

<div class="page">
	<div class="inner">
		<header class="head">
			<h1>{title}</h1>
			<p class="summary" aria-live="polite">
				{count === 1 ? '1 producto' : `${count} productos`}{activeFilters > 0
					? ' con los filtros elegidos'
					: ''}
			</p>
		</header>

		<div class="layout">
			<div class="sidebar" class:collapsible={enhanced} class:open={filtersOpen}>
				<button
					type="button"
					class="filters-toggle"
					aria-expanded={filtersOpen}
					onclick={() => (filtersOpen = !filtersOpen)}
				>
					{filtersOpen ? 'Ocultar filtros' : 'Mostrar filtros'}
					{#if activeFilters > 0}<span class="badge">{activeFilters}</span>{/if}
				</button>
				<CatalogFilters filters={data.filters} bounds={data.bounds} categories={data.categories} />
			</div>

			<section class="results" aria-label="Resultados">
				{#if count > 0}
					<ul class="grid">
						{#each data.products as product (product.id)}
							<li>
								<ProductCard
									{product}
									categoryName={categoryNames.get(product.categorySlug) ?? ''}
									tint={categoryTint(product.categorySlug)}
								/>
							</li>
						{/each}
					</ul>
				{:else}
					<div class="empty">
						<h2>No hay productos con estos filtros</h2>
						<p>Prueba con otro nombre, amplía el rango de precio o quita alguna categoría.</p>
						<Button href={resolve('/catalogo/[[categoria]]', {})}>Limpiar filtros</Button>
					</div>
				{/if}
			</section>
		</div>
	</div>
</div>

<style>
	.page {
		--ink: #1f5b3f;
		--focus-ring: #0f3324;

		background: #ffffff;
		color: #1f3b31;
		/* Hueco para el navbar flotante. */
		padding: 8rem 1.5rem clamp(4rem, 10vw, 7rem);
	}

	.inner {
		max-width: 76rem;
		margin: 0 auto;
	}

	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem 1.5rem;
		margin-bottom: 2rem;
	}

	h1 {
		margin: 0;
		font-family: 'Gluten Variable', cursive;
		font-size: clamp(2.75rem, 6vw, 4rem);
		font-weight: 800;
		line-height: 1;
		color: var(--ink);
	}

	.summary {
		margin: 0;
		font-weight: 700;
		color: #4a6b5c;
	}

	.layout {
		display: grid;
		grid-template-columns: 19rem minmax(0, 1fr);
		gap: 2rem;
		align-items: start;
	}

	/* Menú flotante: acompaña el scroll y, si no cabe, se desplaza por dentro. */
	.sidebar {
		position: sticky;
		top: 7.5rem;
		max-height: calc(100dvh - 9rem);
		overflow-y: auto;
		/* Deja ver el borde inferior de la tarjeta dentro de la zona con scroll. */
		padding: 0 0.25rem 0.5rem 0;
		scrollbar-width: thin;
	}

	.filters-toggle {
		display: none;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
		gap: 1.75rem 1.25rem;
		margin: 0;
		padding: 0 0 0.5rem;
		list-style: none;
	}

	.grid li {
		display: grid;
	}

	.empty {
		display: grid;
		justify-items: start;
		gap: 1rem;
		padding: 2rem;
		border: 2px dashed #b9d6c6;
		border-radius: 1.5rem;
	}

	.empty h2 {
		margin: 0;
		font-family: 'Gluten Variable', cursive;
		font-size: 1.75rem;
		font-weight: 800;
		color: var(--ink);
	}

	.empty p {
		margin: 0;
		line-height: 1.6;
	}

	@media (max-width: 56rem) {
		.layout {
			grid-template-columns: 1fr;
		}

		.sidebar {
			position: static;
			max-height: none;
			overflow: visible;
			padding: 0;
		}

		.filters-toggle {
			display: inline-flex;
			align-items: center;
			gap: 0.5rem;
			margin-bottom: 1rem;
			padding: 0.625rem 1.25rem;
			border: 2px solid var(--ink);
			border-radius: 999px;
			background: #ffffff;
			box-shadow: 0 0.25rem 0 var(--ink);
			font: inherit;
			font-weight: 700;
			color: var(--ink);
			cursor: pointer;
		}

		.filters-toggle:focus-visible {
			outline: 3px solid var(--focus-ring);
			outline-offset: 2px;
		}

		.badge {
			display: inline-grid;
			place-items: center;
			min-width: 1.375rem;
			height: 1.375rem;
			padding: 0 0.3rem;
			border-radius: 999px;
			background: #ffd54a;
			font-size: 0.8125rem;
		}

		.sidebar.collapsible:not(.open) :global(.catalog-filters) {
			display: none;
		}

		.sidebar:not(.collapsible) .filters-toggle {
			display: none;
		}
	}

	@media (max-width: 30rem) {
		.page {
			padding-inline: 1rem;
		}
	}
</style>
