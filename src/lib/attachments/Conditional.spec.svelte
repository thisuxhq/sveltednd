<script lang="ts">
	import { dndState } from '$lib/stores/dnd.svelte.js';
	import type { DragDropState } from '$lib/types/index.js';
	import Box from './Box.spec.svelte';
	import { attachDraggable, attachDroppable } from './index.js';

	interface Fruit {
		name: string;
		color: string;
	}

	interface Props {
		fruit: Fruit;
		onAccept: (fruit: Fruit) => void;
		useComponent: boolean;
	}

	let { fruit, onAccept, useComponent }: Props = $props();

	const redOnly = attachDroppable<Fruit>(() => ({
		container: 'target',
		attributes: { dragOverClass: dndState.invalidDrop ? 'invalid' : 'valid' },
		callbacks: {
			onDragOver: (state: DragDropState<Fruit>) => {
				dndState.invalidDrop = state.draggedItem.color !== 'red';
			},
			onDrop: (state: DragDropState<Fruit>) => {
				if (!dndState.invalidDrop) onAccept(state.draggedItem);
			}
		}
	}));
</script>

<div id="fruit" {@attach attachDraggable(() => ({ container: 'source', dragData: fruit }))}></div>

{#if useComponent}
	<Box id="zone" {@attach redOnly} />
{:else}
	<div id="zone" {@attach redOnly}></div>
{/if}
