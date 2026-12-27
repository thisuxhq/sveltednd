<script lang="ts">
	import { SITE } from '$lib/seo.js';

	const links = [
		{ label: 'all examples', href: '/' },
		{ label: 'attachments', href: '/attach' },
		{ label: 'keyboard', href: '/keyboard' },
		{ label: 'github', href: SITE.github },
		{ label: 'npm', href: SITE.npm }
	];
	const more = [
		{ label: 'thisux.com', href: 'https://www.thisux.com' },
		{ label: 'x', href: 'https://x.com/thisuxhq' },
		{ label: 'linkedin', href: 'https://linkedin.com/company/thisux' }
	];

	let dialog: HTMLDialogElement;
</script>

<button type="button" class="toggle" aria-label="open menu" onclick={() => dialog.showModal()}>
	<svg viewBox="0 0 28 24" width="28" height="24" aria-hidden="true">
		<path d="M0 8H28M0 16H28" stroke="currentColor" stroke-width="2" />
	</svg>
</button>

<dialog bind:this={dialog} aria-label="menu">
	<button type="button" class="toggle" aria-label="close menu" onclick={() => dialog.close()}>
		<svg viewBox="0 0 28 24" width="28" height="24" aria-hidden="true">
			<path d="M4 2 24 22M24 2 4 22" stroke="currentColor" stroke-width="2" />
		</svg>
	</button>
	<nav>
		{#each links as { label, href }, i (label)}
			<a class="large" {href} style:--i={i}>{label}</a>
		{/each}
		<div class="more">
			{#each more as { label, href }, i (label)}
				<a {href} style:--i={links.length + i}>{label}</a>
			{/each}
		</div>
	</nav>
</dialog>

<style>
	.toggle {
		position: absolute;
		z-index: 1;
		top: 14px;
		right: 10px;
		display: grid;
		place-items: center;
		width: 48px;
		height: 44px;
		border-radius: 12px;
	}

	dialog {
		width: 100vw;
		max-width: none;
		height: 100dvh;
		max-height: none;
		overflow-y: auto;
		background: rgb(255 255 255 / 0.8);
		color: var(--ink);
		backdrop-filter: blur(40px);
	}

	dialog::backdrop {
		background: none;
	}

	:global(html:has(dialog[open])) {
		overflow: hidden;
	}

	nav {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 16px;
		padding: 96px 24px 40px;
	}

	.large {
		font-size: 40px;
		font-weight: 600;
		line-height: 1.05;
		letter-spacing: -0.04em;
	}

	.more {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 6px;
		margin-top: 40px;
		color: #5f5b57;
		font-size: 20px;
		line-height: 28px;
	}

	a {
		transition: opacity 0.2s ease;
	}

	@media (hover: hover) {
		a:hover {
			opacity: 0.5;
		}
	}

	@media (min-width: 768px) {
		.toggle {
			top: 26px;
			right: 26px;
		}

		nav {
			padding-inline: 36px;
		}

		.large {
			font-size: 60px;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		dialog[open] {
			animation: appear 0.3s ease-out;
		}

		dialog[open] a {
			animation: rise 0.45s cubic-bezier(0.22, 1, 0.36, 1) backwards;
			animation-delay: calc(60ms + var(--i) * 45ms);
		}
	}

	@keyframes appear {
		from {
			opacity: 0;
		}
	}

	@keyframes rise {
		from {
			opacity: 0;
			translate: 0 18px;
		}
	}
</style>
