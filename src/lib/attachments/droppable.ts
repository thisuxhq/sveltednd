/**
 * Droppable attachment factory for `{@attach ...}` (Svelte 5.29+).
 *
 * Prefer this over `use:droppable` when targeting **components** that spread
 * props onto a root element. On plain HTML elements both APIs work.
 *
 * @module attachments/droppable
 */

import type { Attachment } from 'svelte/attachments';
import { attachAction } from './attach-action.svelte.js';
import { droppable as droppableAction } from '$lib/actions/droppable.js';
import type { DragDropOptions } from '$lib/types/index.js';

/**
 * Creates a droppable [attachment](https://svelte.dev/docs/svelte/@attach).
 *
 * Pass a **getter** when options depend on reactive state. Changes then update the
 * running action, so they are safe during a drag. State read in a plain options
 * object makes Svelte re-run the `{@attach ...}` expression, which re-attaches.
 *
 * @typeParam T - Payload type for dropped items
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   import { attachDroppable, type DragDropState } from '@thisux/sveltednd';
 *   import type { Task } from './types';
 *
 *   function handleDrop(state: DragDropState<Task>) {
 *     // update your lists
 *   }
 * </script>
 *
 * <Column
 *   {@attach attachDroppable<Task>(() => ({
 *     container: 'todo',
 *     callbacks: { onDrop: handleDrop }
 *   }))}
 * >
 *   <!-- cards -->
 * </Column>
 * ```
 */
export function attachDroppable<T = unknown>(
	options: DragDropOptions<T> | (() => DragDropOptions<T>)
): Attachment<HTMLElement> {
	return attachAction<DragDropOptions<T>>(droppableAction, options);
}
