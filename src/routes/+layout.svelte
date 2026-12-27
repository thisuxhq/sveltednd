<script lang="ts">
	import '../app.css';
	import pkg from '../../package.json' with { type: 'json' };
	import { ORG, SITE, buildJsonLd } from '$lib/seo.js';

	let { children } = $props();

	const jsonLd = JSON.stringify(buildJsonLd(pkg.version));
	// Split closing tag so the HTML parser does not end this Svelte script block early
	const jsonLdHtml = '<script type="application/ld+json">' + jsonLd + '<' + '/script>';
</script>

<svelte:head>
	<meta name="author" content={ORG.name} />
	<meta name="robots" content="index, follow" />
	<meta name="generator" content="{SITE.name} demo" />
	<meta property="og:site_name" content={SITE.name} />
	<meta property="og:image" content="{SITE.url}{SITE.ogImagePath}" />
	<meta property="og:image:alt" content="{SITE.name} by {ORG.name}" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content="{SITE.url}{SITE.ogImagePath}" />
	<link rel="alternate" type="text/plain" title="LLM documentation" href="/llms.txt" />
	<!-- Trusted static JSON-LD graph (ORG + SoftwareApplication); not user input -->
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html jsonLdHtml}
</svelte:head>

{@render children()}
