import type { Attachment } from 'svelte/attachments';

/** Llama a `callback` cuando se pulsa fuera del elemento (para cerrar menús y desplegables). */
export function clickOutside(callback: () => void): Attachment<HTMLElement> {
	return (node) => {
		const handler = (event: PointerEvent) => {
			if (event.target instanceof Node && !node.contains(event.target)) callback();
		};
		document.addEventListener('pointerdown', handler);
		return () => document.removeEventListener('pointerdown', handler);
	};
}
