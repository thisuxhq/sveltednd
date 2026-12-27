<script lang="ts">
	// The eye logo in ASCII characters: it looks at the pointer, blinks, and fills with
	// colour on hover. Decorative, so it is hidden from assistive tech.
	import { onMount } from 'svelte';
	import { asciiEye } from './ascii-eye.js';

	let canvas: HTMLCanvasElement;

	onMount(() => asciiEye(canvas));
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		display: block;
		width: 100%;
		max-width: 600px;
		aspect-ratio: 288 / 158;
	}
</style>
