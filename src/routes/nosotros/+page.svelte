<script lang="ts">
	import Accordion from '#lib/components/Accordion.svelte';
	import Card from '#lib/components/Card.svelte';
	import { STORE_NAME } from '#lib/config.ts';
	import { FAQ, OPENING_HOURS, STORE_LOCATION } from '#lib/content/store-info.ts';
	import { timeToMinutes, zonedWeekdayAndMinutes } from '#lib/utils/dates.ts';

	const { lat, lon } = STORE_LOCATION;
	// Mapa de OpenStreetMap incrustado (sin claves de API), centrado en la tienda.
	const DELTA = 0.006;
	const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - DELTA},${lat - DELTA / 2},${lon + DELTA},${lat + DELTA / 2}&layer=mapnik&marker=${lat},${lon}`;
	const mapLink = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=17/${lat}/${lon}`;

	// Solo en el cliente: depende de la hora actual en Montevideo (en SSR quedaría desfasado).
	let now = $state<{ weekday: number; minutes: number } | null>(null);
	$effect(() => {
		const update = () => (now = zonedWeekdayAndMinutes(STORE_LOCATION.timeZone));
		update();
		const timer = setInterval(update, 60_000);
		return () => clearInterval(timer);
	});

	let isOpenNow = $derived.by(() => {
		if (!now) return null;
		const today = OPENING_HOURS[now.weekday];
		if (!today?.open || !today.close) return false;
		return now.minutes >= timeToMinutes(today.open) && now.minutes < timeToMinutes(today.close);
	});
</script>

<svelte:head>
	<title>Nosotros | {STORE_NAME}</title>
	<meta
		name="description"
		content="Tienda de cartas, sobres y peluches japoneses en Montevideo. Preguntas frecuentes, dirección y horarios."
	/>
</svelte:head>

