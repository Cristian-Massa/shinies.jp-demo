<script lang="ts">
	import { onMount } from 'svelte';
	import { fetchProductSuggestions } from '#lib/api/products.ts';
	import { getChrome } from '#lib/chrome.svelte.ts';
	import { clamp } from '#lib/utils/math.ts';
	import FallingLeaves from './FallingLeaves.svelte';
	import SearchBar from './SearchBar.svelte';

	interface Props {
		name: string;
		searchAction?: string;
	}

	let { name, searchAction = '/buscar' }: Props = $props();

	// Tramos del avance (0–1) a lo largo de la pista de scroll.
	const LETTERS_START = 0.56;
	const LETTERS_SPAN = 0.22;
	const LETTER_LENGTH = 0.07;

	let letters = $derived(
		[...name].map((char, i, all) => ({
			char,
			start: LETTERS_START + (i / Math.max(1, all.length - 1)) * (LETTERS_SPAN - LETTER_LENGTH)
		}))
	);

	let track: HTMLElement;
	let progress = $state(0);
	let reducedMotion = $state(false);
	// Tramo en el que entra el buscador; el navbar entra a la vez (ver PageChrome).
	const SEARCH_REVEAL_START = 0.8;
	const SEARCH_REVEAL_SPAN = 0.08;

	let searchReveal = $derived(
		reducedMotion ? 1 : clamp((progress - SEARCH_REVEAL_START) / SEARCH_REVEAL_SPAN, 0, 1)
	);
	let searchReady = $derived(searchReveal > 0.5);

	const chrome = getChrome();
	$effect(() => {
		chrome.heroReveal = searchReveal;
	});

	onMount(() => {
		const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
		reducedMotion = motionQuery.matches;
		const onMotionChange = (e: MediaQueryListEvent) => (reducedMotion = e.matches);
		motionQuery.addEventListener('change', onMotionChange);

		let frame = 0;
		const measure = () => {
			frame = 0;
			const scrollable = track.offsetHeight - window.innerHeight;
			progress = scrollable > 0 ? clamp(-track.getBoundingClientRect().top / scrollable, 0, 1) : 0;
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(measure);
		};

		measure();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			motionQuery.removeEventListener('change', onMotionChange);
		};
	});
</script>

<section
	class="track"
	bind:this={track}
	style:--p={progress}
	style:--search-t={searchReveal}
	aria-label="Portada"
