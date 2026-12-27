<script lang="ts">
	import { tick } from 'svelte';
	import { flip } from 'svelte/animate';
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import { attachDraggable, attachDroppable, dndState, type DragDropState } from '$lib/index.js';

	type Card = { id: number; title: string; text: string; column: string };

	const columns = ['to do', 'in progress', 'done'];

	let cards = $state.raw<Card[]>([
		{
			id: 1,
			title: 'design system updates',
			text: 'refresh the colours and buttons',
			column: 'to do'
		},
		{ id: 2, title: 'api documentation', text: 'document the new endpoints', column: 'to do' },
		{ id: 3, title: 'user research', text: 'interview five customers', column: 'in progress' },
		{ id: 4, title: 'performance audit', text: 'find the slow pages', column: 'in progress' },
		{ id: 5, title: 'bug fixes', text: 'sign-in works again', column: 'done' }
	]);

	let board: HTMLElement;

	// The library starts a drag as soon as a card is pressed. The board waits for real
	// movement before it shows anything, so a plain click doesn't flash.
	let lifted = $state<{ id: number; height: number } | null>(null);
	const moving = $derived(dndState.isDragging ? lifted : null);
	const target = $derived(moving ? dndState.targetContainer : null);
	const movingFrom = $derived(cards.find((card) => card.id === moving?.id)?.column);

	// The browser draws a dragged card for the mouse, but nothing for touch, so the
	// board draws its own copy under the finger.
	let press: { x: number; y: number; left: number; top: number; width: number } | null = null;
	let ghost = $state<{ card: Card; x: number; y: number; width: number } | null>(null);

	function lift(card: Card, node: HTMLElement) {
		lifted = { id: card.id, height: node.offsetHeight };
	}

	function onKeyboardLift({ dragInput }: DragDropState, card: Card) {
		const node = board.querySelector<HTMLElement>(`[data-card="${card.id}"]`);
		if (dragInput === 'keyboard' && node) lift(card, node);
	}

	function settle() {
		lifted = null;
		ghost = null;
		press = null;
	}

	async function onDrop({ draggedItem, targetContainer, dragInput }: DragDropState<Card>) {
		settle();
		const card = cards.find((c) => c.id === draggedItem.id);
		if (!card || !targetContainer || card.column === targetContainer) return;
		cards = [...cards.filter((c) => c !== card), { ...card, column: targetContainer }];
		if (dragInput === 'keyboard') {
			// The card is a new element in its new column; keep focus on it
			await tick();
			board.querySelector<HTMLElement>(`[data-card="${card.id}"]`)?.focus();
		}
	}

	function onMouseDragStart(event: DragEvent, card: Card) {
		const node = event.currentTarget as HTMLElement;
		const box = node.getBoundingClientRect();
		const holder = document.createElement('div');
		const copy = node.cloneNode(true) as HTMLElement;
		holder.className = 'drag-image';
		copy.classList.remove('dragging-card');
		copy.classList.add('floating');
		copy.style.width = `${box.width}px`;
		holder.append(copy);
		node.parentElement?.append(holder);
		// 40px is the holder's padding, which leaves room for the tilt and shadow
		event.dataTransfer?.setDragImage(
			holder,
			event.clientX - box.left + 40,
			event.clientY - box.top + 40
		);
		setTimeout(() => {
			holder.remove();
			if (dndState.isDragging) lift(card, node);
		});
	}

	function onPointerDown(event: PointerEvent) {
		if (event.pointerType === 'mouse') return;
		const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
		press = {
			x: event.clientX,
			y: event.clientY,
			left: box.left,
			top: box.top,
			width: box.width
		};
	}

	function onPointerMove(event: PointerEvent, card: Card) {
		if (!press) return;
		const dx = event.clientX - press.x;
		const dy = event.clientY - press.y;
		if (!ghost && Math.hypot(dx, dy) < 4) return;
		if (!ghost) lift(card, event.currentTarget as HTMLElement);
		ghost = { card, x: press.left + dx, y: press.top + dy, width: press.width };
	}

	function endTouch() {
		press = null;
		ghost = null;
	}

	function land(_node: Element) {
		return {
			duration: prefersReducedMotion.current ? 0 : 220,
			easing: cubicOut,
			css: (t: number) => `transform: scale(${1.03 - 0.03 * t}); opacity: ${0.6 + 0.4 * t}`
		};
	}
</script>

