import { fail } from '@sveltejs/kit';
import { formText, isValidEmail } from '#lib/server/utils/validation.ts';
import type { Actions } from './$types';

const MIN_PASSWORD_LENGTH = 8;

export interface LoginErrors {
	email?: string;
	password?: string;
	/** Error del formulario completo (no de un campo). */
	form?: string;
}

export const actions: Actions = {
	default: async ({ request }) => {
		const data = await request.formData();
		const email = formText(data, 'email').trim();
		// La contraseña solo se valida aquí: no se guarda, no se registra y nunca se devuelve.
		const password = formText(data, 'password');

		const errors: LoginErrors = {};
		if (!email) errors.email = 'Escribe tu correo del trabajo.';
		else if (!isValidEmail(email)) errors.email = 'Revisa el correo: falta la @ o el dominio.';

		if (!password) errors.password = 'Escribe tu contraseña.';
		else if (password.length < MIN_PASSWORD_LENGTH)
			errors.password = `La contraseña tiene al menos ${MIN_PASSWORD_LENGTH} caracteres.`;

		if (errors.email || errors.password) return fail(400, { email, errors });

		// Tienda de demostración: no hay cuentas de empleados contra las que comprobar.
		const demoError: LoginErrors = {
			form: 'El acceso del equipo no está habilitado en esta tienda de demostración.'
		};
		return fail(403, { email, errors: demoError });
	}
};
