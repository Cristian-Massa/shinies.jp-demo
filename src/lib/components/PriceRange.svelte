<script lang="ts">
	import { formatPrice } from '#lib/utils/currency.ts';

	interface Props {
		/** Límites del catálogo. */
		min: number;
		max: number;
		step?: number;
		from: number;
		to: number;
		/** Nombres de los campos en el formulario (en los límites no se envían, para no ensuciar la URL). */
		fromName?: string;
		toName?: string;
	}

	let {
		min,
		max,
		step = 10,
		from = $bindable(),
		to = $bindable(),
		fromName = 'min',
		toName = 'max'
	}: Props = $props();

	const id = $props.id();
	const percent = (value: number) => ((value - min) / (max - min || 1)) * 100;

	// Un control no puede pasar al otro.
	function onFromInput() {
		if (from > to) from = to;
	}
	function onToInput() {
		if (to < from) to = from;
	}
</script>

<div class="price-range">
	<div class="values" aria-hidden="true">
		<span>{formatPrice(from)}</span>
		<span>{formatPrice(to)}</span>
	</div>
	<div class="sliders" style:--from="{percent(from)}%" style:--to="{percent(to)}%">
		<div class="track"><div class="fill"></div></div>
		<label class="visually-hidden" for="{id}-from">Precio mínimo</label>
		<input
			id="{id}-from"
			type="range"
			{min}
			{max}
			{step}
			name={from > min ? fromName : undefined}
			bind:value={from}
			oninput={onFromInput}
			aria-valuetext={formatPrice(from)}
		/>
		<label class="visually-hidden" for="{id}-to">Precio máximo</label>
		<input
			id="{id}-to"
			type="range"
			{min}
			{max}
			{step}
			name={to < max ? toName : undefined}
			bind:value={to}
			oninput={onToInput}
			aria-valuetext={formatPrice(to)}
		/>
	</div>
</div>

<style>
	.price-range {
		--thumb: 1.5rem;
	}

	.values {
		display: flex;
		justify-content: space-between;
		margin-bottom: 0.5rem;
		font-family: 'Gluten Variable', cursive;
		font-weight: 700;
		color: var(--ink);
	}

	/* Dos controles superpuestos sobre una sola pista; solo los tiradores reciben el puntero. */
	.sliders {
		position: relative;
		height: var(--thumb);
	}

	.track {
		position: absolute;
		inset: 50% calc(var(--thumb) / 2) auto;
		height: 0.5rem;
		border-radius: 999px;
		background: #e1efe6;
		translate: 0 -50%;
	}

	.fill {
		position: absolute;
		inset: 0 calc(100% - var(--to)) 0 var(--from);
		border-radius: 999px;
		background: var(--ink);
	}

	input {
		position: absolute;
		inset: 0;
		width: 100%;
		height: var(--thumb);
		margin: 0;
		background: none;
		pointer-events: none;
		appearance: none;
	}

	input::-webkit-slider-runnable-track {
		background: none;
	}

	input::-webkit-slider-thumb {
		width: var(--thumb);
		height: var(--thumb);
		border: 2px solid var(--ink);
		border-radius: 999px;
		background: #ffffff;
		box-shadow: 0 0.15rem 0 var(--ink);
		cursor: grab;
		pointer-events: auto;
		appearance: none;
	}

	input::-moz-range-thumb {
		width: var(--thumb);
		height: var(--thumb);
		box-sizing: border-box;
		border: 2px solid var(--ink);
		border-radius: 999px;
		background: #ffffff;
		box-shadow: 0 0.15rem 0 var(--ink);
		cursor: grab;
		pointer-events: auto;
	}

	input:active::-webkit-slider-thumb {
		cursor: grabbing;
		background: #ffd54a;
	}

	input:active::-moz-range-thumb {
		cursor: grabbing;
		background: #ffd54a;
	}

	input:focus-visible::-webkit-slider-thumb {
		outline: 3px solid var(--focus-ring);
		outline-offset: 2px;
	}

	input:focus-visible::-moz-range-thumb {
		outline: 3px solid var(--focus-ring);
		outline-offset: 2px;
	}

	input:focus {
		outline: none;
	}
</style>
