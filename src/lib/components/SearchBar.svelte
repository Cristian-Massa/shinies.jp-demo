<script lang="ts">
	import Button from './Button.svelte';
	import type { ProductSuggestion } from '#lib/types/catalog.ts';
	import { clickOutside } from '#lib/utils/attachments.ts';

	interface Props {
		/** Texto accesible del campo (no se ve, lo leen los lectores de pantalla). */
		label: string;
		action?: string;
		name?: string;
		placeholder?: string;
		value?: string;
		submitLabel?: string;
		/** Si se pasa, al escribir se muestran sugerencias (con debounce). */
		suggest?: (query: string, signal: AbortSignal) => Promise<ProductSuggestion[]>;
		/** Enlace de cada sugerencia. */
		suggestionHref?: (suggestion: ProductSuggestion) => string;
	}

	let {
		label,
		action = '/buscar',
		name = 'q',
		placeholder = '',
		value = $bindable(''),
		submitLabel = 'Buscar',
		suggest,
		suggestionHref = (s) => `/productos/${s.slug}`
	}: Props = $props();

	const MIN_QUERY_LENGTH = 2;
	const DEBOUNCE_MS = 250;

	const id = $props.id();
	const listId = `${id}-results`;

	type Status = 'idle' | 'loading' | 'done' | 'error';
	let status = $state<Status>('idle');
	let results = $state<ProductSuggestion[]>([]);
	let activeIndex = $state(-1);
	let open = $state(false);
	let list = $state<HTMLElement | null>(null);

	let query = $derived(value.trim());
	let showPanel = $derived(open && !!suggest && query.length >= MIN_QUERY_LENGTH);
	let activeId = $derived(activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined);

	// Debounce: cada tecla reinicia la espera y cancela la petición anterior,
	// así una respuesta lenta nunca pisa a una más reciente.
	$effect(() => {
		const q = query;
		if (!suggest || q.length < MIN_QUERY_LENGTH) {
			status = 'idle';
			results = [];
			return;
		}

		status = 'loading';
		const controller = new AbortController();
		const load = async () => {
			try {
				results = await suggest(q, controller.signal);
				status = 'done';
				activeIndex = -1;
			} catch {
				if (!controller.signal.aborted) status = 'error';
			}
		};
		const timer = setTimeout(() => void load(), DEBOUNCE_MS);

		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	});

	// Mantiene a la vista la opción activa al moverse con el teclado.
	$effect(() => {
		if (activeId)
			list?.querySelector(`#${CSS.escape(activeId)}`)?.scrollIntoView({ block: 'nearest' });
	});

	function close() {
		open = false;
		activeIndex = -1;
	}

	function onKeydown(event: KeyboardEvent) {
		if (!showPanel) return;
		const count = results.length;

		if (event.key === 'ArrowDown' && count > 0) {
			event.preventDefault();
			activeIndex = (activeIndex + 1) % count;
		} else if (event.key === 'ArrowUp' && count > 0) {
			event.preventDefault();
			activeIndex = activeIndex <= 0 ? count - 1 : activeIndex - 1;
		} else if (event.key === 'Enter' && activeIndex >= 0) {
			// Navega con el propio enlace (lo gestiona el router de SvelteKit).
			event.preventDefault();
			list
				?.querySelector<HTMLAnchorElement>(`#${CSS.escape(`${id}-option-${activeIndex}`)}`)
				?.click();
			close();
		} else if (event.key === 'Escape') {
			event.preventDefault();
			close();
		}
	}

	function onFocusOut(event: FocusEvent) {
		const next = event.relatedTarget;
		if (!(next instanceof Node) || !(event.currentTarget as HTMLElement).contains(next)) close();
	}
</script>

