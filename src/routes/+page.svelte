<script lang="ts">
	import ForestHero from '#lib/components/ForestHero.svelte';
	import ProductsSection from '#lib/components/ProductsSection.svelte';
	import { STORE_NAME } from '#lib/config.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{STORE_NAME}</title>
</svelte:head>

<ForestHero name={STORE_NAME} />
<ProductsSection sections={data.sections} />
