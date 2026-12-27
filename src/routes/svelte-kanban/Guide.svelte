<script lang="ts">
	import Code from './Code.svelte';
	import CopyButton from './CopyButton.svelte';
	import { boardFile, shownCode, steps } from './board-source.js';

	const install = 'bun add @thisux/sveltednd';

	let active = $state(0);
</script>

<section class="guide">
	<div class="steps">
		<h2>one file,<br />four small parts</h2>

		<div class="install">
			<code><span>$</span>{install}</code>
			<CopyButton class="copy-install" text={install} label="copy the install command" />
		</div>

		<ol>
			{#each steps as step, i (step.title)}
				<li class:active={i === active} onpointerenter={() => (active = i)}>
					<span class="number" aria-hidden="true">{i + 1}</span>
					<div class="words">
						<h3>
							<button type="button" aria-pressed={i === active} onclick={() => (active = i)}>
								{step.title}
							</button>
						</h3>
						<p>{step.text}</p>
					</div>
					<div class="snippet"><Code code={step.snippet} /></div>
				</li>
			{/each}
		</ol>

		<div class="copy-whole">
			<CopyButton class="pill dark" text={boardFile}>
				{#snippet children(status)}{status || 'copy the whole file'}{/snippet}
			</CopyButton>
		</div>
	</div>

	<div class="file">
		<div class="file-bar">
			<p>Board.svelte</p>
			<CopyButton class="copy-file" text={boardFile} label="copy the whole file" />
		</div>
		<Code code={shownCode} active={steps[active].lines} />
	</div>
</section>

<style>
	.guide {
		padding-top: 96px;
	}

	.steps {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 40px;
	}

	h2 {
		padding-inline: 24px;
		font-size: 40px;
		font-weight: 600;
		line-height: 42px;
		letter-spacing: -0.04em;
	}

	.install {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: -16px 12px 0;
		padding: 8px 8px 8px 20px;
		border-radius: 22px;
		background: #f0f0f0;
	}

	.install code {
		font: 500 14px/24px var(--mono);
	}

	.install span {
		margin-right: 10px;
		color: #6e6e6e;
	}

	.install :global(.copy-install) {
		display: grid;
		flex-shrink: 0;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 15px;
		background: #fff;
		color: var(--grey);
	}

	ol {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 40px;
	}

	li {
		display: grid;
		grid-template-columns: 28px minmax(0, 1fr);
		column-gap: 14px;
		row-gap: 18px;
		padding-inline: 24px;
	}

	.number {
		display: grid;
		place-items: center;
		height: 28px;
		border-radius: 14px;
		background: #f0f0f0;
		font-size: 15px;
		font-weight: 600;
		line-height: 18px;
	}

	h3 {
		font-size: 22px;
		font-weight: 600;
		line-height: 28px;
		letter-spacing: -0.02em;
	}

	/* The step picks lines in the code beside it. Without that code it is just a heading. */
	h3 button {
		font: inherit;
		letter-spacing: inherit;
		text-align: left;
		pointer-events: none;
	}

	.words p {
		margin-top: 4px;
		color: var(--grey);
		font-size: 18px;
		line-height: 27px;
		text-wrap: pretty;
	}

	.snippet {
		grid-column: 1 / -1;
		overflow: hidden;
		margin-inline: -12px;
		padding-block: 20px;
		border-radius: 24px;
		background: var(--ink);
	}

	.copy-whole {
		justify-self: center;
	}

	.file {
		display: none;
	}

	@media (min-width: 768px) and (max-width: 1099px) {
		.guide {
			padding: 128px 20px 0;
		}

		h2 {
			padding-inline: 12px;
		}
	}

	@media (min-width: 1100px) {
		.guide {
			display: flex;
			gap: 72px;
			align-items: flex-start;
			padding: 128px 32px 0;
		}

		.steps {
			position: sticky;
			top: 32px;
			flex-shrink: 0;
			width: 440px;
		}

		h2 {
			padding: 0;
			font-size: 48px;
			line-height: 48px;
		}

		.install {
			margin: 0;
			padding: 10px 10px 10px 28px;
			border-radius: 24px;
		}

		.install code {
			font-size: 16px;
			line-height: 28px;
		}

		.install span {
			margin-right: 14px;
		}

		li {
			position: relative;
			column-gap: 16px;
			padding: 0;
		}

		.active .number {
			background: var(--yellow);
		}

		h3 button {
			pointer-events: auto;
		}

		h3 button::after {
			content: '';
			position: absolute;
			inset: -12px;
			border-radius: 16px;
		}

		h3 button:focus-visible {
			outline: none;
		}

		h3 button:focus-visible::after {
			outline: 2px solid var(--ink);
		}

		.words p {
			margin-top: 6px;
			line-height: 28px;
		}

		.active .words p {
			color: #33312f;
		}

		.snippet,
		.copy-whole {
			display: none;
		}

		.file {
			display: block;
			flex: 1;
			min-width: 0;
			overflow: hidden;
			padding-block: 12px 28px;
			border-radius: 24px;
			background: var(--ink);
		}

		.file-bar {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 0 12px 12px 28px;
			color: #fff;
			font: 500 15px/20px var(--mono);
		}

		.file-bar :global(.copy-file) {
			display: grid;
			place-items: center;
			width: 40px;
			height: 40px;
			border-radius: 12px;
			color: #b9bbc2;
		}

		.file-bar :global(.copy-file:hover) {
			color: #fff;
		}

		.file-bar :global(.copy-file:focus-visible) {
			outline-color: var(--yellow);
		}
	}
</style>
