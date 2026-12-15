<script lang="ts">
	let { slug }: { slug: string } = $props();
</script>

<!-- Iconos dibujados para la tienda: sobre sellado, peluche, carta, caja de accesorios y "todas". -->
<svg viewBox="0 0 24 24" aria-hidden="true" class="category-icon">
	{#if slug === 'sobres'}
		<path d="M6 3.5l2 1.5 2-1.5 2 1.5 2-1.5 2 1.5 2-1.5v17l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5z" />
		<circle cx="12" cy="12" r="3" />
	{:else if slug === 'peluches'}
		<circle cx="6.5" cy="7" r="2.5" />
		<circle cx="17.5" cy="7" r="2.5" />
		<circle cx="12" cy="13.5" r="7" />
		<path d="M9.5 12.5h.01M14.5 12.5h.01M10.5 16c1 .8 2 .8 3 0" />
	{:else if slug === 'cartas-sueltas'}
		<rect x="5" y="3" width="14" height="18" rx="2" transform="rotate(-8 12 12)" />
		<path d="M12 8l1.2 2.5 2.7.4-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.4z" />
	{:else if slug === 'accesorios'}
		<rect x="3.5" y="7" width="17" height="13" rx="2" />
		<path d="M3.5 11h17M9 4h6l1.5 3h-9z" />
	{:else}
		<!-- Todas: cuatro casillas. -->
		<rect x="4" y="4" width="7" height="7" rx="1.5" />
		<rect x="13" y="4" width="7" height="7" rx="1.5" />
		<rect x="4" y="13" width="7" height="7" rx="1.5" />
		<rect x="13" y="13" width="7" height="7" rx="1.5" />
	{/if}
</svg>

<style>
	.category-icon {
		width: 1.375rem;
		height: 1.375rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
