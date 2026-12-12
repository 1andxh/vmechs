<!--
	Shown for an address that doesn't exist (404), and for any other error.
	On the live site, Cloudflare serves the build's 404.html for unknown
	addresses (wrangler.jsonc, not_found_handling), which boots the app and
	renders this page. Calm, like the homepage: one headline, one sentence,
	a way back, and the pages that are open, in the handbook frame (ADR 0018).
-->
<script lang="ts">
	import { page } from '$app/state';
	import Handbook from '#lib/components/Handbook.svelte';
	import { articleRefs } from '#lib/content/articles.ts';
	import { openPages, SYSTEMS } from '#lib/content/systems.ts';

	const missing = $derived(page.status === 404);
	const pages = openPages(SYSTEMS, articleRefs);
</script>

<svelte:head>
	<title>{missing ? 'Not found' : 'Something went wrong'} · vmechs</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Handbook>
	<section class="what">
		<p class="code">{page.status}</p>
		<h1>{missing ? "This page isn't here." : 'Something went wrong.'}</h1>
		<p class="lede">
			{missing
				? 'The address may be mistyped, or the page may have moved.'
				: 'Try again in a moment, or start again from the beginning.'}
		</p>
		<a class="home" href="/">Back to the start <span aria-hidden="true">→</span></a>
	</section>

	{#if pages.length}
		<section class="open" aria-labelledby="open-title">
			<h2 id="open-title">Open now</h2>
			<ul>
				{#each pages as p (p.href)}
					<li><a href={p.href}>{p.title}</a></li>
				{/each}
			</ul>
		</section>
	{/if}
</Handbook>

<style>
	.what {
		padding: 72px 0 64px;
	}
	.code {
		margin: 0 0 8px;
		font-size: 20px;
		font-weight: 800;
		font-stretch: var(--display-stretch);
		color: var(--tab-text);
		font-variant-numeric: tabular-nums;
	}
	h1,
	h2 {
		margin: 0;
		font-stretch: var(--display-stretch);
		font-weight: 800;
		letter-spacing: -0.03em;
		color: var(--ink);
		text-wrap: balance;
	}
	h1 {
		font-size: clamp(40px, 6vw, 84px);
		line-height: 0.98;
	}
	.lede {
		margin: 22px 0 0;
		max-width: 40ch;
		font-size: 19px;
		line-height: 1.5;
		color: var(--ink-2);
	}
	.home {
		display: inline-flex;
		gap: 8px;
		min-height: 44px;
		align-items: center;
		margin-top: 28px;
		padding: 0 22px;
		background: var(--ink);
		color: var(--bg);
		font-size: 17px;
		font-weight: 650;
		text-decoration: none;
		transition: background-color 0.15s ease;
	}
	.home:hover {
		background: var(--tab);
		color: var(--on-tab);
	}
	h2 {
		padding-bottom: 12px;
		font-size: 28px;
		border-bottom: 3px solid var(--ink);
	}
	.open ul {
		list-style: none;
		margin: 0;
		padding: 0;
		columns: 2;
		column-gap: 48px;
	}
	.open li {
		break-inside: avoid;
		border-bottom: 1px solid var(--line);
	}
	.open li a {
		display: block;
		padding: 14px 0;
		color: var(--ink);
		text-decoration: none;
	}
	.open li a:hover {
		color: var(--tab-text);
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	@media (max-width: 760px) {
		.what {
			padding: 40px 0 48px;
		}
		.open ul {
			columns: 1;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.home {
			transition: none;
		}
	}
</style>
