<script lang="ts">
	import Button from './Button.svelte';
	import Carousel from './Carousel.svelte';
	import ProductCard from './ProductCard.svelte';
	import { categoryTint } from '#lib/theme.ts';
	import type { CategorySection, Product } from '#lib/types/catalog.ts';

	interface Props {
		sections: CategorySection[];
		catalogHref?: string;
	}

	let { sections, catalogHref = '/catalogo' }: Props = $props();
</script>

<section class="products" aria-label="Productos por categoría">
	<div class="inner">
		{#each sections as { category, products } (category.slug)}
			{@const titleId = `category-${category.slug}`}
			<div class="row">
				<Carousel items={products} getKey={(p: Product) => p.id} label={category.name}>
					{#snippet header()}
						<h2 id={titleId} class="category">{category.name}</h2>
					{/snippet}
					{#snippet actions()}
						<!-- La ruta /catalogo/[categoria] aún no existe: al crearla, usar resolve() y quitar esto. -->
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
						<a class="more" href="{catalogHref}/{category.slug}">
							Ver más<span class="visually-hidden"> {category.name.toLowerCase()}</span>
						</a>
					{/snippet}
					{#snippet slide(product)}
						<ProductCard
							{product}
							categoryName={category.name}
							tint={categoryTint(category.slug)}
						/>
					{/snippet}
				</Carousel>
			</div>
		{/each}

		<div class="catalog">
			<Button href={catalogHref} class="catalog-button">Ver catálogo</Button>
		</div>
	</div>
</section>

<style>
	.products {
		--ink: #1f5b3f;
		/* Anillo de foco oscuro: el amarillo del hero no contrasta sobre blanco. */
		--focus-ring: #0f3324;

		background: #ffffff;
		padding: clamp(3rem, 8vw, 6rem) 1.5rem clamp(4rem, 10vw, 7rem);
	}

	.inner {
		max-width: 76rem;
		margin: 0 auto;
	}

	.row + .row {
		margin-top: clamp(2.5rem, 6vw, 4rem);
	}

	.category {
		margin: 0;
		font-family: 'Gluten Variable', cursive;
		font-size: clamp(2rem, 5vw, 3rem);
		font-weight: 800;
		line-height: 1;
		color: var(--ink);
	}

	.more {
		font-weight: 700;
		color: var(--ink);
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.25em;
	}

	.more:hover {
		text-decoration-color: #2a7250;
	}

	.more:focus-visible {
		outline: 3px solid var(--focus-ring);
		outline-offset: 4px;
		border-radius: 0.25rem;
	}

	.catalog {
		display: flex;
		justify-content: center;
		margin-top: clamp(3rem, 7vw, 5rem);
	}

	.catalog :global(.catalog-button) {
		padding: 1rem 2.5rem;
		font-size: 1.125rem;
	}
</style>
