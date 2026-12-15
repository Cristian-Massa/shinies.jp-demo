<script lang="ts">
	import Button from './Button.svelte';
	import { STAFF_LINKS } from '#lib/navigation.ts';
	import { clickOutside } from '#lib/utils/attachments.ts';

	let open = $state(false);
	let trigger = $state<HTMLElement | null>(null);
	const menuId = $props.id();

	function close({ restoreFocus = false } = {}) {
		open = false;
		if (restoreFocus) trigger?.focus();
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && open) close({ restoreFocus: true });
	}
</script>

<div
	class="user-menu"
	{@attach clickOutside(() => close())}
	onkeydown={onKeydown}
	role="presentation"
>
	<Button
		bind:ref={trigger}
		variant="secondary"
		class="avatar"
		aria-expanded={open}
		aria-controls={menuId}
		onclick={() => (open = !open)}
	>
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<circle cx="12" cy="8.5" r="4" />
			<path d="M4 20.5c1.4-3.8 4.4-5.5 8-5.5s6.6 1.7 8 5.5" />
		</svg>
		<span class="visually-hidden">Acceso para el equipo</span>
	</Button>

	<div id={menuId} class="dropdown" hidden={!open}>
		<p class="intro">
			<strong>Acceso para el equipo</strong>
			Entra para gestionar productos, stock y pedidos de la tienda.
		</p>
		<Button href={STAFF_LINKS.login} onclick={() => close()}>Iniciar sesión</Button>
	</div>
</div>

<style>
	.user-menu {
		position: relative;
	}

	.user-menu :global(.avatar) {
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
	}

	svg {
		width: 1.375rem;
		height: 1.375rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.25;
		stroke-linecap: round;
	}

	.dropdown {
		position: absolute;
		top: calc(100% + 0.875rem);
		right: 0;
		display: grid;
		gap: 0.75rem;
		width: 17rem;
		padding: 1.25rem;
		border: 2px solid #1f5b3f;
		border-radius: 1.25rem;
		background: #ffffff;
		box-shadow: 0 0.3rem 0 #1f5b3f;
	}

	.dropdown[hidden] {
		display: none;
	}

	.intro {
		margin: 0 0 0.25rem;
		font-size: 0.9375rem;
		line-height: 1.4;
		color: #3d5a4f;
	}

	.intro strong {
		display: block;
		margin-bottom: 0.25rem;
		font-size: 1rem;
		color: var(--ink, #1f5b3f);
	}
</style>