<div class="board" bind:this={board}>
	{#each columns as column (column)}
		{@const items = cards.filter((card) => card.column === column)}
		<section
			aria-label={column}
			class:target={target === column}
			{@attach attachDroppable<Card>(() => ({
				container: column,
				attributes: { dragOverClass: 'over-column' },
				callbacks: { onDrop }
			}))}
		>
			<div class="heading">
				<h2>{column}</h2>
				<p>{items.length}</p>
			</div>
			<ul>
				{#each items as card (card.id)}
					<li
						data-card={card.id}
						class="card"
						class:slot={moving?.id === card.id}
						animate:flip={{ duration: prefersReducedMotion.current ? 0 : 200 }}
						in:land
						ondragstart={(event) => onMouseDragStart(event, card)}
						onpointerdown={onPointerDown}
						onpointermove={(event) => onPointerMove(event, card)}
						onpointerup={endTouch}
						onpointercancel={endTouch}
						{@attach attachDraggable(() => ({
							container: column,
							dragData: card,
							keyboard: {
								announcements: {
									grabbed: () =>
										`${card.title} picked up from ${column}. use the arrow keys to choose a column, space to drop, escape to cancel.`,
									moved: ({ targetContainer }) => `${card.title}, over ${targetContainer}.`,
									dropped: () => `${card.title} dropped.`,
									cancelled: () => `${card.title} stays in ${column}.`
								}
							},
							attributes: { draggingClass: 'dragging-card' },
							callbacks: { onDragStart: (state) => onKeyboardLift(state, card), onDragEnd: settle }
						}))}
					>
						<p class="title">{card.title}</p>
						<p class="text">{card.text}</p>
					</li>
				{/each}
				{#if moving && target === column && movingFrom !== column}
					<li class="card slot" style:height="{moving.height}px" aria-hidden="true"></li>
				{/if}
			</ul>
		</section>
	{/each}

	{#if ghost}
		<div
			class="card floating touch"
			aria-hidden="true"
			style:width="{ghost.width}px"
			style:translate="{ghost.x}px {ghost.y}px"
		>
			<p class="title">{ghost.card.title}</p>
			<p class="text">{ghost.card.text}</p>
		</div>
	{/if}
</div>

<style>
	.board {
		display: grid;
		gap: 8px;
		padding-inline: 12px;
	}

	section {
		min-width: 0;
		padding: 14px;
		border-radius: 24px;
		background: #f0f0f0;
		transition: background-color 0.18s ease;
	}

	section.target {
		background: var(--yellow);
	}

	.heading {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		padding: 2px 8px 12px;
	}

	h2 {
		font-size: 24px;
		font-weight: 600;
		line-height: 30px;
		letter-spacing: -0.03em;
	}

	.heading p {
		color: var(--grey);
		font-size: 16px;
		line-height: 24px;
	}

	.target .heading p {
		color: var(--ink);
	}

	ul {
		position: relative;
		display: grid;
		gap: 6px;
	}

	.card {
		padding: 13px 16px;
		border-radius: 14px;
		background: #fff;
		cursor: grab;
		-webkit-touch-callout: none;
	}

	.card:focus-visible {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}

	.slot {
		background: #e4e4e4;
		transition: none;
	}

	.target .slot {
		background: #e9c500;
	}

	.slot > * {
		visibility: hidden;
	}

	.title {
		font-size: 18px;
		font-weight: 600;
		line-height: 24px;
		letter-spacing: -0.02em;
	}

	.text {
		display: none;
		margin-top: 4px;
		color: var(--grey);
		font-size: 16px;
		line-height: 24px;
	}

	.floating {
		rotate: -3deg;
		box-shadow:
			0 20px 40px rgb(8 11 20 / 0.18),
			0 2px 6px rgb(8 11 20 / 0.1);
	}

	.touch {
		position: fixed;
		z-index: 20;
		top: 0;
		left: 0;
		pointer-events: none;
	}

	/* Has to be rendered for the browser to take its picture, so it sits off screen */
	.board :global(.drag-image) {
		position: fixed;
		top: -1000px;
		left: 0;
		padding: 40px;
	}

	/* The library's own drop line, loaded by the other demos */
	.board :global(:is(.drop-before, .drop-after))::before,
	.board :global(:is(.drop-before, .drop-after))::after {
		content: none;
	}

	@media (min-width: 768px) {
		.board {
			grid-template-columns: repeat(3, 1fr);
			gap: 12px;
			padding-inline: 32px;
		}

		section {
			min-height: 480px;
			padding: 20px;
		}

		.heading {
			padding: 4px 8px 20px;
		}

		h2 {
			font-size: 28px;
			line-height: 34px;
		}

		.heading p {
			font-size: 18px;
		}

		ul {
			gap: 8px;
		}

		.card {
			padding: 18px 20px;
			border-radius: 16px;
		}

		.title {
			font-size: 20px;
			line-height: 26px;
		}

		.text {
			display: block;
		}
	}
</style>