>
	<div class="stage">
		<div class="meadow-enter" aria-hidden="true">
			<img class="meadow" src="/assets/hero-bg.jpeg" alt="" width="1672" height="941" />
		</div>

		<div class="trees-enter" aria-hidden="true">
			<div class="trees trees-left"></div>
			<div class="trees trees-right"></div>
		</div>

		<FallingLeaves />

		<p class="hint" aria-hidden="true">Desliza para salir del bosque</p>

		<div class="content">
			<h1 class="name" aria-label={name}>
				{#each letters as letter, i (i)}
					<span
						class="letter"
						aria-hidden="true"
						style:--start={letter.start}
						style:--len={LETTER_LENGTH}
					>
						{letter.char === ' ' ? ' ' : letter.char}
					</span>
				{/each}
			</h1>

			<div class="search-reveal" inert={!searchReady}>
				<SearchBar
					suggest={fetchProductSuggestions}
					label="Buscar en {name}"
					action={searchAction}
					placeholder="Carta, sobre o colección"
				/>
			</div>
		</div>
	</div>
</section>

<style>
	.track {
		--sky: #3d9af0;
		--grass-ink: #1f5b3f;
		--cloud: #ffffff;

		position: relative;
		height: 400svh;
		background: #163c2c;
	}

	.stage {
		position: sticky;
		top: 0;
		/* dvh: sigue a la barra del navegador en móvil; con svh asomaba el fondo al ocultarse. */
		height: 100svh;
		height: 100dvh;
		overflow: hidden;
		isolation: isolate;
		background: var(--sky);
	}

	.meadow-enter,
	.trees-enter {
		position: absolute;
		inset: 0;
	}

	.meadow {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 52% 100%;
	}

	/* La imagen de árboles es un marco: cada mitad se ancla a su borde para que
	   los árboles laterales no se recorten en pantallas menos apaisadas. */
	.trees {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 50%;
		background: url('/assets/trees.png') no-repeat;
		background-size: auto 100%;
	}

	.trees-left {
		left: 0;
		background-position: left bottom;
		transform-origin: 100% 85%;
		mask-image: linear-gradient(to left, transparent, #000 22%);
	}

	.trees-right {
		right: 0;
		background-position: right bottom;
		transform-origin: 0% 85%;
		mask-image: linear-gradient(to right, transparent, #000 22%);
	}

	/* En vertical no caben las dos mitades: cada lado ocupa todo el ancho y sus
	   árboles se solapan en el centro, sin degradado que los corte. */
	@media (max-aspect-ratio: 1/1) {
		.trees {
			width: 100%;
			background-size: auto min(100%, 105vw);
			mask-image: none;
		}
		/* Al acercarse, cada lado se aparta hacia su borde hasta salir de pantalla:
		   escala desde el borde interior (nada cruza el centro) y se desplaza un
		   100%, así al final su borde interior queda en el borde de la pantalla. */
		.trees {
			--grow: 1.6;
			--fade-out: 0;
		}
		.trees-left {
			--shift: -100%;
			transform-origin: 100% 85%;
		}
		.trees-right {
			--shift: 100%;
			transform-origin: 0% 85%;
		}
	}

	/* Carga: primero el prado, luego los árboles suben por encima. */
	.meadow-enter {
		animation: fade-in 700ms ease-out both;
	}

	.trees-enter {
		animation: rise 1400ms cubic-bezier(0.16, 0.8, 0.24, 1) 450ms both;
	}

	@keyframes fade-in {
		from {
			opacity: 0;
		}
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(14%);
		}
	}

	/* Scroll: el prado se asienta mientras los árboles se acercan y se apartan. */
	.meadow {
		--z: clamp(0, var(--p) / 0.55, 1);

		transform: scale(calc(1.14 - var(--z) * 0.14));
		transform-origin: 52% 75%;
	}

	.trees {
		--z: clamp(0, var(--p) / 0.55, 1);

		transform: translateX(calc(var(--z) * var(--shift, 0%)))
			scale(calc(1 + var(--z) * var(--z) * var(--grow, 3)));
		opacity: calc(1 - clamp(0, (var(--z) - 0.6) / 0.35, 1) * var(--fade-out, 1));
		will-change: transform, opacity;
	}

	.hint {
		position: absolute;
		inset: auto 0 clamp(1.25rem, 4svh, 2.5rem);
		margin: 0;
		text-align: center;
		font:
			700 1rem/1.4 'Atkinson Hyperlegible',
			system-ui,
			sans-serif;
		color: #e9f6ee;
		text-shadow: 0 1px 2px rgb(10 30 20 / 0.6);
		opacity: calc(1 - clamp(0, var(--p) / 0.04, 1));
		animation: fade-in 800ms 1600ms ease-out both;
	}

	.content {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		justify-items: center;
		gap: clamp(1.5rem, 4svh, 2.75rem);
		padding: 1.5rem 1.5rem 12svh;
	}

	.name {
		margin: 0;
		font-family: 'Gluten Variable', cursive;
		font-weight: 800;
		font-size: clamp(3.5rem, 14vw, 11rem);
		line-height: 0.95;
		letter-spacing: -0.01em;
		color: var(--cloud);
		text-align: center;
		white-space: nowrap;
	}

	.letter {
		--t: clamp(0, (var(--p) - var(--start)) / var(--len), 1);

		display: inline-block;
		opacity: var(--t);
		transform: translateY(calc((1 - var(--t)) * 0.45em)) rotate(calc((1 - var(--t)) * -14deg))
			scale(calc(0.6 + var(--t) * 0.4));
		transform-origin: 50% 100%;
		text-shadow: 0 0.07em 0 var(--grass-ink);
	}

	/* Entrada del buscador con el scroll (el hundimiento al enfocar lo hace SearchBar). */
	.search-reveal {
		--t: var(--search-t);

		width: min(36rem, 100%);
		opacity: var(--t);
		transform: translateY(calc((1 - var(--t)) * 1.5rem));
	}

	@media (max-width: 30rem) {
		.name {
			white-space: normal;
		}
	}

	/* Sin zoom ni entradas: se muestra directamente el prado con el nombre y el buscador. */
	@media (prefers-reduced-motion: reduce) {
		.track {
			height: 100svh;
			height: 100dvh;
		}
		.meadow-enter,
		.trees-enter,
		.hint {
			animation: none;
		}
		.trees-enter,
		.hint {
			display: none;
		}
		.meadow,
		.letter,
		.search-reveal {
			opacity: 1;
			transform: none;
		}
	}
</style>
