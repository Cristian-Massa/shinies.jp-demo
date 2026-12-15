// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		interface PageData {
			/** La página tiene un hero que decide cuándo entra el navbar (oculto hasta entonces). */
			navbarFollowsHero?: boolean;
		}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
