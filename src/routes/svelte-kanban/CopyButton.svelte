<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		text,
		label,
		class: className,
		children
	}: {
		text: string;
		/** Accessible name for icon buttons. Leave out when `children` has the words. */
		label?: string;
		class: string;
		/** Shown instead of the icon; gets the current status word, if any. */
		children?: Snippet<[string]>;
	} = $props();

	let status = $state('');
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function copy() {
		try {
			await navigator.clipboard.writeText(text);
			status = 'copied';
		} catch {
			status = 'copy failed';
		}
		clearTimeout(timer);
		timer = setTimeout(() => (status = ''), 2000);
	}
</script>

<button type="button" class={className} aria-label={label} onclick={copy}>
	{#if children}
		{@render children(status)}
	{:else}
		<svg
			viewBox="0 0 24 24"
			width="20"
			height="20"
			fill="none"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			{#if status === 'copied'}
				<path d="M4.5 12.5 9.5 17.5 19.5 6.5" />
			{:else if status}
				<path d="M6 6 18 18M18 6 6 18" />
			{:else}
				<rect x="7.5" y="7.5" width="14" height="14" rx="4" />
				<path
					d="M7.5 16.4C4 16.4 2.5 15.5 2.5 11.5V9.5C2.5 4.5 4.5 2.5 9.5 2.5H11.5C15.5 2.5 16.4 4 16.4 7.5"
				/>
			{/if}
		</svg>
	{/if}
</button>
<span class="sr-only" role="status">{status}</span>