<div class="search-wrap" {@attach clickOutside(close)} onfocusout={onFocusOut}>
	<form class="search" {action} method="get" role="search">
		<label class="visually-hidden" for="{id}-input">{label}</label>
		<input
			id="{id}-input"
			{name}
			type="search"
			{placeholder}
			autocomplete="off"
			role={suggest ? 'combobox' : undefined}
			aria-autocomplete={suggest ? 'list' : undefined}
			aria-expanded={suggest ? showPanel : undefined}
			aria-controls={suggest ? listId : undefined}
			aria-activedescendant={showPanel ? activeId : undefined}
			bind:value
			oninput={() => (open = true)}
			onfocus={() => (open = true)}
			onkeydown={onKeydown}
		/>
		<Button type="submit" class="search-submit">{submitLabel}</Button>
	</form>

	{#if suggest}
		<!-- Evita que el input pierda el foco al pulsar un resultado con el ratón. -->
		<div
			class="panel"
			hidden={!showPanel}
			onmousedown={(e) => e.preventDefault()}
			role="presentation"
		>
			{#if status === 'loading' && results.length === 0}
				<p class="message">Buscando…</p>
			{:else if status === 'error'}
				<p class="message">No se pudo buscar. Revisa tu conexión e inténtalo de nuevo.</p>
			{:else if status === 'done' && results.length === 0}
				<p class="message">No hay productos que coincidan con «{query}».</p>
			{/if}

			<ul id={listId} class="results" role="listbox" aria-label="Productos" bind:this={list}>
				{#each results as result, i (result.id)}
					<li role="presentation">
						<!-- La ruta de producto aún no existe: al crearla, usar resolve(). -->
						<!-- eslint-disable svelte/no-navigation-without-resolve -->
						<a
							id="{id}-option-{i}"
							class="result"
							class:active={i === activeIndex}
							href={suggestionHref(result)}
							role="option"
							aria-selected={i === activeIndex}
							tabindex="-1"
							onclick={close}
							onpointermove={() => (activeIndex = i)}
						>
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
							{#if result.image}
								<img src={result.image} alt="" width="48" height="48" loading="lazy" />
							{:else}
								<span class="thumb-placeholder" aria-hidden="true"></span>
							{/if}
							<span class="result-name">{result.name}</span>
						</a>
					</li>
				{/each}
			</ul>
		</div>

		<p class="visually-hidden" aria-live="polite">
			{#if showPanel && status === 'done'}
				{results.length === 1 ? '1 producto encontrado' : `${results.length} productos encontrados`}
			{/if}
		</p>
	{/if}
</div>

<style>
	.search-wrap {
		--ink: #1f5b3f;
		--surface: #ffffff;

		position: relative;
		width: 100%;
	}

	.search {
		/* Grosor del borde inferior: lo que baja el buscador al activarse. */
		--depth: 0.3rem;

		display: flex;
		width: 100%;
		padding: 0.375rem;
		border-radius: 999px;
		background: var(--surface);
		box-shadow: 0 var(--depth) 0 var(--ink);
		transition:
			transform 120ms ease-out,
			box-shadow 120ms ease-out;
	}

	/* Activo: pierde el borde inferior y baja lo que ocupaba, como una tecla pulsada. */
	.search:focus-within {
		box-shadow: 0 0 0 var(--ink);
		transform: translateY(var(--depth));
		outline: 3px solid #ffd54a;
		outline-offset: 4px;
	}

	input {
		flex: 1;
		min-width: 0;
		padding: 0.75rem 1.25rem;
		border: 0;
		background: transparent;
		font:
			400 1.0625rem/1.4 'Atkinson Hyperlegible',
			system-ui,
			sans-serif;
		color: var(--ink);
	}

	input::placeholder {
		color: #5b7d6c;
	}

	input:focus {
		outline: none;
	}

	/* El botón se hunde con su propio borde; aquí solo se ajusta al hueco del buscador. */
	.search :global(.search-submit) {
		margin-bottom: 0.25rem;
	}

	/* Lista de sugerencias: tarjeta con el mismo contorno y borde inferior que el resto. */
	.panel {
		position: absolute;
		top: calc(100% + 1rem);
		right: 0;
		left: 0;
		z-index: 10;
		overflow: hidden;
		border: 2px solid var(--ink);
		border-radius: 1.25rem;
		background: var(--surface);
		box-shadow: 0 0.3rem 0 var(--ink);
		text-align: left;
	}

	.panel[hidden] {
		display: none;
	}

	.results {
		max-height: min(20rem, 40svh);
		margin: 0;
		padding: 0.375rem;
		overflow-y: auto;
		overscroll-behavior: contain;
		list-style: none;
	}

	.results:empty {
		display: none;
	}

	.result {
		display: flex;
		align-items: center;
		gap: 0.875rem;
		padding: 0.5rem 0.75rem 0.5rem 0.5rem;
		border-radius: 0.875rem;
		color: var(--ink);
		text-decoration: none;
	}

	.result.active {
		background: #ecf6f0;
	}

	.result img,
	.thumb-placeholder {
		flex: none;
		width: 3rem;
		height: 3rem;
		border-radius: 0.625rem;
		object-fit: cover;
		background: #d7f0dc;
	}

	.result-name {
		font-weight: 700;
		line-height: 1.3;
	}

	.message {
		margin: 0;
		padding: 1rem 1.25rem;
		color: #3d5a4f;
	}

	@media (max-width: 30rem) {
		input {
			padding-inline: 1rem;
		}
		.search :global(.search-submit) {
			padding-inline: 1.1rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.search {
			transition: none;
		}
	}
</style>
