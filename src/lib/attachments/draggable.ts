/**
 * Draggable attachment factory for `{@attach ...}` (Svelte 5.29+).
 *
 * Prefer this over `use:draggable` when targeting **components** that spread
 * props onto a root element. On plain HTML elements both APIs work.
 *
 * @module attachments/draggable
 */

import type { Attachment } from 'svelte/attachments';
import { attachAction } from './attach-action.svelte.js';
import { draggable as draggableAction } from '$lib/actions/draggable.js';
import type { DraggableOptions } from '$lib/types/index.js';

/**
 * Creates a draggable [attachment](https://svelte.dev/docs/svelte/@attach).
 *
 * Pass a **getter** when options depend on reactive state. Changes then update the
 * running action, so they are safe during a drag. State read in a plain options
 * object makes Svelte re-run the `{@attach ...}` expression, which re-attaches.
 *
 * @typeParam T - Payload type for `dragData`
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   import { attachDraggable } from '@thisux/sveltednd';
 *   import type { Task } from './types';
 *
 *   let task = $state<Task>({ id: '1', title: 'Ship it' });
 * </script>
 *
 * <div {@attach attachDraggable({ container: 'list', dragData: task })}>
 *   {task.title}
 * </div>
 *
 * <Card {@attach attachDraggable(() => ({ container: 'list', dragData: task }))}>
 *   {task.title}
 * </Card>
 * ```
 *
 * @example
 * Explicit generic when inference is not enough:
 * ```svelte
 * <div {@attach attachDraggable<Task>(() => ({ container: 'list', dragData: task }))}>
 * ```
 */
export function attachDraggable<T = unknown>(
	options: DraggableOptions<T> | (() => DraggableOptions<T>)
): Attachment<HTMLElement> {
	return attachAction<DraggableOptions<T>>(draggableAction, options);
}
