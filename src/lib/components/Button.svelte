<script lang="ts">
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	type Variant = 'primary' | 'secondary';

	/** Con `href` se pinta como enlace (navegar); sin él, como botón (acción). */
	type Props = {
		variant?: Variant;
		/** Elemento renderizado, para librerías que lo necesitan (p. ej. Swiper). */
		ref?: HTMLElement | null;
	} & ((HTMLButtonAttributes & { href?: undefined }) | (HTMLAnchorAttributes & { href: string }));

	let {
		children,
		variant = 'primary',
		class: className,
		ref = $bindable(null),
		...rest
	}: Props = $props();
</script>

{#if rest.href !== undefined}
	<a bind:this={ref} class={['button', variant, className]} {...rest as HTMLAnchorAttributes}>
		{@render children?.()}
	</a>
{:else}
	<button
		bind:this={ref}
		class={['button', variant, className]}
		{...rest as HTMLButtonAttributes}
		type={(rest as HTMLButtonAttributes).type ?? 'button'}
	>
		{@render children?.()}
	</button>
{/if}

<style>
	.button {
		/* Grosor del borde inferior: lo que baja el botón al pulsarlo. */
		--depth: 0.25rem;

		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0.75rem 1.5rem;
		border: 0;
		border-radius: 999px;
		background: var(--fill);
		box-shadow: 0 var(--depth) 0 var(--edge);
		color: var(--text);
		font:
			700 1rem/1.4 'Atkinson Hyperlegible',
			system-ui,
			sans-serif;
		text-align: center;
		text-decoration: none;
		cursor: pointer;
		transition:
			transform 80ms ease-out,
			box-shadow 80ms ease-out,
			background-color 120ms ease-out;
	}

	.primary {
		--fill: #1f5b3f;
		--fill-hover: #2a7250;
		--edge: #0f3324;
		--text: #ffffff;
	}

	.secondary {
		--fill: #ffffff;
		--fill-hover: #ecf6f0;
		--edge: #1f5b3f;
		--text: #1f5b3f;

		/* El contorno no cuenta como borde inferior: no cambia al pulsar. */
		outline: 2px solid var(--edge);
		outline-offset: -2px;
	}

	.button:hover {
		background: var(--fill-hover);
	}

	/* Pulsado: pierde el borde inferior y baja lo que ocupaba. */
	.button:active {
		box-shadow: 0 0 0 var(--edge);
		transform: translateY(var(--depth));
	}

	.button:focus-visible {
		/* Se puede cambiar por sección según el fondo (p. ej. oscuro sobre blanco). */
		outline: 3px solid var(--focus-ring, #ffd54a);
		outline-offset: 2px;
	}

	.button:disabled {
		cursor: not-allowed;
		opacity: 0.55;
	}

	.button:disabled:hover {
		background: var(--fill);
	}

	.button:disabled:active {
		box-shadow: 0 var(--depth) 0 var(--edge);
		transform: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.button {
			transition: none;
		}
	}
</style>
