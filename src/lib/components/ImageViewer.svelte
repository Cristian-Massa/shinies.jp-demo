<script lang="ts">
	import Button from './Button.svelte';

	interface Props {
		src: string;
		alt: string;
		open?: boolean;
	}

	let { src, alt, open = $bindable(false) }: Props = $props();

	const ZOOM = 2.2;
	let dialog = $state<HTMLDialogElement | null>(null);
	let zoomed = $state(false);
	let origin = $state('50% 50%');

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		else if (!open && dialog.open) dialog.close();
	});

	function onClose() {
		open = false;
		zoomed = false;
	}

	function onBackdropClick(event: MouseEvent) {
		if (event.target === dialog) open = false;
	}

	function setOrigin(event: MouseEvent) {
		const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
		const x = ((event.clientX - rect.left) / rect.width) * 100;
		const y = ((event.clientY - rect.top) / rect.height) * 100;
		origin = `${x}% ${y}%`;
	}
</script>

<dialog
	bind:this={dialog}
	class="viewer"
	aria-label="Imagen ampliada: {alt}"
	onclose={onClose}
	onclick={onBackdropClick}
>
	<div class="frame">
		<button
			type="button"
			class="stage"
			class:zoomed
			aria-pressed={zoomed}
			onclick={(e) => {
				setOrigin(e);
				zoomed = !zoomed;
			}}
			onpointermove={(e) => zoomed && setOrigin(e)}
		>
			<img {src} {alt} style:transform-origin={origin} style:--zoom={ZOOM} />
			<span class="visually-hidden">{zoomed ? 'Alejar imagen' : 'Acercar imagen'}</span>
		</button>
		<Button variant="secondary" class="close" onclick={() => (open = false)}>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
			<span class="visually-hidden">Cerrar visor</span>
		</Button>
		<p class="hint" aria-hidden="true">
			{zoomed
				? 'Mueve el cursor para recorrerla. Clic para alejar.'
				: 'Clic en la imagen para acercar'}
		</p>
	</div>
</dialog>

<style>
	.viewer {
		--ink: #1f5b3f;
		--focus-ring: #ffd54a;

		width: min(64rem, 100vw - 2rem);
		max-width: none;
		max-height: none;
		padding: 0;
		border: 0;
		background: transparent;
		overflow: visible;
	}

	.viewer::backdrop {
		background: rgb(10 34 24 / 0.82);
	}

	.viewer[open] {
		animation: pop 200ms ease-out;
	}

	@keyframes pop {
		from {
			opacity: 0;
			transform: scale(0.96);
		}
	}

	:global(html:has(.viewer[open])) {
		overflow: hidden;
	}

	.frame {
		position: relative;
	}

	.stage {
		display: block;
		width: 100%;
		padding: 0;
		overflow: hidden;
		border: 2px solid var(--ink);
		border-radius: 1.5rem;
		background: #ffffff;
		box-shadow: 0 0.375rem 0 var(--ink);
		cursor: zoom-in;
	}

	.stage.zoomed {
		cursor: zoom-out;
	}

	.stage:focus-visible {
		outline: 3px solid var(--focus-ring);
		outline-offset: 4px;
	}

	img {
		display: block;
		width: 100%;
		max-height: calc(100dvh - 7rem);
		object-fit: contain;
		transition: transform 200ms ease-out;
	}

	.zoomed img {
		transform: scale(var(--zoom));
	}

	.frame :global(.close) {
		position: absolute;
		top: 0.875rem;
		right: 0.875rem;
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

	.hint {
		margin: 1rem 0 0;
		color: #ffffff;
		text-align: center;
	}

	@media (prefers-reduced-motion: reduce) {
		.viewer[open] {
			animation: none;
		}
		img {
			transition: none;
		}
	}
</style>
