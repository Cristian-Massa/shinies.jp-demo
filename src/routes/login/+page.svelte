<script lang="ts">
	import { enhance } from '$app/forms';
	import { tick } from 'svelte';
	import Button from '#lib/components/Button.svelte';
	import Card from '#lib/components/Card.svelte';
	import { STORE_NAME } from '#lib/config.ts';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();

	let submitting = $state(false);
	let showPassword = $state(false);
	let formElement = $state<HTMLFormElement | null>(null);

	let errors = $derived(form?.errors);
</script>

<svelte:head>
	<title>Acceso del equipo | {STORE_NAME}</title>
	<!-- Página interna: fuera de los buscadores. -->
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="page">
	<Card as="section" class="login-card" aria-labelledby="login-title">
		<h1 id="login-title">Acceso del equipo</h1>
		<p class="intro">Solo para quienes trabajan en {STORE_NAME}. Usa el correo de la tienda.</p>

		<form
			method="post"
			novalidate
			bind:this={formElement}
			use:enhance={() => {
				submitting = true;
				return async ({ update }) => {
					// La contraseña se borra siempre; el correo se mantiene si hubo errores.
					await update({ reset: false });
					submitting = false;
					const password = formElement?.querySelector<HTMLInputElement>('#password');
					if (password) password.value = '';
					await tick();
					// Foco al primer campo con error; si el error es general, vuelve al botón
					// (al deshabilitarse durante el envío lo había perdido).
					const target =
						formElement?.querySelector<HTMLElement>('[aria-invalid="true"]') ??
						formElement?.querySelector<HTMLElement>('button[type="submit"]');
					target?.focus();
				};
			}}
		>
			<div class="field">
				<label for="email">Correo del trabajo</label>
				<input
					id="email"
					name="email"
					type="email"
					autocomplete="username"
					inputmode="email"
					value={form?.email ?? ''}
					aria-invalid={errors?.email ? 'true' : undefined}
					aria-describedby={errors?.email ? 'email-error' : undefined}
				/>
				{#if errors?.email}
					<p id="email-error" class="error">{errors.email}</p>
				{/if}
			</div>

			<div class="field">
				<label for="password">Contraseña</label>
				<div class="password">
					<input
						id="password"
						name="password"
						type={showPassword ? 'text' : 'password'}
						autocomplete="current-password"
						aria-invalid={errors?.password ? 'true' : undefined}
						aria-describedby={errors?.password ? 'password-error' : undefined}
					/>
					<button
						type="button"
						class="toggle"
						aria-pressed={showPassword}
						onclick={() => (showPassword = !showPassword)}
					>
						{showPassword ? 'Ocultar' : 'Mostrar'}<span class="visually-hidden"> contraseña</span>
					</button>
				</div>
				{#if errors?.password}
					<p id="password-error" class="error">{errors.password}</p>
				{/if}
			</div>

			<Button type="submit" disabled={submitting}>
				{submitting ? 'Comprobando…' : 'Iniciar sesión'}
			</Button>

			<!-- Avisos generales del formulario, en rojo, debajo de todo. -->
			<div aria-live="polite">
				{#if errors?.form}
					<p class="error form-error" role="alert">{errors.form}</p>
				{/if}
			</div>
		</form>
	</Card>
</div>

<style>
	.page {
		--ink: #1f5b3f;
		--focus-ring: #0f3324;
		--danger: #b3261e;

		display: grid;
		place-items: center;
		min-height: 100svh;
		padding: 8rem 1.5rem 5rem;
		background: #ffffff;
		color: #1f3b31;
	}

	.page :global(.login-card) {
		width: min(26rem, 100%);
	}

	h1 {
		margin: 0 0 0.5rem;
		font-family: 'Gluten Variable', cursive;
		font-size: clamp(2rem, 6vw, 2.5rem);
		font-weight: 800;
		line-height: 1.05;
		color: var(--ink);
	}

	.intro {
		margin: 0 0 1.75rem;
		line-height: 1.5;
		color: #4a6b5c;
	}

	form {
		display: grid;
		gap: 1.25rem;
	}

	.field {
		display: grid;
		gap: 0.5rem;
	}

	label {
		font-weight: 700;
	}

	input {
		width: 100%;
		padding: 0.75rem 1rem;
		border: 2px solid var(--ink);
		border-radius: 999px;
		background: #ffffff;
		font: inherit;
		color: var(--ink);
	}

	input:focus-visible {
		outline: 3px solid var(--focus-ring);
		outline-offset: 2px;
	}

	input[aria-invalid='true'] {
		border-color: var(--danger);
		background: #fff5f4;
	}

	input[aria-invalid='true']:focus-visible {
		outline-color: var(--danger);
	}

	.password {
		position: relative;
	}

	.password input {
		padding-right: 6rem;
	}

	.toggle {
		position: absolute;
		top: 50%;
		right: 0.375rem;
		padding: 0.375rem 0.875rem;
		border: 0;
		border-radius: 999px;
		background: #ecf6f0;
		font: inherit;
		font-size: 0.875rem;
		font-weight: 700;
		color: var(--ink);
		cursor: pointer;
		translate: 0 -50%;
	}

	.toggle:focus-visible {
		outline: 3px solid var(--focus-ring);
		outline-offset: 2px;
	}

	/* Avisos en rojo bajo cada campo y bajo el formulario. */
	.error {
		display: flex;
		gap: 0.375rem;
		margin: 0;
		padding-left: 1rem;
		font-size: 0.9375rem;
		font-weight: 700;
		line-height: 1.4;
		color: var(--danger);
	}

	.error::before {
		content: '!';
		display: inline-grid;
		flex: none;
		place-items: center;
		width: 1.125rem;
		height: 1.125rem;
		margin-top: 0.1rem;
		border-radius: 999px;
		background: var(--danger);
		font-size: 0.75rem;
		color: #ffffff;
	}

	.form-error {
		padding: 0.875rem 1rem;
		border: 2px solid var(--danger);
		border-radius: 1rem;
		background: #fff5f4;
	}
</style>
