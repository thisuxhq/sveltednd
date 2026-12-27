import { mount, unmount } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dndState, resetDndState } from '../stores/dnd.svelte.js';
import type { DraggableOptions } from '../types/index.js';
import { _testing as sessionTesting } from '../utils/keyboard-session.js';
import { destroyLiveRegion } from '../utils/live-region.js';
import { attachDraggable, attachDroppable } from './index.js';
import Conditional from './Conditional.spec.svelte';
import KeyboardList from './KeyboardList.spec.svelte';

/** Let Svelte flush pending effects. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('attachments update in place', () => {
	let node: HTMLElement;
	let cleanups: Array<() => void>;

	/** Runs an attachment in an effect, as Svelte does for `{@attach ...}`. */
	async function attach(attachment: Attachment<HTMLElement>) {
		const stop = $effect.root(() => {
			$effect(() => attachment(node));
		});
		cleanups.push(stop);
		await settle();
		return stop;
	}

	const press = () => node.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
	const release = () => document.dispatchEvent(new PointerEvent('pointercancel'));

	beforeEach(() => {
		sessionTesting.reset();
		resetDndState();
		cleanups = [];
		node = document.createElement('div');
		document.body.appendChild(node);
	});

	afterEach(() => {
		for (const cleanup of cleanups) cleanup();
		node.remove();
		sessionTesting.reset();
		destroyLiveRegion();
	});

	describe('attachDraggable', () => {
		it('keeps a drag running when options change, then uses the new options', async () => {
			let container = $state('0');
			await attach(attachDraggable(() => ({ container, dragData: 'item' })));

			press();
			await settle();
			container = '1';
			await settle();

			expect(dndState.isDragging).toBe(true);
			expect(dndState.sourceContainer).toBe('0');
			expect(node.classList.contains('dragging')).toBe(true);

			release();
			expect(dndState.isDragging).toBe(false);
			expect(node.classList.contains('dragging')).toBe(false);

			press();
			expect(dndState.sourceContainer).toBe('1');
			release();
		});

		it('swaps draggingClass during a drag', async () => {
			let draggingClass = $state('first one');
			await attach(
				attachDraggable(() => ({
					container: 'a',
					dragData: 'item',
					attributes: { draggingClass }
				}))
			);

			press();
			expect(node.className).toBe('first one');
			await settle();

			draggingClass = 'second';
			await settle();
			expect(dndState.isDragging).toBe(true);
			expect(node.className).toBe('second');

			release();
			expect(node.className).toBe('');
		});

		it('follows in-place changes to a $state options object', async () => {
			const options = $state<DraggableOptions<string>>({
				container: 'a',
				dragData: 'item',
				attributes: { draggingClass: 'first' }
			});
			await attach(attachDraggable(options));

			options.disabled = true;
			await settle();
			expect(node.draggable).toBe(false);

			options.disabled = false;
			options.attributes!.draggingClass = 'second';
			await settle();
			expect(node.draggable).toBe(true);

			press();
			expect(node.className).toBe('second');
			release();
		});

		it('stops updating after it is removed', async () => {
			let disabled = $state(false);
			const stop = await attach(
				attachDraggable(() => ({ container: 'a', dragData: 'item', disabled }))
			);

			stop();
			disabled = true;
			await settle();

			expect(node.draggable).toBe(true);
			press();
			expect(dndState.isDragging).toBe(false);
		});
	});

	describe('attachDroppable', () => {
		it('follows option changes', async () => {
			let container = $state('a');
			await attach(attachDroppable(() => ({ container })));
			expect(node.getAttribute('data-sveltednd-droppable')).toBe('a');

			container = 'b';
			await settle();
			expect(node.getAttribute('data-sveltednd-droppable')).toBe('b');
		});

		it.each([
			['an element', false],
			['a component', true]
		])('keeps invalidDrop when options read dndState on %s', async (_, useComponent) => {
			const onAccept = vi.fn();
			const app = mount(Conditional, {
				target: document.body,
				props: { fruit: { name: 'banana', color: 'yellow' }, onAccept, useComponent }
			});
			cleanups.push(() => void unmount(app));
			await settle();

			const zone = document.getElementById('zone')!;
			const fire = async (el: Element, type: string) => {
				el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true }));
				await settle();
			};

			await fire(document.getElementById('fruit')!, 'dragstart');
			await fire(zone, 'dragenter');
			await fire(zone, 'dragover');

			expect(dndState.invalidDrop).toBe(true);
			expect(dndState.targetContainer).toBe('target');
			expect(zone.classList.contains('invalid')).toBe(true);
			expect(zone.classList.contains('valid')).toBe(false);

			await fire(zone, 'drop');
			expect(onAccept).not.toHaveBeenCalled();
		});
	});

	it('announces a keyboard drop that changes the row index', async () => {
		const onDragEnd = vi.fn();
		const app = mount(KeyboardList, { target: document.body, props: { onDragEnd } });
		cleanups.push(() => void unmount(app));
		await settle();

		const rows = () => [...document.querySelectorAll('.row')].map((el) => el.textContent?.trim());
		const key = async (el: EventTarget, name: string) => {
			el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));
			await settle();
		};

		await key(document.querySelector('.row')!, ' ');
		await key(document, 'ArrowDown');
		await key(document, ' ');

		expect(rows()).toEqual(['Beta', 'Alpha', 'Gamma']);
		expect(onDragEnd).toHaveBeenCalledTimes(1);
		await vi.waitFor(() =>
			expect(document.querySelector('[aria-live="assertive"]')?.textContent).toBe(
				'Alpha dropped. Final position 2 of 3.'
			)
		);
	});
});
