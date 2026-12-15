<script lang="ts">
	import type { FaqItem } from '#lib/content/store-info.ts';

	let { items }: { items: FaqItem[] } = $props();

	const id = $props.id();
	let openIndexes = $state<number[]>([]);

	function toggle(index: number) {
		openIndexes = openIndexes.includes(index)
			? openIndexes.filter((i) => i !== index)
			: [...openIndexes, index];
	}
</script>

<div class="accordion">
	{#each items as item, i (item.question)}
		{@const open = openIndexes.includes(i)}
		<div class="item" class:open>
			<h3>
				<button
					type="button"
					id="{id}-q{i}"
					aria-expanded={open}
					aria-controls="{id}-a{i}"
					onclick={() => toggle(i)}
				>
					<span>{item.question}</span>
					<span class="icon" aria-hidden="true"></span>
				</button>
			</h3>
			<!-- Animación de altura con grid-template-rows (0fr ↔ 1fr): funciona al abrir y al cerrar. -->
			<div id="{id}-a{i}" class="panel" role="region" aria-labelledby="{id}-q{i}">
				<div class="panel-inner">
					<p>{item.answer}</p>
				</div>
			</div>
		</div>
	{/each}
</div>

<style>
	.accordion {
		--duration: 280ms;
		--ease: cubic-bezier(0.3, 0.7, 0.2, 1);
	}

	.item + .item {
		border-top: 2px dashed #e1efe6;
	}

	h3 {
		margin: 0;
	}

	button {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		width: 100%;
		padding: 1.125rem 0.25rem;
		border: 0;
		background: none;
		font: inherit;
		font-size: 1.0625rem;
		font-weight: 700;
		line-height: 1.35;
		text-align: left;
		color: var(--ink);
		cursor: pointer;
	}

	button:hover span:first-child {
		text-decoration: underline;
		text-decoration-color: #b9d6c6;
		text-underline-offset: 0.2em;
	}

	button:focus-visible {
		outline: 3px solid var(--focus-ring);
		outline-offset: 2px;
		border-radius: 0.5rem;
	}

	/* "+" que gira y se convierte en "−" al abrir. */
	.icon {
		position: relative;
		flex: none;
		width: 2rem;
		height: 2rem;
		border: 2px solid var(--ink);
		border-radius: 999px;
		transition:
			background-color var(--duration) var(--ease),
			transform var(--duration) var(--ease);
	}

	.icon::before,
	.icon::after {
		content: '';
		position: absolute;
		inset: 50% auto auto 50%;
		width: 0.75rem;
		height: 2px;
		border-radius: 2px;
		background: var(--ink);
		translate: -50% -50%;
		transition:
			rotate var(--duration) var(--ease),
			background-color var(--duration) var(--ease);
	}

	.icon::after {
		rotate: 90deg;
	}

	.open .icon {
		background: var(--ink);
		transform: rotate(180deg);
	}

	.open .icon::before,
	.open .icon::after {
		background: #ffffff;
	}

	.open .icon::after {
		rotate: 0deg;
	}

	.panel {
		display: grid;
		grid-template-rows: 0fr;
		transition: grid-template-rows var(--duration) var(--ease);
	}

	.open .panel {
		grid-template-rows: 1fr;
	}

	.panel-inner {
		min-height: 0;
		overflow: hidden;
		/* Cerrado: fuera del árbol de accesibilidad y del foco, pero tras terminar la animación. */
		visibility: hidden;
		opacity: 0;
		translate: 0 -0.5rem;
		transition:
			opacity var(--duration) var(--ease),
			translate var(--duration) var(--ease),
			visibility 0s linear var(--duration);
	}

	.open .panel-inner {
		visibility: visible;
		opacity: 1;
		translate: 0 0;
		transition:
			opacity var(--duration) var(--ease),
			translate var(--duration) var(--ease),
			visibility 0s;
	}

	p {
		margin: 0;
		padding: 0 3rem 1.25rem 0.25rem;
		line-height: 1.6;
	}

	@media (prefers-reduced-motion: reduce) {
		.accordion {
			--duration: 0ms;
		}
	}
</style>
