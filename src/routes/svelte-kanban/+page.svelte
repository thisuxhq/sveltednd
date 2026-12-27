<script lang="ts">
	import SeoHead from '$lib/components/SeoHead.svelte';
	import { SITE } from '$lib/seo.js';
	import AsciiEye from './AsciiEye.svelte';
	import CopyButton from './CopyButton.svelte';
	import Guide from './Guide.svelte';
	import LiveBoard from './LiveBoard.svelte';
	import SiteMenu from './SiteMenu.svelte';
	import Wordmark from './Wordmark.svelte';
	import { boardFile } from './board-source.js';

	const questions = [
		{
			question: 'does it work on phones?',
			answer:
				'yes. dragging works with a finger as well as a mouse, with no extra setup. on touch the library leaves the card in place until you drop it, so this page draws its own copy under your finger.'
		},
		{
			question: 'can i reorder cards inside a column?',
			answer:
				'yes. make each card a drop target too, and read dropPosition in onDrop. it says before or after, so you know where to insert the card. the simple list example shows how.'
		},
		{
			question: 'how do i save a move to my server?',
			answer:
				'send the request from onDrop, after you update the list. keep the old list, so you can put the card back if the request fails.'
		},
		{
			question: 'can i move cards with the keyboard?',
			answer:
				'yes. add keyboard: true to attachDraggable. press space to pick up a card, use the arrow keys to choose a column, then press space to drop it. escape cancels. it is already on in the board above.'
		}
	];
</script>

<SeoHead
	title="Svelte kanban board"
	documentTitle="Svelte kanban board: live demo and code for Svelte 5"
	description="Build a kanban board in Svelte 5. Try the live board, copy one file, and drag cards between columns with mouse, touch or keyboard."
	path="/svelte-kanban"
/>

