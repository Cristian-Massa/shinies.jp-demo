<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/** Tarjeta "pegatina": fondo blanco, contorno y borde inferior verdes. */
	type Props = HTMLAttributes<HTMLElement> & {
		/** Elemento a renderizar según su papel en la página. */
		as?: 'div' | 'section' | 'aside' | 'article';
		children: Snippet;
	};

	let { as = 'div', class: className, children, ...rest }: Props = $props();
</script>

<svelte:element this={as} class={['card', className]} {...rest}>
	{@render children()}
</svelte:element>

<style>
	.card {
		padding: clamp(1.5rem, 3vw, 2rem);
		border: 2px solid var(--ink, #1f5b3f);
		border-radius: 1.5rem;
		background: #ffffff;
		box-shadow: 0 0.375rem 0 var(--ink, #1f5b3f);
	}
</style>
