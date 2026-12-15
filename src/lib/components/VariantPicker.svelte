<script lang="ts">
	import type { ProductVariant } from '#lib/types/catalog.ts';

	interface Props {
		/** Qué distingue a las variantes (idioma, estado, color…). */
		label: string;
		variants: ProductVariant[];
		value: string;
	}

	let { label, variants, value = $bindable() }: Props = $props();
	const name = $props.id();
</script>

<fieldset class="picker">
	<legend>{label}</legend>
	<div class="options">
		{#each variants as variant (variant.id)}
			{@const soldOut = variant.stock === 0}
			<label class="option" class:sold-out={soldOut}>
				<input type="radio" {name} value={variant.id} bind:group={value} disabled={soldOut} />
				<span>
					{variant.name}{#if soldOut}<span class="visually-hidden">, agotado</span>{/if}
				</span>
			</label>
		{/each}
	</div>
</fieldset>

<style>
	.picker {
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		margin-bottom: 0.625rem;
		padding: 0;
		font-weight: 700;
	}

	.options {
		display: flex;
		flex-wrap: wrap;
		gap: 0.625rem;
	}

	/* Píldoras con el mismo hundimiento que los botones: la elegida queda "pulsada". */
	.option {
		--depth: 0.25rem;

		position: relative;
		display: inline-flex;
		margin-bottom: var(--depth);
		padding: 0.625rem 1.125rem;
		border: 2px solid var(--ink);
		border-radius: 999px;
		background: #ffffff;
		box-shadow: 0 var(--depth) 0 var(--ink);
		font-weight: 700;
		color: var(--ink);
		cursor: pointer;
		transition:
			transform 100ms ease-out,
			box-shadow 100ms ease-out;
	}

	.option:hover {
		background: #ecf6f0;
	}

	.option:has(input:checked) {
		background: var(--ink);
		color: #ffffff;
		box-shadow: 0 0 0 var(--ink);
		transform: translateY(var(--depth));
	}

	.option:has(input:focus-visible) {
		outline: 3px solid var(--focus-ring, #0f3324);
		outline-offset: 3px;
	}

	.option.sold-out {
		border-style: dashed;
		background: #ffffff;
		box-shadow: none;
		color: #8aa999;
		text-decoration: line-through;
		cursor: not-allowed;
	}

	input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.option {
			transition: none;
		}
	}
</style>