<svelte:head>
	{#each ['Medium', 'SemiBold'] as weight (weight)}
		<link
			rel="preload"
			href="/fonts/InterDisplay-{weight}.woff2"
			as="font"
			type="font/woff2"
			crossorigin="anonymous"
		/>
	{/each}
</svelte:head>

<div class="kanban-page">
	<header>
		<a class="wordmark" href="https://www.thisux.com"><Wordmark /></a>
		<SiteMenu />
		<h1>svelte <br />kanban board</h1>
		<p>drag cards between columns with sveltednd, our free library for svelte 5</p>
		<div class="actions">
			<CopyButton class="pill dark" text={boardFile}>
				{#snippet children(status)}{status || 'copy the code'}{/snippet}
			</CopyButton>
			<a class="pill light" href={SITE.github}><span class="wide">see it on&nbsp;</span>github</a>
		</div>
	</header>

	<main>
		<LiveBoard />
		<Guide />

		<section class="questions">
			<h2>before you ship it</h2>
			{#each questions as { question, answer }, i (question)}
				<details name="questions" open={i === 0}>
					<summary>
						<h3>{question}</h3>
						<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
							<path
								d="M8 1V15M1 8H15"
								stroke="currentColor"
								stroke-width="1.75"
								stroke-linecap="round"
							/>
						</svg>
					</summary>
					<p>{answer}</p>
				</details>
			{/each}
		</section>

		<section class="more">
			<h2>more you can build</h2>
			<div class="tiles">
				<a href="/simple-list" style:background="#ffd6d3" style:color="#7a0a12">
					<svg viewBox="0 0 190 170" width="190" fill="#ff4747" aria-hidden="true">
						<rect width="190" height="42" rx="21" />
						<rect y="64" width="190" height="42" rx="21" />
						<rect y="128" width="120" height="42" rx="21" />
					</svg>
					<h3>simple list</h3>
				</a>
				<a href="/grid-sort" style:background="#00593f" style:color="#c6f24e">
					<svg viewBox="0 0 180 180" width="180" fill="#c6f24e" aria-hidden="true">
						<rect width="84" height="84" rx="24" />
						<rect x="96" width="84" height="84" rx="24" />
						<rect y="96" width="84" height="84" rx="24" />
						<circle cx="138" cy="138" r="42" />
					</svg>
					<h3>grid sort</h3>
				</a>
				<a href="/nested" style:background="#bddef0" style:color="#0b3450">
					<svg viewBox="0 0 190 190" width="190" aria-hidden="true">
						<rect width="190" height="190" rx="48" fill="#26a9f9" />
						<rect x="34" y="34" width="122" height="122" rx="32" fill="#bddef0" />
						<rect x="66" y="66" width="58" height="58" rx="18" fill="#0b3450" />
					</svg>
					<h3>nested containers</h3>
				</a>
			</div>
		</section>
	</main>

	<footer>
		<div class="top">
			<div class="invite">
				<h2>turn your brand into an unforgettable experience with thisux</h2>
				<p>schedule a call & let's discuss how we can help turn your vision into reality.</p>
				<a class="pill dark" href="https://www.thisux.com/call">book a call</a>
			</div>
			<!-- Small screens have no room beside the text. -->
			<div class="eye"><AsciiEye /></div>
		</div>
		<div class="legal">
			<p>© {new Date().getFullYear()}, thisux private limited</p>
			<div>
				<a href="https://x.com/thisuxhq">x</a>
				<a href="https://linkedin.com/company/thisux">linkedin</a>
				<a href="mailto:work@thisux.com">mail</a>
			</div>
		</div>
	</footer>
</div>

<style>
	@font-face {
		font-family: 'Inter Display';
		src: url('/fonts/InterDisplay-Medium.woff2') format('woff2');
		font-weight: 500;
		font-display: swap;
	}

	@font-face {
		font-family: 'Inter Display';
		src: url('/fonts/InterDisplay-SemiBold.woff2') format('woff2');
		font-weight: 600;
		font-display: swap;
	}

	@font-face {
		font-family: 'Geist Mono';
		src: url('/fonts/GeistMono-Variable.woff2') format('woff2');
		font-weight: 100 900;
		font-display: swap;
	}

	/* This page is light only, also when the other demos are set to dark */
	:global(html body:has(.kanban-page)) {
		background: #fff;
	}

	.kanban-page {
		--ink: #080b14;
		--grey: #5c5c5c;
		--yellow: #ffd900;
		--mono: 'Geist Mono', ui-monospace, monospace;

		overflow-x: clip;
		background: #fff;
		color: var(--ink);
		color-scheme: light;
		font-family: 'Inter Display', system-ui, sans-serif;
		font-weight: 500;
	}

	.kanban-page :global(:is(a, button, summary):focus-visible) {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}

	.kanban-page :global(.pill) {
		display: inline-block;
		padding: 12px 24px;
		border-radius: 999px;
		font-size: 20px;
		line-height: 28px;
		white-space: nowrap;
	}

	.kanban-page :global(.dark) {
		background: #1c1917;
		color: #fff;
	}

	.kanban-page :global(.light) {
		background: #f4f4f3;
		color: #1c1917;
	}

	@media (hover: hover) {
		.kanban-page :global(.dark:hover) {
			background: #3a3532;
		}

		.kanban-page :global(.light:hover) {
			background: #e9e9e7;
		}
	}

	header {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 72px 24px 32px;
		text-align: center;
	}

	.wordmark {
		color: #000;
	}

	h1 {
		margin-top: 22px;
		font-size: 56px;
		font-weight: 600;
		line-height: 54px;
		letter-spacing: -0.04em;
	}

	header > p {
		max-width: 290px;
		margin-top: 12px;
		color: #000;
		font-size: 20px;
		line-height: 28px;
	}

	.actions {
		display: flex;
		gap: 12px;
		margin-top: 24px;
	}

	.actions :global(.pill) {
		padding-inline: 22px;
		font-size: 18px;
		line-height: 24px;
	}

	.wide {
		display: none;
	}

	.questions {
		max-width: 752px;
		margin-inline: auto;
		padding: 96px 24px 0;
	}

	.questions h2 {
		padding-bottom: 24px;
		border-bottom: 1px solid #ececec;
		font-size: 32px;
		font-weight: 600;
		line-height: 38px;
		letter-spacing: -0.03em;
	}

	details {
		border-bottom: 1px solid #ececec;
	}

	summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20px;
		padding-block: 20px;
		cursor: pointer;
		list-style: none;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary h3 {
		font-size: 19px;
		line-height: 26px;
		letter-spacing: -0.02em;
	}

	summary svg {
		flex-shrink: 0;
		color: var(--grey);
	}

	[open] summary svg {
		rotate: 45deg;
	}

	details p {
		margin-top: -8px;
		padding-bottom: 20px;
		color: var(--grey);
		font-size: 17px;
		line-height: 26px;
		text-wrap: pretty;
	}

	.more {
		padding: 96px 12px 72px;
	}

	.more h2 {
		padding-left: 12px;
		font-size: 40px;
		font-weight: 600;
		line-height: 42px;
		letter-spacing: -0.04em;
	}

	.tiles {
		display: grid;
		gap: 8px;
		margin-top: 28px;
	}

	.tiles a {
		display: flex;
		flex-direction: column;
		height: 340px;
		padding: 24px;
		border-radius: 24px;
	}

	.tiles svg {
		width: 80%;
		max-width: 152px;
		margin: auto;
	}

	.tiles h3 {
		font-size: 28px;
		font-weight: 600;
		line-height: 32px;
		letter-spacing: -0.03em;
	}

	footer {
		display: grid;
		gap: 64px;
		padding: 64px 24px 24px;
		background: radial-gradient(
			circle farthest-corner at 50% 100% in oklab,
			#ff86474d 0%,
			#fecb3e3d 20%,
			#be38f31f 40%,
			#00c7fc14 60%,
			#fcfcfc 100%
		);
		color: #5f5b57;
	}

	.eye {
		display: none;
	}

	.invite {
		display: grid;
		gap: 16px;
		justify-items: start;
		max-width: 530px;
	}

	.invite h2 {
		color: #000;
		font-size: 36px;
		font-weight: 600;
		line-height: 38px;
		letter-spacing: -0.025em;
	}

	.invite p {
		max-width: 420px;
		font-size: 18px;
		line-height: 26px;
	}

	.legal {
		display: flex;
		flex-direction: column;
		gap: 12px;
		font-size: 16px;
		line-height: 24px;
	}

	.legal div {
		display: flex;
		gap: 24px;
	}

	.legal a:hover {
		text-decoration: underline;
	}

	@media (min-width: 768px) {
		header {
			padding: 96px 32px 48px;
		}

		h1 {
			margin-top: 24px;
			font-size: clamp(72px, 9.4vw, 88px);
			line-height: 1;
		}

		h1 br {
			display: none;
		}

		header > p {
			max-width: 560px;
			margin-top: 16px;
			font-size: 24px;
			line-height: 32px;
		}

		.actions {
			gap: 16px;
			margin-top: 28px;
		}

		.actions :global(.pill) {
			padding-inline: 24px;
			font-size: 20px;
			line-height: 28px;
		}

		.wide {
			display: inline;
		}

		.questions {
			padding-top: 128px;
		}

		.questions h2 {
			font-size: 36px;
			line-height: 42px;
		}

		summary h3 {
			font-size: 22px;
			line-height: 30px;
		}

		details p {
			font-size: 18px;
			line-height: 28px;
		}

		.more {
			padding: 128px 32px 96px;
		}

		.more h2 {
			padding-left: 0;
			font-size: 48px;
			line-height: 48px;
		}

		.tiles {
			grid-template-columns: repeat(3, 1fr);
			gap: 12px;
			margin-top: 40px;
		}

		.tiles a {
			height: 440px;
			padding: 32px;
		}

		.tiles svg {
			width: 100%;
			max-width: 190px;
		}

		.tiles h3 {
			font-size: 36px;
			line-height: 40px;
		}

		footer {
			gap: 96px;
			padding: 96px 32px 32px;
		}

		.invite h2 {
			font-size: 48px;
			line-height: 48px;
		}

		.invite p {
			font-size: 20px;
			line-height: 28px;
		}

		.legal {
			flex-direction: row;
			justify-content: space-between;
			/* Keeps the links clear of the docs chat button in the corner */
			padding-right: 56px;
		}
	}

	@media (min-width: 1024px) {
		.top {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 48px;
		}

		.invite {
			flex-shrink: 0;
		}

		.eye {
			display: flex;
			flex: 1;
			justify-content: flex-end;
			min-width: 0;
		}
	}

	@media (min-width: 1280px) {
		.eye {
			padding-right: 64px;
		}
	}
</style>
