<!--
	The handbook frame every page but a lesson sits in (ADR 0018): a running
	head under a heavy rule, the page, the footer, and red thumb tabs down the
	right edge, one per homepage chapter. The tab of the chapter you're in is
	ink-black. On phones the tabs fold into a strip at the top.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import { MACHINES } from '#lib/content/systems.ts';

	let {
		current = null,
		note = '',
		home = false,
		about = true,
		children
	}: {
		/** The chapter to mark: a machine id or 'mechanisms'. */
		current?: string | null;
		/** A line for the running head, such as the homepage's counts. */
		note?: string;
		/** This is the homepage: the wordmark marks it. */
		home?: boolean;
		/** Show the About link (About itself leaves it out). */
		about?: boolean;
		children: Snippet;
	} = $props();

	const tabs = [
		...MACHINES.map((m) => ({ id: m.id, label: m.id === 'clocks' ? 'Clocks' : m.name })),
		{ id: 'mechanisms', label: 'Mechanisms' }
	];
</script>

<div class="book">
	<div class="page">
		<header class="bar">
			<a href="/" class="brand" aria-current={home ? 'page' : undefined}>vmechs</a>
			{#if note}<p class="note">{note}</p>{/if}
			{#if about}<a href="/about" class="about">About</a>{/if}
		</header>
		{@render children()}
		<SiteFooter />
	</div>

	<!-- The thumb index: one tab per chapter of the homepage. -->
	<nav class="tabs" aria-label="Chapters">
		{#each tabs as t (t.id)}
			<a href="/#ch-{t.id}" aria-current={current === t.id ? 'location' : undefined}>{t.label}</a>
		{/each}
	</nav>
</div>

<style>
	.book {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 88px;
		min-height: 100vh;
		min-height: 100dvh;
	}
	.page {
		width: 100%;
		max-width: 1240px;
		margin: 0 auto;
		padding: 0 56px 48px;
	}

	/* ---- The running head ---- */
	.bar {
		display: flex;
		align-items: baseline;
		gap: 24px;
		padding: 28px 0 12px;
		border-bottom: 3px solid var(--ink);
	}
	.brand {
		margin-right: auto;
		font-size: 22px;
		font-weight: 800;
		font-stretch: var(--display-stretch);
		letter-spacing: -0.03em;
		color: var(--ink);
		text-decoration: none;
	}
	.note {
		margin: 0;
		font-size: 14px;
		color: var(--ink-2);
		font-variant-numeric: tabular-nums;
	}
	.about {
		font-size: 14px;
		font-weight: 600;
		color: var(--ink);
		text-underline-offset: 3px;
	}
	.about:hover {
		color: var(--tab-text);
	}

	/* ---- The thumb index ---- */
	.tabs {
		position: sticky;
		top: 0;
		height: 100vh;
		height: 100dvh;
		display: grid;
		grid-template-rows: repeat(4, minmax(0, 1fr));
		gap: 3px;
		background: var(--bg);
	}
	.tabs a {
		display: flex;
		align-items: center;
		justify-content: center;
		writing-mode: vertical-rl;
		background: var(--tab);
		color: var(--on-tab);
		font-size: 17px;
		font-weight: 700;
		letter-spacing: 0.02em;
		text-decoration: none;
		transition: background-color 0.15s ease;
	}
	.tabs a:hover {
		background: var(--tab-text);
	}
	.tabs a[aria-current] {
		background: var(--ink);
	}
	.tabs a:focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: -6px;
		box-shadow: inset 0 0 0 6px var(--on-tab);
	}

	/* Phones: the tabs fold up into a strip; each takes the width its label needs. */
	@media (max-width: 760px) {
		.book {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto 1fr;
		}
		.tabs {
			order: -1;
			z-index: 2;
			height: auto;
			display: flex;
			gap: 2px;
		}
		.tabs a {
			flex: 1 1 auto;
			writing-mode: horizontal-tb;
			min-height: 44px;
			padding: 0 4px;
			font-size: 13px;
			text-align: center;
		}
		.page {
			padding: 0 20px 32px;
		}
		.note {
			display: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.tabs a {
			transition: none;
		}
	}
</style>
