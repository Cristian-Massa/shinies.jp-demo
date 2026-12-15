import { createContext } from 'svelte';

/** Estado compartido de la "carcasa" de la página (navbar, etc.) entre layout y páginas. */
export class PageChrome {
	/** Cuánto ha entrado el contenido final del hero (0–1); el navbar lo sigue en la portada. */
	heroReveal = $state(0);
}

export const [getChrome, setChrome] = createContext<PageChrome>();
