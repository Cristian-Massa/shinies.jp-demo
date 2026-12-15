<script lang="ts">
	import Button from './Button.svelte';
	import { clamp } from '#lib/utils/math.ts';

	interface Props {
		src: string;
		alt: string;
		open?: boolean;
	}

	let { src, alt, open = $bindable(false) }: Props = $props();

	/** Zoom al hacer clic o doble toque. */
	const TAP_ZOOM = 2.2;
	const MAX_ZOOM = 4;
	/** Desplazamiento (px) a partir del cual un toque pasa a ser arrastre. */
	const TAP_SLOP = 8;
	const DOUBLE_TAP_MS = 300;

	interface Point {
		x: number;
		y: number;
	}

	let dialog = $state<HTMLDialogElement | null>(null);
	let stage = $state<HTMLElement | null>(null);

	let scale = $state(1);
	let tx = $state(0);
	let ty = $state(0);
	/** Durante un gesto la imagen sigue al dedo sin transición. */
	let gesturing = $state(false);
	let coarsePointer = $state(false);

	let zoomed = $derived(scale > 1.01);

	// Gesto en curso.
	// No reactivo a propósito: solo lo leen los manejadores del gesto, nunca la plantilla.
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	const pointers = new Map<number, Point>();
	let gestureStart: { scale: number; tx: number; ty: number; mid: Point; dist: number } | null =
		null;
	let dragStart: { point: Point; tx: number; ty: number } | null = null;
	let moved = false;
	let lastTap = 0;

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		else if (!open && dialog.open) dialog.close();
	});

	$effect(() => {
		const query = matchMedia('(pointer: coarse)');
		coarsePointer = query.matches;
		const onChange = (e: MediaQueryListEvent) => (coarsePointer = e.matches);
		query.addEventListener('change', onChange);
		return () => query.removeEventListener('change', onChange);
	});

	function reset() {
		scale = 1;
		tx = 0;
		ty = 0;
	}

	function onClose() {
		open = false;
		reset();
		pointers.clear();
	}

	function onBackdropClick(event: MouseEvent) {
		if (event.target === dialog) open = false;
	}

	/** Punto relativo al centro del visor (el origen de la transformación). */
	function local(event: { clientX: number; clientY: number }): Point {
		const rect = stage!.getBoundingClientRect();
		return {
			x: event.clientX - rect.left - rect.width / 2,
			y: event.clientY - rect.top - rect.height / 2
		};
	}

	/** Aplica zoom y desplazamiento sin dejar ver fuera de la imagen. */
	function setView(nextScale: number, nextTx: number, nextTy: number) {
		const rect = stage!.getBoundingClientRect();
		scale = clamp(nextScale, 1, MAX_ZOOM);
		const maxX = ((scale - 1) * rect.width) / 2;
		const maxY = ((scale - 1) * rect.height) / 2;
		tx = clamp(nextTx, -maxX, maxX);
		ty = clamp(nextTy, -maxY, maxY);
	}

	/** Zoom manteniendo fijo el punto `focus` (relativo al centro). */
	function zoomAt(focus: Point, nextScale: number, from = { scale, tx, ty }) {
		const factor = clamp(nextScale, 1, MAX_ZOOM) / from.scale;
		setView(
			nextScale,
			focus.x - (focus.x - from.tx) * factor,
			focus.y - (focus.y - from.ty) * factor
		);
	}

	function toggleZoom(focus: Point) {
		if (zoomed) reset();
		else zoomAt(focus, TAP_ZOOM);
	}

	function midpoint(): { mid: Point; dist: number } {
		const [a, b] = [...pointers.values()];
		return {
			mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
			dist: Math.hypot(a.x - b.x, a.y - b.y)
		};
	}

	function onPointerDown(event: PointerEvent) {
		stage!.setPointerCapture(event.pointerId);
		pointers.set(event.pointerId, local(event));
		gesturing = true;

		if (pointers.size === 1) {
			moved = false;
			dragStart = { point: local(event), tx, ty };
		} else if (pointers.size === 2) {
			// Empieza un pellizco: ya no cuenta como toque.
			moved = true;
			dragStart = null;
			gestureStart = { scale, tx, ty, ...midpoint() };
		}
	}

	function onPointerMove(event: PointerEvent) {
		const point = local(event);

		// Ratón sin pulsar y con zoom: la imagen sigue al cursor.
		if (!pointers.has(event.pointerId)) {
			if (event.pointerType === 'mouse' && zoomed) {
				setView(scale, -point.x * (scale - 1), -point.y * (scale - 1));
			}
			return;
		}

		pointers.set(event.pointerId, point);

		if (pointers.size === 2 && gestureStart) {
			const { mid, dist } = midpoint();
			const nextScale = gestureStart.scale * (dist / gestureStart.dist);
			const factor = clamp(nextScale, 1, MAX_ZOOM) / gestureStart.scale;
			// El punto que estaba bajo los dedos sigue bajo ellos (también al desplazarlos).
			setView(
				nextScale,
				mid.x - (gestureStart.mid.x - gestureStart.tx) * factor,
				mid.y - (gestureStart.mid.y - gestureStart.ty) * factor
			);
		} else if (pointers.size === 1 && dragStart) {
			const dx = point.x - dragStart.point.x;
			const dy = point.y - dragStart.point.y;
			if (Math.hypot(dx, dy) > TAP_SLOP) moved = true;
			if (moved && zoomed && event.pointerType !== 'mouse') {
				setView(scale, dragStart.tx + dx, dragStart.ty + dy);
			}
		}
	}

	function onPointerUp(event: PointerEvent) {
		if (!pointers.has(event.pointerId)) return;
		const point = local(event);
		pointers.delete(event.pointerId);

		if (pointers.size === 1) {
			// Queda un dedo tras pellizcar: sigue como arrastre desde aquí.
			const [rest] = pointers.values();
			dragStart = { point: rest, tx, ty };
			gestureStart = null;
			return;
		}
		if (pointers.size > 0) return;

		gesturing = false;
		gestureStart = null;
		dragStart = null;
		if (moved || event.type === 'pointercancel') return;

		if (event.pointerType === 'mouse') {
			toggleZoom(point);
		} else {
			// Táctil: doble toque para acercar o alejar (un toque suelto no hace nada).
			const now = performance.now();
			if (now - lastTap < DOUBLE_TAP_MS) {
				toggleZoom(point);
				lastTap = 0;
			} else {
				lastTap = now;
			}
		}
	}

	function onWheel(event: WheelEvent) {
		event.preventDefault();
		zoomAt(local(event), scale * Math.exp(-event.deltaY * 0.002));
	}

	function onKeyboardClick(event: MouseEvent) {
		// Los clics de ratón y toques ya se gestionan con pointerup; aquí solo Enter/Espacio.
		if (event.detail === 0) toggleZoom({ x: 0, y: 0 });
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
			class:gesturing
			aria-pressed={zoomed}
			bind:this={stage}
			onclick={onKeyboardClick}
			onpointerdown={onPointerDown}
			onpointermove={onPointerMove}
			onpointerup={onPointerUp}
			onpointercancel={onPointerUp}
			onwheel={onWheel}
		>
			<img
				{src}
				{alt}
				draggable="false"
				style:transform="translate({tx}px, {ty}px) scale({scale})"
			/>
			<span class="visually-hidden">{zoomed ? 'Alejar imagen' : 'Acercar imagen'}</span>
		</button>
		<Button variant="secondary" class="close" onclick={() => (open = false)}>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
			<span class="visually-hidden">Cerrar visor</span>
		</Button>
		<p class="hint" aria-hidden="true">
			{#if coarsePointer}
				{zoomed
					? 'Arrastra para recorrerla. Toca dos veces para alejar.'
					: 'Pellizca o toca dos veces para acercar.'}
			{:else}
				{zoomed
					? 'Mueve el cursor para recorrerla. Clic para alejar.'
					: 'Clic o rueda del ratón para acercar.'}
			{/if}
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
		/* Los gestos táctiles los gestiona el visor, no el zoom de la página. */
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
		-webkit-touch-callout: none;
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
		transform-origin: center;
		transition: transform 200ms ease-out;
		pointer-events: none;
	}

	.gesturing img {
		transition: none;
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

	@media (max-width: 30rem) {
		.viewer {
			width: calc(100vw - 1rem);
		}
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
