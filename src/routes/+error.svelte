<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Button from '#lib/components/Button.svelte';
	import { STORE_NAME } from '#lib/config.ts';

	let notFound = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{notFound ? 'Página no disponible' : 'Algo salió mal'} | {STORE_NAME}</title>
</svelte:head>

<div class="error-page">
	<div class="card">
		<p class="code" aria-hidden="true">{page.status}</p>
		{#if notFound}
			<h1>Esta página aún no existe</h1>
			<p>
				{STORE_NAME} es una tienda de demostración, por lo tanto esta página no está hecha. Vuelve al
				inicio para seguir mirando.
			</p>
		{:else}
			<h1>Algo salió mal</h1>
			<p>No pudimos cargar esta página. Vuelve al inicio e inténtalo de nuevo.</p>
		{/if}
		<Button href={resolve('/')}>Volver al inicio</Button>
	</div>
</div>

<style>
	.error-page {
		--ink: #1f5b3f;
		--focus-ring: #0f3324;

		display: grid;
		place-items: center;
		min-height: 100svh;
		padding: 8rem 1.5rem 5rem;
		background: #ffffff;
		color: #1f3b31;
	}

	.card {
		display: grid;
		justify-items: center;
		gap: 1.25rem;
		max-width: 34rem;
		text-align: center;
	}

	/* El número como pegatina, igual que el nombre de la tienda en el hero. */
	.code {
		margin: 0;
		font-family: 'Gluten Variable', cursive;
		font-size: clamp(6rem, 22vw, 10rem);
		font-weight: 800;
		line-height: 0.9;
		color: #ffffff;
		-webkit-text-stroke: 3px var(--ink);
		paint-order: stroke fill;
		text-shadow: 0 0.06em 0 var(--ink);
	}

	h1 {
		margin: 0;
		font-family: 'Gluten Variable', cursive;
		font-size: clamp(1.75rem, 4vw, 2.5rem);
		font-weight: 800;
		color: var(--ink);
		text-wrap: balance;
	}

	p {
		margin: 0 0 0.5rem;
		font-size: 1.0625rem;
		line-height: 1.6;
		text-wrap: pretty;
	}
</style>
