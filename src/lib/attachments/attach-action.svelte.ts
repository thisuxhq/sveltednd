/**
 * Runs a drag and drop action as a Svelte attachment.
 *
 * Svelte re-runs an attachment when state it read changes: it tears the old one
 * down and attaches a new one. For drag and drop that is destructive, because
 * tearing down a draggable or droppable ends the drag in progress. So the action
 * is set up without tracking, and a nested effect passes later options to its
 * `update()`, which is what `use:` does.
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
 * Reads the options an action applies on `update()`, so in-place changes to a
 * `$state` object are tracked too. `dragData` is not read deeply: the action keeps
 * a reference to it, so changes inside it need no update.
 */
function trackOptions(options: Partial<DraggableOptions<unknown>>): void {
	const { attributes, keyboard } = options;
	void { ...options, ...attributes, ...(typeof keyboard === 'object' ? keyboard : {}) };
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
		const handle = untrack(() => action(element, getOptions()));

		// Outside an effect (an attachment called by hand) there is nothing to track
		if ($effect.tracking()) {
			let initial = true;

			$effect.pre(() => {
				const next = getOptions();
				trackOptions(next);

				if (initial) {
					initial = false;
					return;
				}

				// Untracked, because `update()` reads and writes `dndState`
				untrack(() => handle.update(next));
			});
		}

		return () => handle.destroy();
	};
}
