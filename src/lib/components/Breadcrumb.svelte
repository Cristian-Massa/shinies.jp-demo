<script lang="ts">
	export interface Crumb {
		label: string;
		/** Sin `href` es la página actual. */
		href?: string;
	}

	let { items }: { items: Crumb[] } = $props();
</script>

<nav class="breadcrumb" aria-label="Ruta de navegación">
	<ol>
		{#each items as item (item.label)}
			<li>
				{#if item.href}
					<!-- Rutas como datos (algunas aún no existen): no pasan por resolve(). -->
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<a href={item.href}>{item.label}</a>
				{:else}
					<span aria-current="page">{item.label}</span>
				{/if}
			</li>
		{/each}
	</ol>
</nav>

<style>
	ol {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem 0;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 0.9375rem;
	}

	li:not(:last-child)::after {
		content: '›';
		margin-inline: 0.625rem;
		color: #8aa999;
		font-weight: 700;
	}

	a {
		font-weight: 700;
		color: var(--ink, #1f5b3f);
		text-decoration: underline;
		text-decoration-color: #b9d6c6;
		text-underline-offset: 0.2em;
	}

	a:hover {
		text-decoration-color: currentColor;
	}

	a:focus-visible {
		outline: 3px solid var(--focus-ring, #0f3324);
		outline-offset: 2px;
		border-radius: 0.25rem;
	}

	[aria-current] {
		color: #4a6b5c;
	}
</style>
