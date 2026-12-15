<script lang="ts">
	import { page } from '$app/state';
	import Button from './Button.svelte';
	import { getCart } from '#lib/cart.svelte.ts';
	import type { CartLine } from '#lib/types/cart.ts';
	import { formatPrice } from '#lib/utils/currency.ts';
	import { resizeImageUrl } from '#lib/utils/images.ts';

	const cart = getCart();
	const titleId = $props.id();
	let dialog = $state<HTMLDialogElement | null>(null);

	// El estado `cart.isOpen` manda; el <dialog> modal aporta foco atrapado, Escape y fondo inerte.
	$effect(() => {
		if (!dialog) return;
		if (cart.isOpen && !dialog.open) dialog.showModal();
		else if (!cart.isOpen && dialog.open) dialog.close();
	});

	// Al navegar (p. ej. desde un producto del carrito) se cierra.
	$effect(() => {
		void page.url.pathname;
		cart.isOpen = false;
	});

	function onBackdropClick(event: MouseEvent) {
		// Los clics en el fondo llegan con el propio <dialog> como destino.
		if (event.target === dialog) cart.isOpen = false;
	}

	function lineLabel(line: CartLine) {
		return `${line.name} (${line.variantName})`;
	}
</script>

<dialog
	bind:this={dialog}
	class="drawer"
	aria-labelledby={titleId}
	onclose={() => (cart.isOpen = false)}
	onclick={onBackdropClick}
