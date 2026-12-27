import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	plugins: [sveltekit() as any],

	// Load the client build of Svelte in tests, so effects and mount() run
	resolve: process.env.VITEST ? { conditions: ['browser'] } : undefined,

	test: {
		include: ['src/**/*.{test,spec}.{js,ts}'],
		environment: 'happy-dom',
		globals: true
	}
});
