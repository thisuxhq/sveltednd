<script lang="ts">
	import type { DragDropState } from '$lib/types/index.js';
	import { attachDraggable, attachDroppable } from './index.js';

	let { onDragEnd }: { onDragEnd: () => void } = $props();

	let items = $state(['Alpha', 'Beta', 'Gamma']);

	function onDrop(state: DragDropState<string>) {
		const from = items.indexOf(state.draggedItem);
		let to = parseInt(state.targetContainer ?? '0');
		if (state.dropPosition === 'after') to += 1;
		const next = [...items];
		const [item] = next.splice(from, 1);
		next.splice(from < to ? to - 1 : to, 0, item);
		items = next;
	}
</script>

{#each items as item, index (item)}
	<div
		class="row"
		{@attach attachDraggable(() => ({
			container: index.toString(),
			dragData: item,
			keyboard: true,
			callbacks: { onDragEnd }
		}))}
		{@attach attachDroppable<string>(() => ({
			container: index.toString(),
			callbacks: { onDrop }
		}))}
	>
		{item}
	</div>
{/each}
