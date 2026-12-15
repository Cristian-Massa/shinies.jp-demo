<script lang="ts">
	import { resolve } from '$app/paths';
	import Button from './Button.svelte';
	import Card from './Card.svelte';
	import CategoryIcon from './CategoryIcon.svelte';
	import PriceRange from './PriceRange.svelte';
	import { categoryTint } from '#lib/theme.ts';
	import type { CategoryWithCount, PriceBounds, ProductFilters } from '#lib/types/catalog.ts';

	interface Props {
		filters: ProductFilters;
		bounds: PriceBounds;
		categories: CategoryWithCount[];
	}

	let { filters, bounds, categories }: Props = $props();

	const id = $props.id();

	// Valores editables que vuelven a los de la URL tras cada búsqueda.
	let from = $derived(filters.minPrice ?? bounds.min);
	let to = $derived(filters.maxPrice ?? bounds.max);
	let query = $derived(filters.query ?? '');
	// Categoría elegida: decide a qué ruta va el formulario (/catalogo/[categoria]).
	let category = $derived(filters.category ?? '');
	let action = $derived(resolve('/catalogo/[[categoria]]', { categoria: category || undefined }));
	const total = $derived(categories.reduce((sum, c) => sum + c.productCount, 0));
</script>

<Card as="aside" class="catalog-filters" aria-labelledby="{id}-title">
	<!-- GET: los filtros viajan en la URL (compartibles, "atrás" funciona y no requieren JS). -->
	<!-- La categoría va en la ruta (action); nombre y precio, como parámetros de búsqueda. -->
	<form method="get" {action} data-sveltekit-noscroll data-sveltekit-keepfocus>
		<h2 id="{id}-title">Filtros</h2>

		<div class="field">
			<label class="field-label" for="{id}-q">Nombre</label>
			<input
				id="{id}-q"
				class="text-input"
				type="search"
				name={query.trim() ? 'q' : undefined}
				placeholder="Ej.: peluche, holo"
				autocomplete="off"
				bind:value={() => query, (v) => (query = v)}
			/>
		</div>

		<div class="field">
			<span class="field-label" id="{id}-price">Precio</span>
			<div role="group" aria-labelledby="{id}-price">
				<PriceRange
					min={bounds.min}
					max={bounds.max}
					bind:from={() => from, (v) => (from = v)}
					bind:to={() => to, (v) => (to = v)}
				/>
			</div>
		</div>

		<fieldset class="field">
			<legend class="field-label">Categorías</legend>
			<ul class="categories">
				<li>
					<label class="category" style:--tint="#ecf6f0">
						<!-- Agrupados por `name` (flechas del teclado) pero fuera del formulario (`form`):
						     la elección no viaja como parámetro, cambia la ruta a la que va el formulario. -->
						<input
							type="radio"
							name="{id}-category"
							form="{id}-not-submitted"
							value=""
							checked={category === ''}
							onchange={() => (category = '')}
						/>
						<span class="icon"><CategoryIcon slug="todas" /></span>
						<span class="category-name">Todas</span>
						<span class="count">{total}</span>
						<svg class="check" viewBox="0 0 24 24" aria-hidden="true">
							<path d="M5 12.5l4.5 4.5L19 7.5" />
						</svg>
					</label>
				</li>
				{#each categories as item (item.slug)}
					<li>
						<label class="category" style:--tint={categoryTint(item.slug)}>
							<input
								type="radio"
								name="{id}-category"
								form="{id}-not-submitted"
								value={item.slug}
								checked={category === item.slug}
								onchange={() => (category = item.slug)}
							/>
							<span class="icon"><CategoryIcon slug={item.slug} /></span>
							<span class="category-name">{item.name}</span>
							<span class="count">{item.productCount}</span>
							<svg class="check" viewBox="0 0 24 24" aria-hidden="true">
								<path d="M5 12.5l4.5 4.5L19 7.5" />
							</svg>
						</label>
					</li>
				{/each}
			</ul>
		</fieldset>

		<div class="actions">
			<Button type="submit">Buscar</Button>
			<Button variant="secondary" href={resolve('/catalogo/[[categoria]]', {})}>
				Limpiar filtros
			</Button>
		</div>
	</form>
</Card>

<style>
	form {
		display: grid;
		gap: 1.5rem;
	}

	h2 {
		margin: 0;
		font-family: 'Gluten Variable', cursive;
		font-size: 1.75rem;
		font-weight: 800;
		color: var(--ink);
	}

	.field {
		display: grid;
		gap: 0.625rem;
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}

	.field-label {
		padding: 0;
		font-weight: 700;
	}

	.text-input {
		width: 100%;
		padding: 0.75rem 1rem;
		border: 2px solid var(--ink);
		border-radius: 999px;
		background: #ffffff;
		font: inherit;
		color: var(--ink);
	}

	.text-input::placeholder {
		color: #6c8a7b;
	}

	.text-input:focus-visible {
		outline: 3px solid var(--focus-ring);
		outline-offset: 2px;
	}

	.categories {
		display: grid;
		gap: 0.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.category {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.375rem 0.75rem 0.375rem 0.375rem;
		border: 2px solid #e1efe6;
		border-radius: 999px;
		cursor: pointer;
		transition:
			border-color 120ms ease-out,
			background-color 120ms ease-out;
	}

	.category:hover {
		border-color: #b9d6c6;
	}

	.category:has(input:checked) {
		border-color: var(--ink);
		background: #f3faf6;
	}

	.category:has(input:focus-visible) {
		outline: 3px solid var(--focus-ring);
		outline-offset: 2px;
	}

	.category input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}

	.icon {
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 999px;
		background: var(--tint);
		color: var(--ink);
	}

	.category-name {
		flex: 1;
		font-weight: 700;
		color: var(--ink);
	}

	.count {
		font-size: 0.875rem;
		color: #4a6b5c;
	}

	.check {
		width: 1.375rem;
		height: 1.375rem;
		padding: 0.125rem;
		border: 2px solid #b9d6c6;
		border-radius: 999px;
		fill: none;
		stroke: transparent;
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.category:has(input:checked) .check {
		border-color: var(--ink);
		background: var(--ink);
		stroke: #ffffff;
	}

	.actions {
		display: grid;
		gap: 0.75rem;
	}

	@media (prefers-reduced-motion: reduce) {
		.category {
			transition: none;
		}
	}
</style>
