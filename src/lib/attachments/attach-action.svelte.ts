/**
 * Runs a drag and drop action as a Svelte attachment.
 *
 * Svelte re-runs an attachment when state it read changes: it tears the old one
 * down and attaches a new one. For drag and drop that is destructive, because
 * tearing down a draggable or droppable ends the drag in progress. So a nested effect
 * reads the options, and passes later ones to the action's `update()` as `use:` does.
 *
 * This is the same idea as `fromAction` from `svelte/attachments`. We do not
 * import that, because the module does not exist below Svelte 5.29 and the actions
 * still support those versions.
 *
 * @module attachments/attach-action
 */

import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { DraggableOptions } from '$lib/types/index.js';

/** The part of an action's return value that an attachment needs. */
interface ActionHandle<O> {
	update(options: O): void;
	destroy(): void;
}

/**
 * Copies the options, so an effect also tracks in-place changes to a `$state`
 * object. `dragData` and `callbacks` stay by reference: the action reads them when
 * an event fires, so changes inside them need no update.
 */
function readOptions<O extends Partial<DraggableOptions<unknown>>>(options: O): O {
	const { attributes, keyboard } = options;
	return {
		...options,
		attributes: attributes && { ...attributes },
		keyboard: typeof keyboard === 'object' ? { ...keyboard } : keyboard
	};
}

/**
 * @param action - `draggable` or `droppable`
 * @param options - Options, or a getter that is read again when its state changes
 */
export function attachAction<O extends object>(
	action: (node: HTMLElement, options: O) => ActionHandle<O>,
	options: O | (() => O)
): Attachment<HTMLElement> {
	const getOptions = typeof options === 'function' ? (options as () => O) : () => options;

	return (element) => {
		let handle: ActionHandle<O> | undefined;

		function apply() {
			const next = readOptions(getOptions());

			// Untracked, because the actions read and write `dndState`
			untrack(() => {
				if (handle) handle.update(next);
				else handle = action(element, next);
			});
		}

		// Outside an effect (an attachment called by hand) there is nothing to track
		if ($effect.tracking()) $effect.pre(apply);
		else apply();

		return () => handle?.destroy();
	};
}