<div class="page">
	<div class="inner">
		<header class="intro">
			<h1>Nosotros</h1>
			<p>
				Somos una tienda pequeña de Montevideo dedicada a lo que llega de Japón: sobres recién
				salidos, cartas sueltas revisadas a mano y peluches para la repisa. Abrimos para que
				coleccionar no dependa de esperar meses un envío.
			</p>
		</header>

		<div class="grid">
			<Card as="section" class="faq" aria-labelledby="faq-title">
				<h2 id="faq-title">Preguntas frecuentes</h2>
				<Accordion items={FAQ} />
			</Card>

			<Card as="section" class="location" aria-labelledby="location-title">
				<h2 id="location-title">Dónde estamos</h2>
				<address>
					<span class="street">{STORE_LOCATION.street}</span>
					<span>{STORE_LOCATION.city}</span>
					<a href="tel:{STORE_LOCATION.phone.replaceAll(' ', '')}">{STORE_LOCATION.phone}</a>
				</address>
				<div class="map">
					<iframe title="Mapa con la ubicación de la tienda" src={mapSrc} loading="lazy"></iframe>
				</div>
				<!-- Enlace externo: no es una ruta de la app. -->
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a class="map-link" href={mapLink} target="_blank" rel="noopener noreferrer">
					Abrir en el mapa<span class="visually-hidden"> (se abre en otra pestaña)</span>
				</a>
			</Card>

			<Card as="section" class="hours" aria-labelledby="hours-title">
				<div class="hours-head">
					<h2 id="hours-title">Horarios</h2>
					{#if isOpenNow !== null}
						<p class="status" class:open={isOpenNow}>
							{isOpenNow ? 'Abierto ahora' : 'Cerrado ahora'}
						</p>
					{/if}
				</div>
				<table>
					<caption class="visually-hidden">Horario de la tienda, hora de Uruguay</caption>
					<tbody>
						{#each OPENING_HOURS as { day, open, close }, i (day)}
							<tr
								class:today={now?.weekday === i}
								aria-current={now?.weekday === i ? 'date' : undefined}
							>
								<th scope="row">{day}</th>
								<td>{open && close ? `${open} a ${close}` : 'Cerrado'}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</Card>
		</div>
	</div>
</div>

<style>
	.page {
		--ink: #1f5b3f;
		--focus-ring: #0f3324;

		background: #ffffff;
		color: #1f3b31;
		/* Hueco para el navbar flotante. */
		padding: 8rem 1.5rem clamp(4rem, 10vw, 7rem);
	}

	.inner {
		max-width: 76rem;
		margin: 0 auto;
	}

	.intro {
		max-width: 44rem;
		margin-bottom: clamp(2.5rem, 6vw, 4rem);
	}

	h1 {
		margin: 0 0 1rem;
		font-family: 'Gluten Variable', cursive;
		font-size: clamp(2.75rem, 6vw, 4rem);
		font-weight: 800;
		line-height: 1;
		color: var(--ink);
	}

	.intro p {
		margin: 0;
		font-size: 1.125rem;
		line-height: 1.6;
	}

	/* FAQ a la izquierda ocupando dos filas; dirección y horarios, una cada uno a la derecha. */
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
		grid-template-rows: auto auto;
		gap: 2rem;
	}

	.grid :global(.faq) {
		grid-row: span 2;
	}

	h2 {
		margin: 0 0 1rem;
		font-family: 'Gluten Variable', cursive;
		font-size: clamp(1.5rem, 2.6vw, 1.875rem);
		font-weight: 800;
		color: var(--ink);
	}

	#faq-title {
		margin-bottom: 0.25rem;
	}

	address {
		display: grid;
		gap: 0.25rem;
		margin-bottom: 1.25rem;
		font-style: normal;
		line-height: 1.5;
	}

	.street {
		font-weight: 700;
	}

	address a,
	.map-link {
		width: fit-content;
		font-weight: 700;
		color: var(--ink);
		text-decoration: underline;
		text-decoration-color: #b9d6c6;
		text-underline-offset: 0.2em;
	}

	address a:hover,
	.map-link:hover {
		text-decoration-color: currentColor;
	}

	address a:focus-visible,
	.map-link:focus-visible {
		outline: 3px solid var(--focus-ring);
		outline-offset: 2px;
		border-radius: 0.25rem;
	}

	/* Si la FAQ crece, el alto extra de la tarjeta lo aprovecha el mapa. */
	.grid :global(.location) {
		display: flex;
		flex-direction: column;
	}

	.map {
		flex: 1;
		overflow: hidden;
		min-height: 14rem;
		aspect-ratio: 4 / 3;
		border: 2px solid var(--ink);
		border-radius: 1rem;
		background: #d7f0dc;
	}

	iframe {
		display: block;
		width: 100%;
		height: 100%;
		border: 0;
	}

	.map-link {
		display: inline-block;
		margin-top: 0.875rem;
	}

	.hours-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem 1rem;
		margin-bottom: 0.75rem;
	}

	.hours-head h2 {
		margin: 0;
	}

	.status {
		margin: 0;
		padding: 0.25rem 0.75rem;
		border: 2px solid currentColor;
		border-radius: 999px;
		font-size: 0.875rem;
		font-weight: 700;
		color: #9a2c1f;
	}

	.status.open {
		color: var(--ink);
		background: #d7f0dc;
	}

	table {
		width: 100%;
		border-collapse: collapse;
	}

	th,
	td {
		padding: 0.625rem 0.75rem;
	}

	tr + tr :is(th, td) {
		border-top: 2px dashed #e1efe6;
	}

	th {
		font-weight: 400;
		text-align: left;
		color: #4a6b5c;
	}

	td {
		font-weight: 700;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}

	/* Hoy: fila resaltada como la píldora del enlace actual del navbar. */
	tr.today :is(th, td) {
		background: #fff0b8;
		color: #1f3b31;
	}

	tr.today th {
		font-weight: 700;
		border-radius: 0.75rem 0 0 0.75rem;
	}

	tr.today td {
		border-radius: 0 0.75rem 0.75rem 0;
	}

	tr.today :is(th, td),
	tr.today + tr :is(th, td) {
		border-top-color: transparent;
	}

	@media (max-width: 56rem) {
		.grid {
			grid-template-columns: 1fr;
		}
		.grid :global(.faq) {
			grid-row: auto;
		}
	}

	@media (max-width: 30rem) {
		.page {
			padding-inline: 1rem;
		}
	}
</style>