>
	<div class="panel">
		<header class="head">
			<h2 id={titleId}>Tu carrito</h2>
			<Button variant="secondary" class="icon-button" onclick={() => (cart.isOpen = false)}>
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
				<span class="visually-hidden">Cerrar carrito</span>
			</Button>
		</header>

		{#if cart.lines.length === 0}
			<div class="empty">
				<p>Tu carrito está vacío. Elige un sobre, un peluche o esa carta que te falta.</p>
				<!-- La ruta del catálogo aún no existe: al crearla, usar resolve(). -->
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<Button href="/catalogo">Ver catálogo</Button>
			</div>
		{:else}
			<ul class="lines">
				{#each cart.lines as line (`${line.productId}:${line.variantId}`)}
					<li class="line">
						<div class="thumb">
							{#if line.image}
								<img
									src={resizeImageUrl(line.image, 144, 144)}
									alt=""
									width="72"
									height="72"
									loading="lazy"
								/>
							{/if}
						</div>

						<div class="info">
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
							<a class="name" href="/productos/{line.slug}">{line.name}</a>
							<p class="variant">{line.variantLabel}: {line.variantName}</p>
							<p class="price">{formatPrice(line.price * line.quantity)}</p>
						</div>

						<div class="controls">
							<div class="stepper" role="group" aria-label="Cantidad de {lineLabel(line)}">
								<button
									type="button"
									onclick={() => cart.setQuantity(line, line.quantity - 1)}
									aria-label={line.quantity === 1 ? `Quitar ${lineLabel(line)}` : 'Quitar uno'}
								>
									−
								</button>
								<output aria-live="polite">{line.quantity}</output>
								<button
									type="button"
									onclick={() => cart.setQuantity(line, line.quantity + 1)}
									disabled={line.quantity >= line.stock}
									aria-label="Añadir uno"
								>
									+
								</button>
							</div>
							<button type="button" class="remove" onclick={() => cart.remove(line)}>
								Quitar<span class="visually-hidden"> {lineLabel(line)}</span>
							</button>
						</div>
					</li>
				{/each}
			</ul>

			<footer class="foot">
				<p class="subtotal">
					<span>Subtotal</span>
					<strong>{formatPrice(cart.total)}</strong>
				</p>
				<p class="note">El envío se calcula al finalizar la compra.</p>
				<!-- La ruta de pago aún no existe: al crearla, usar resolve(). -->
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<Button href="/checkout">Finalizar compra</Button>
				<Button variant="secondary" onclick={() => (cart.isOpen = false)}>Seguir comprando</Button>
			</footer>
		{/if}
	</div>
</dialog>

<style>
	.drawer {
		--ink: #1f5b3f;
		--focus-ring: #0f3324;

		/* Panel lateral: anula el centrado por defecto del <dialog>. */
		inset: 0 0 0 auto;
		width: min(26rem, 100vw);
		max-width: none;
		height: 100dvh;
		max-height: none;
		margin: 0;
		padding: 0.75rem;
		border: 0;
		background: transparent;
		color: #1f3b31;
		overflow: visible;
	}

	.drawer::backdrop {
		background: rgb(15 51 36 / 0.45);
	}

	.drawer[open] {
		animation: slide-in 220ms ease-out;
	}

	@keyframes slide-in {
		from {
			transform: translateX(100%);
		}
	}

	/* Mientras está abierto, la página de fondo no se desplaza. */
	:global(html:has(.drawer[open])) {
		overflow: hidden;
	}

	.panel {
		display: flex;
		flex-direction: column;
		height: 100%;
		border: 2px solid var(--ink);
		border-radius: 1.5rem;
		background: #ffffff;
		box-shadow: 0 0.375rem 0 var(--ink);
		overflow: hidden;
	}

	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 1rem 1rem 1rem 1.5rem;
		border-bottom: 2px solid #e1efe6;
	}

	h2 {
		margin: 0;
		font-family: 'Gluten Variable', cursive;
		font-size: 1.75rem;
		font-weight: 800;
		color: var(--ink);
	}

	.head :global(.icon-button) {
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
	}

	svg {
		width: 1.25rem;
		height: 1.25rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.5;
		stroke-linecap: round;
	}

	.empty {
		display: grid;
		gap: 1.25rem;
		justify-items: start;
		padding: 1.5rem;
	}

	.empty p {
		margin: 0;
		line-height: 1.5;
	}

	.lines {
		flex: 1;
		margin: 0;
		padding: 0.5rem 1rem;
		overflow-y: auto;
		overscroll-behavior: contain;
		list-style: none;
	}

	.line {
		display: grid;
		grid-template-columns: 4.5rem 1fr;
		gap: 0.375rem 1rem;
		padding: 1rem 0.5rem;
	}

	.line + .line {
		border-top: 2px dashed #e1efe6;
	}

	.thumb {
		grid-row: span 2;
		width: 4.5rem;
		height: 4.5rem;
		overflow: hidden;
		border-radius: 0.875rem;
		background: #d7f0dc;
	}

	.thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.info p {
		margin: 0;
	}

	.name {
		font-weight: 700;
		line-height: 1.3;
		color: var(--ink);
		text-decoration: none;
	}

	.name:hover {
		text-decoration: underline;
	}

	.variant {
		font-size: 0.9375rem;
		color: #4a6b5c;
	}

	.price {
		margin-top: 0.25rem !important;
		font-family: 'Gluten Variable', cursive;
		font-weight: 700;
		color: var(--ink);
	}

	.controls {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.stepper {
		display: inline-flex;
		align-items: center;
		border: 2px solid var(--ink);
		border-radius: 999px;
	}

	.stepper button {
		width: 2.25rem;
		height: 2.25rem;
		border: 0;
		border-radius: 999px;
		background: transparent;
		font-size: 1.25rem;
		font-weight: 700;
		color: var(--ink);
		cursor: pointer;
	}

	.stepper button:hover:not(:disabled) {
		background: #ecf6f0;
	}

	.stepper button:disabled {
		color: #a9bfb3;
		cursor: not-allowed;
	}

	.stepper output {
		min-width: 1.75rem;
		font-weight: 700;
		text-align: center;
	}

	.remove {
		padding: 0.25rem;
		border: 0;
		background: none;
		font: inherit;
		font-size: 0.9375rem;
		color: #4a6b5c;
		text-decoration: underline;
		cursor: pointer;
	}

	.remove:hover {
		color: #9a2c1f;
	}

	.name:focus-visible,
	.stepper button:focus-visible,
	.remove:focus-visible {
		outline: 3px solid var(--focus-ring);
		outline-offset: 2px;
	}

	.foot {
		display: grid;
		gap: 0.75rem;
		padding: 1.25rem 1.5rem 1.5rem;
		border-top: 2px solid #e1efe6;
	}

	.subtotal {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		margin: 0;
		font-weight: 700;
	}

	.subtotal strong {
		font-family: 'Gluten Variable', cursive;
		font-size: 1.5rem;
		color: var(--ink);
	}

	.note {
		margin: 0 0 0.25rem;
		font-size: 0.9375rem;
		color: #4a6b5c;
	}

	@media (max-width: 30rem) {
		.drawer {
			padding: 0.5rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.drawer[open] {
			animation: none;
		}
	}
</style>
