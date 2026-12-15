<script lang="ts">
	import { resolve } from '$app/paths';
	import { STORE_NAME } from '#lib/config.ts';
	import { LEGAL_LINKS, NAV_LINKS, type NavLink } from '#lib/navigation.ts';

	const year = new Date().getFullYear();

	const columns: { title: string; links: NavLink[] }[] = [
		{ title: 'Empresa', links: LEGAL_LINKS },
		{ title: 'Enlaces', links: NAV_LINKS }
	];
</script>

<footer class="footer">
	<div class="inner">
		<div class="top">
			<a class="brand" href={resolve('/')}>{STORE_NAME}</a>

			{#each columns as column (column.title)}
				{@const titleId = `footer-${column.title.toLowerCase()}`}
				<nav class="column" aria-labelledby={titleId}>
					<h2 id={titleId} class="title">{column.title}</h2>
					<ul>
						{#each column.links as link (link.href)}
							<li>
								<!-- Rutas definidas como datos (algunas aún no existen): no pasan por resolve(). -->
								<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
								<a href={link.href}>{link.label}</a>
							</li>
						{/each}
					</ul>
				</nav>
			{/each}
		</div>

		<p class="copyright">© {year} {STORE_NAME}</p>
	</div>
</footer>

<style>
	.footer {
		--focus-ring: #ffd54a;

		background: #1f5b3f;
		color: #e4f1ea;
		padding: clamp(3rem, 7vw, 4.5rem) 1.5rem 2rem;
	}

	.inner {
		max-width: 76rem;
		margin: 0 auto;
	}

	.top {
		display: grid;
		grid-template-columns: 2fr 1fr 1fr;
		gap: 2.5rem 2rem;
	}

	.brand {
		align-self: start;
		justify-self: start;
		font-family: 'Gluten Variable', cursive;
		font-size: clamp(2.25rem, 5vw, 3rem);
		font-weight: 800;
		line-height: 1;
		color: #ffffff;
		text-decoration: none;
		text-shadow: 0 0.07em 0 #0f3324;
	}

	.title {
		margin: 0 0 1rem;
		font-size: 1.0625rem;
		font-weight: 700;
		color: #ffffff;
	}

	ul {
		display: grid;
		gap: 0.625rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.column a {
		color: #e4f1ea;
		text-decoration: none;
	}

	.column a:hover {
		color: #ffffff;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.brand:focus-visible,
	.column a:focus-visible {
		outline: 3px solid var(--focus-ring);
		outline-offset: 3px;
		border-radius: 0.25rem;
	}

	.copyright {
		margin: clamp(2.5rem, 6vw, 4rem) 0 0;
		padding-top: 1.5rem;
		border-top: 1px solid rgb(255 255 255 / 0.2);
		font-size: 0.9375rem;
		color: #bcd8c9;
	}

	@media (max-width: 40rem) {
		.top {
			grid-template-columns: 1fr 1fr;
		}

		.brand {
			grid-column: 1 / -1;
		}
	}
</style>
