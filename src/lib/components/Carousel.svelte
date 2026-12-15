<script lang="ts" generics="T">
	import { onMount, type Snippet } from 'svelte';
	import Swiper from 'swiper';
	import { A11y, Navigation } from 'swiper/modules';
	import 'swiper/css';
	import 'swiper/css/a11y';
	import Button from './Button.svelte';

	interface Props {
		items: T[];
		getKey: (item: T) => string;
		/** Nombre accesible del carrusel (p. ej. el de la categoría). */
		label: string;
		/** Lado izquierdo de la cabecera (título). */
		header: Snippet;
		/** Lado derecho de la cabecera, antes de las flechas (p. ej. "Ver más"). */
		actions?: Snippet;
		slide: Snippet<[T]>;
	}

	let { items, getKey, label, header, actions, slide }: Props = $props();

	/** Separación entre diapositivas en px; el CSS la usa para calcular los anchos. */
	const GAP = 20;

	let container: HTMLElement;
	let prevEl = $state<HTMLElement | null>(null);
	let nextEl = $state<HTMLElement | null>(null);

	onMount(() => {
		const swiper = new Swiper(container, {
			modules: [Navigation, A11y],
			// El ancho de cada diapositiva lo marca el CSS (ver .swiper-slide abajo).
			slidesPerView: 'auto',
			spaceBetween: GAP,
			watchOverflow: true,
			navigation: { prevEl, nextEl },
			a11y: {
				prevSlideMessage: 'Anteriores',
				nextSlideMessage: 'Siguientes',
				firstSlideMessage: 'Estás al principio',
				lastSlideMessage: 'Estás al final',
				slideLabelMessage: '{{index}} de {{slidesLength}}'
			}
		});
		return () => swiper.destroy(true, true);
	});
</script>

<div class="carousel" style:--gap="{GAP}px">
	<div class="head">
		<div class="title">{@render header()}</div>
		<div class="controls">
			{@render actions?.()}
			<div class="arrows">
				<Button bind:ref={prevEl} variant="secondary" class="arrow" aria-label="Anteriores">
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
				</Button>
				<Button bind:ref={nextEl} variant="secondary" class="arrow" aria-label="Siguientes">
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
				</Button>
			</div>
		</div>
	</div>

	<div class="swiper" bind:this={container} role="region" aria-label={label}>
		<ul class="swiper-wrapper">
			{#each items as item (getKey(item))}
				<li class="swiper-slide">{@render slide(item)}</li>
			{/each}
		</ul>
	</div>
</div>

<style>
	.carousel {
		container-type: inline-size;
	}

	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem 1.5rem;
		margin-bottom: 1.25rem;
	}

	.controls {
		display: flex;
		align-items: center;
		gap: 1.25rem;
	}

	.arrows {
		display: flex;
		gap: 0.625rem;
	}

	.arrows :global(.arrow) {
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
	}

	.arrows svg {
		width: 1.25rem;
		height: 1.25rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* Sin desbordamiento no hay a dónde moverse: Swiper marca las flechas con esta clase. */
	.arrows :global(.swiper-button-lock) {
		display: none;
	}

	.swiper {
		/* Deja ver la sombra inferior de las tarjetas, que el overflow recortaría. */
		padding-bottom: 0.75rem;
	}

	.swiper-wrapper {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* Anchos por tamaño del carrusel; en pantallas pequeñas asoma la siguiente tarjeta. */
	.swiper-slide {
		display: flex;
		width: 82%;
		height: auto;
	}

	.swiper-slide > :global(*) {
		flex: 1;
	}

	@container (min-width: 34rem) {
		.swiper-slide {
			width: calc((100% - 2 * var(--gap)) / 2.2);
		}
	}

	@container (min-width: 52rem) {
		.swiper-slide {
			width: calc((100% - 2 * var(--gap)) / 3);
		}
	}

	@container (min-width: 70rem) {
		.swiper-slide {
			width: calc((100% - 3 * var(--gap)) / 4);
		}
	}

	/* Antes de que cargue Swiper, la separación la pone el CSS para que no salte. */
	.swiper:not(:global(.swiper-initialized)) .swiper-slide {
		margin-right: var(--gap);
	}
</style>
