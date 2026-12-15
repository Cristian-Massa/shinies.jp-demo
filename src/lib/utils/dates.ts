const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * Día de la semana (0 = lunes) y minutos desde medianoche en una zona horaria,
 * sea cual sea la del navegador.
 */
export function zonedWeekdayAndMinutes(
	timeZone: string,
	date = new Date()
): { weekday: number; minutes: number } {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone,
		weekday: 'short',
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23'
	}).formatToParts(date);
	const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
	return {
		weekday: WEEKDAYS.indexOf(get('weekday')),
		minutes: Number(get('hour')) * 60 + Number(get('minute'))
	};
}

/** "HH:MM" → minutos desde medianoche. */
export function timeToMinutes(time: string): number {
	const [hours, minutes] = time.split(':').map(Number);
	return hours * 60 + minutes;
}
