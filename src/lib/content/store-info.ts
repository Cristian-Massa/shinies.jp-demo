// Datos de la tienda física. TODOS FICTICIOS: es una tienda de demostración.

export interface FaqItem {
	question: string;
	answer: string;
}

export interface OpeningHours {
	/** Nombre del día, empezando por el lunes. */
	day: string;
	/** `null` si ese día está cerrado. Horas en formato 24 h ("HH:MM"). */
	open: string | null;
	close: string | null;
}

export const STORE_LOCATION = {
	street: 'Av. 18 de Julio 1825, local 12',
	city: '11200 Montevideo, Uruguay',
	phone: '+598 2401 2345',
	/** Hora local de la tienda, para saber si está abierta ahora. */
	timeZone: 'America/Montevideo',
	// Coordenadas aproximadas para el mapa (la dirección es inventada).
	lat: -34.9008,
	lon: -56.1722
};

export const OPENING_HOURS: OpeningHours[] = [
	{ day: 'Lunes', open: '11:00', close: '20:00' },
	{ day: 'Martes', open: '11:00', close: '20:00' },
	{ day: 'Miércoles', open: '11:00', close: '20:00' },
	{ day: 'Jueves', open: '11:00', close: '20:00' },
	{ day: 'Viernes', open: '11:00', close: '21:00' },
	{ day: 'Sábado', open: '10:00', close: '21:00' },
	{ day: 'Domingo', open: null, close: null }
];

export const FAQ: FaqItem[] = [
	{
		question: '¿Las cartas y los sobres son originales?',
		answer:
			'Sí. Todo lo que vendemos llega sellado desde distribuidores oficiales de Japón. Las cartas sueltas las revisamos una por una antes de publicarlas.'
	},
	{
		question: '¿Hacen envíos a todo Uruguay?',
		answer:
			'Sí, enviamos a todo el país por agencia, en 24 a 72 horas hábiles. En Montevideo, si compras antes de las 14:00, te lo llevamos el mismo día.'
	},
	{
		question: '¿Puedo retirar mi compra en el local?',
		answer:
			'Claro, el retiro es gratis. Te avisamos por WhatsApp cuando el pedido está listo y lo guardamos durante 15 días.'
	},
	{
		question: '¿Qué significan los estados de las cartas sueltas?',
		answer:
			'Near Mint es como recién salida del sobre. Excelente puede tener algún detalle mínimo que solo se ve de cerca. Jugada tiene marcas visibles en bordes o esquinas, pero está completa y sin dobleces.'
	},
	{
		question: '¿Compran o intercambian cartas?',
		answer:
			'Sí, los sábados de 10:00 a 14:00 tasamos cartas en el local. Puedes cobrarlas en efectivo o usar el valor como crédito en la tienda, con un 10% extra.'
	},
	{
		question: '¿Puedo reservar sobres de una expansión que todavía no salió?',
		answer:
			'Sí. Abrimos la preventa unas semanas antes del lanzamiento en Japón. Reservas con una seña del 30% y pagas el resto cuando llega el stock, que suele ser entre 10 y 15 días después del lanzamiento.'
	},
	{
		question: '¿Organizan torneos o juntadas?',
		answer:
			'Sí, el último sábado de cada mes hacemos un torneo casual en el local, a partir de las 16:00. La inscripción es gratis y hay sobres de premio. Avisamos las fechas en Instagram.'
	},
	{
		question: '¿Venden cartas en otros idiomas además del japonés?',
		answer:
			'Nos especializamos en japonés, pero también traemos algunos sobres en coreano. Las cartas sueltas en inglés o español las conseguimos por encargo: escríbenos con la que buscas.'
	},
	{
		question: '¿Pueden conseguirme una carta que no está en la web?',
		answer:
			'Seguramente. Escríbenos por WhatsApp con el nombre, el número de la carta y el estado que buscas. Te pasamos precio y plazo en 48 horas, sin compromiso.'
	},
	{
		question: '¿Hacen paquetes para regalo?',
		answer:
			'Sí, el envoltorio para regalo es gratis. Márcalo al finalizar la compra y, si quieres, agrega una tarjeta con tu mensaje.'
	},
	{
		question: '¿Qué medios de pago aceptan?',
		answer:
			'En la web, Mercado Pago y tarjetas de crédito o débito. En el local también aceptamos efectivo y transferencia bancaria.'
	},
	{
		question: '¿Puedo devolver un producto?',
		answer:
			'Tienes 30 días para devolver productos sellados y sin abrir. Por razones obvias, los sobres abiertos no tienen devolución.'
	}
];
