// Formato razonable de correo (algo@dominio.ext); la verificación real la hace quien envía el correo.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
	return value.length <= 254 && EMAIL_PATTERN.test(value);
}

/** Valor de texto de un FormData (los archivos o campos ausentes cuentan como vacío). */
export function formText(data: FormData, key: string): string {
	const value = data.get(key);
	return typeof value === 'string' ? value : '';
}
