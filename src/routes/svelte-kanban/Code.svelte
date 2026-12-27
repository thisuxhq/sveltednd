<script lang="ts">
	import { highlightLine } from './highlight.js';
	import type { LineRange } from './board-source.js';

	let { code, active }: { code: string; active?: LineRange } = $props();

	const lines = $derived(code.split('\n').map(highlightLine));
</script>

<!-- Scrolls sideways when narrow, so it has to be reachable by keyboard -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<pre tabindex="0"><code
		>{#each lines as tokens, i (i)}<span
				class="line"
				class:active={active && i >= active.from && i <= active.to}
				>{#each tokens as token, j (j)}<span class={token.kind}>{token.text}</span>{/each}</span
			>{/each}</code
	></pre>

<style>
	pre {
		overflow-x: auto;
		color: #f2f2f2;
		font: 400 13.5px/24px var(--mono);
		scrollbar-width: none;
	}

	pre:focus-visible {
		outline: 2px solid var(--yellow);
		outline-offset: -2px;
	}

	code {
		display: block;
		width: max-content;
		min-width: 100%;
		font: inherit;
	}

	.line {
		display: block;
		min-height: 1lh;
		padding-inline: 18px;
		white-space: pre;
		transition: background-color 0.18s ease;
	}

	.active {
		background: rgb(255 217 0 / 0.17);
	}

	.keyword {
		color: #ff9b6b;
	}

	.string {
		color: #c6f24e;
	}

	.name {
		color: #bddef0;
	}

	@media (min-width: 1100px) {
		pre {
			font-size: 15px;
			line-height: 26px;
		}

		.line {
			padding-inline: 28px;
		}
	}
</style>
