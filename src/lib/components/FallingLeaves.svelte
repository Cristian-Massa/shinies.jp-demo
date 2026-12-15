<script lang="ts">
	import { onMount } from 'svelte';
	import { pickRandom, randomBetween } from '#lib/utils/math.ts';

	interface Props {
		/** Hojas por cada 100 000 px² de superficie (se ajusta al tamaño del contenedor). */
		density?: number;
		colors?: readonly string[];
	}

	let { density = 2, colors = ['#2f6b45', '#3f8a52', '#5aa05a', '#7fb661', '#b9c95a'] }: Props =
		$props();

	interface Leaf {
		x: number;
		y: number;
		/** 0.5 (lejos) – 1 (cerca): escala tamaño, velocidad y opacidad. */
		depth: number;
		size: number;
		speedX: number;
		speedY: number;
		swayAmp: number;
		swaySpeed: number;
		phase: number;
		rotation: number;
		spin: number;
		flipSpeed: number;
		color: string;
	}

	let canvas: HTMLCanvasElement;

	onMount(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		let width = 0;
		let height = 0;
		let leaves: Leaf[] = [];

		const createLeaf = (scatter: boolean): Leaf => {
			const depth = randomBetween(0.5, 1);
			const leaf: Leaf = {
				x: 0,
				y: 0,
				depth,
				size: randomBetween(11, 20) * depth,
				speedX: randomBetween(45, 90) * depth,
				speedY: randomBetween(28, 55) * depth,
				swayAmp: randomBetween(15, 40),
				swaySpeed: randomBetween(1, 2.2),
				phase: randomBetween(0, Math.PI * 2),
				rotation: randomBetween(0, Math.PI * 2),
				spin: randomBetween(-2, 2),
				flipSpeed: randomBetween(1.5, 4),
				color: pickRandom(colors)
			};

			if (scatter) {
				leaf.x = randomBetween(-40, width);
				leaf.y = randomBetween(-40, height);
			} else if (Math.random() < 0.6) {
				// Entra por el borde izquierdo…
				leaf.x = randomBetween(-60, -20);
				leaf.y = randomBetween(-height * 0.2, height * 0.7);
			} else {
				// …o cae desde arriba, en la mitad izquierda.
				leaf.x = randomBetween(-width * 0.2, width * 0.55);
				leaf.y = randomBetween(-60, -20);
			}
			return leaf;
		};

		const resize = () => {
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			width = canvas.clientWidth;
			height = canvas.clientHeight;
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

			const target = Math.round(((width * height) / 100_000) * density);
			if (leaves.length > target) leaves = leaves.slice(0, target);
			while (leaves.length < target) leaves.push(createLeaf(true));
		};

		const drawLeaf = (leaf: Leaf, time: number) => {
			const flip = Math.cos(time * leaf.flipSpeed + leaf.phase);
			const s = leaf.size;

			ctx.save();
			ctx.translate(leaf.x, leaf.y);
			ctx.rotate(leaf.rotation);
			// Al darse la vuelta la hoja se estrecha y muestra su cara más clara.
			ctx.scale(Math.max(0.12, Math.abs(flip)), 1);
			ctx.globalAlpha = 0.55 + leaf.depth * 0.45;

			ctx.beginPath();
			ctx.moveTo(0, -s);
			ctx.quadraticCurveTo(s * 0.75, -s * 0.1, 0, s);
			ctx.quadraticCurveTo(-s * 0.75, -s * 0.1, 0, -s);
			ctx.fillStyle = leaf.color;
			ctx.fill();
			if (flip < 0) {
				ctx.fillStyle = 'rgb(255 255 255 / 0.18)';
				ctx.fill();
			}

			ctx.beginPath();
			ctx.moveTo(0, -s * 0.8);
			ctx.lineTo(0, s * 1.25);
			ctx.lineWidth = Math.max(0.6, s * 0.08);
			ctx.strokeStyle = 'rgb(20 50 32 / 0.45)';
			ctx.stroke();
			ctx.restore();
		};

		let frame = 0;
		let last = performance.now();

		const tick = (now: number) => {
			// Tope de dt para que al volver a la pestaña no salten todas de golpe.
			const dt = Math.min((now - last) / 1000, 0.05);
			last = now;
			const time = now / 1000;
			// Viento a rachas, siempre hacia la derecha.
			const wind = 1 + 0.55 * Math.sin(time * 0.35) + 0.25 * Math.sin(time * 1.3 + 1);

			ctx.clearRect(0, 0, width, height);
			for (let i = 0; i < leaves.length; i++) {
				const leaf = leaves[i];
				const sway = Math.cos(time * leaf.swaySpeed + leaf.phase);
				leaf.x += (leaf.speedX * wind + sway * leaf.swayAmp) * dt;
				leaf.y += (leaf.speedY + Math.abs(sway) * 10) * dt;
				leaf.rotation += leaf.spin * dt;

				if (leaf.x > width + 60 || leaf.y > height + 60) leaves[i] = createLeaf(false);
				else drawLeaf(leaf, time);
			}
			frame = requestAnimationFrame(tick);
		};

		const observer = new ResizeObserver(resize);
		observer.observe(canvas);
		resize();
		frame = requestAnimationFrame(tick);

		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
		};
	});
</script>

<canvas class="leaves" bind:this={canvas} aria-hidden="true"></canvas>

<style>
	.leaves {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.leaves {
			display: none;
		}
	}
</style>
