<script lang="ts">
  import {
    attachDraggable,
    attachDroppable,
    type DragDropState
  } from '$lib/index.js';

  type Card = { id: number; title: string; column: string };

  const columns = ['to do', 'in progress', 'done'];

  let cards = $state<Card[]>([
    { id: 1, title: 'write the docs', column: 'to do' },
    { id: 2, title: 'fix the login bug', column: 'in progress' },
    { id: 3, title: 'ship v1', column: 'done' }
  ]);

  function onDrop({ draggedItem, targetContainer }: DragDropState<Card>) {
    if (!targetContainer) return;
    const rest = cards.filter((c) => c.id !== draggedItem.id);
    cards = [...rest, { ...draggedItem, column: targetContainer }];
  }
</script>

<div class="board">
  {#each columns as column (column)}
    <section
      {@attach attachDroppable<Card>(() => ({
        container: column,
        callbacks: { onDrop }
      }))}
    >
      <h2>{column}</h2>
      {#each cards.filter((c) => c.column === column) as card (card.id)}
        <article
          {@attach attachDraggable(() => ({
            container: column,
            dragData: card
          }))}
        >
          {card.title}
        </article>
      {/each}
    </section>
  {/each}
</div>

<style>
  .board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
  section { min-height: 320px; padding: 12px; border-radius: 16px; background: #f0f0f0; }
  article { margin-top: 8px; padding: 16px; border-radius: 12px; background: #fff; }
</style>
