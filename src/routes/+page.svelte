<!--
	Landing page, set as an engineer's handbook (ADR 0018, after ADR 0016): no
	3D model. The headline is the one moving thing: its "o" is a gear that turns
	and its full stop a piston that rises and falls. Beside it, a formula box
	with the open simple machines' ideal mechanical advantage. Then what's open,
	as a ruled table, and a chapter for each machine and one for the
	mechanisms. Red thumb tabs down the edge jump to the chapters and mark the
	one you're in. No course language: this is machines to explore, not a class
	to enrol in.
-->
<script lang="ts">
	import PageMeta from '#lib/components/PageMeta.svelte';
	import Handbook from '#lib/components/Handbook.svelte';
	import { posterList } from '#lib/content/posters.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	// data.open is newest first; the first row carries the "Newest" tag.
	const newest = $derived(data.open[0]);
	// The formula box: the pages that state a formula, in the order they were planned.
	const formulas = $derived(
		data.open
			.filter((p) => p.ima)
			.toReversed()
			.map((p) => ({
				name: p.title.replace(/^The (.)/, (_, c: string) => c.toUpperCase()),
				ima: p.ima as string,
				href: p.href
			}))
	);
	// A chapter for each machine, then one for the mechanisms.
	const chapters = $derived([
		...data.machines.map((m) => ({
			id: m.id,
			name: m.name,
			href: m.href,
			blurb: m.blurb,
			...posterList(m.open, m.planned, m.href ?? undefined)
		})),
		{
			id: 'mechanisms',
			name: 'Mechanisms',
			href: null,
			blurb: 'The same few ideas, inside every machine.',
			...posterList(
				data.mechanisms.flatMap((m) => (m.href ? [{ title: m.name, href: m.href }] : [])),
				data.mechanisms.length
			)
		}
	]);

	// The thumb tab of the chapter on screen is marked, like a finger in the book.
	let current = $state<string | null>(null);
	$effect(() => {
		const els = chapters
			.map((c) => document.getElementById('ch-' + c.id))
			.filter((e) => e !== null);
		const seen = new Map<string, boolean>();
		const io = new IntersectionObserver(
			(entries) => {
				for (const e of entries) seen.set(e.target.id.slice(3), e.isIntersecting);
				current = chapters.find((c) => seen.get(c.id))?.id ?? null;
			},
			{ rootMargin: '-35% 0px -45% 0px' }
		);
		for (const el of els) io.observe(el);
		return () => io.disconnect();
	});
</script>

<PageMeta
	title=""
	description="How machines actually work, taken apart and set in motion: engines, gears, clocks, simple machines and more, as interactive 3D you can explore."
	path="/"
	image="/covers/four-stroke-cycle.jpg"
/>

<Handbook
	home
	{current}
	note="Handbook of moving parts · {data.open.length} pages open · {data.machines
		.length} machines · {data.mechanisms.length} mechanisms"
>
	<section class="hero">
		<!-- The gear and the piston are decoration; screen readers get the plain words. -->
		<h1 class="head">
			<span class="sr-only">How things move.</span>
			<span aria-hidden="true"
				>H<span class="gear"
					><svg viewBox="-50 -50 100 100"
						><path
							d="M32.9 -8.6L43.6 -5.6L43.6 5.6L32.9 8.6L32.3 10.5L39.8 18.8L33.7 28.3L23.0 25.0L21.5 26.3L23.3 37.4L13.0 42.0L5.8 33.5L3.9 33.8L-0.6 44.0L-11.8 42.4L-13.2 31.3L-15.0 30.5L-24.3 36.7L-32.8 29.3L-28.1 19.2L-29.1 17.6L-40.3 17.7L-43.5 6.9L-34.0 1.0L-34.0 -1.0L-43.5 -6.9L-40.3 -17.7L-29.1 -17.6L-28.1 -19.2L-32.8 -29.3L-24.3 -36.7L-15.0 -30.5L-13.2 -31.3L-11.8 -42.4L-0.6 -44.0L3.9 -33.8L5.8 -33.5L13.0 -42.0L23.3 -37.4L21.5 -26.3L23.0 -25.0L33.7 -28.3L39.8 -18.8L32.3 -10.5Z"
						/><circle r="13" /></svg
					></span
				>w things<br />move<span class="piston"></span></span
			>
		</h1>
		<div class="intro">
			<p class="lede">
				Every machine, from a car engine to a wristwatch, runs on a few simple ideas. vmechs takes
				them apart and sets them moving, step by step, with every part in its own colour. Each page
				runs on tested physics, names its sources and shows its numbers.
			</p>
			{#if newest}
				<a class="cta" href={newest.href}>Open {newest.title.replace(/^The /, 'the ')}</a>
			{/if}
		</div>

		{#if formulas.length}
			<aside class="formulas" aria-labelledby="formulas-title">
				<h2 id="formulas-title">Ideal mechanical advantage</h2>
				<dl>
					{#each formulas as f (f.href)}
						<div>
							<dt><a href={f.href}>{f.name}</a></dt>
							<dd>{f.ima}</dd>
						</div>
					{/each}
				</dl>
				<p class="note">Ideal: no friction. Each page works the real figure too.</p>
			</aside>
		{/if}
	</section>

	<section class="open" aria-labelledby="open-title">
		<h2 id="open-title">Open now</h2>
		<div class="table">
			<div class="row thead" aria-hidden="true">
				<span></span><span>Page</span><span>System</span><span>Key idea</span>
			</div>
			{#each data.open as page, i (page.href)}
				<article class="row">
					<div class="thumb">
						{#if page.cover}
							<img
								src={page.cover}
								alt=""
								width="1280"
								height="860"
								loading="lazy"
								decoding="async"
							/>
						{/if}
					</div>
					<!-- The title's link covers the whole row (see .link::after). -->
					<h3>
						<a class="link" href={page.href}>{page.title}</a>
						{#if i === 0}<span class="tag">Newest</span>{/if}
					</h3>
					<p class="sys">{page.system} · {page.steps} steps</p>
					<p class="ima">
						{#if page.ima}<span class="sr-only">Key idea: </span>{page.ima}{/if}
					</p>
				</article>
			{/each}
		</div>
	</section>

	<!-- What vmechs covers (ADR 0014): each machine, then the mechanisms inside them. -->
	<section class="chapters" aria-labelledby="chapters-title">
		<h2 id="chapters-title">Machines and mechanisms</h2>
		<div class="grid">
			{#each chapters as c (c.id)}
				<article class="chapter" id="ch-{c.id}">
					<h3>
						{#if c.href}<a href={c.href}>{c.name}</a>{:else}{c.name}{/if}
					</h3>
					<p class="blurb">{c.blurb}</p>
					<ul>
						{#each c.links as page (page.href)}
							<li><a href={page.href}>{page.title}</a></li>
						{/each}
						{#if c.more?.href}
							<li><a class="more" href={c.more.href}>{c.more.text}</a></li>
						{:else if c.more}
							<li class="more">{c.more.text}</li>
						{/if}
					</ul>
				</article>
			{/each}
		</div>
	</section>

	<section class="promise" aria-label="Accuracy">
		<p class="pledge">Every page names its sources and says where it simplifies.</p>
		<p>
			Spot something wrong? Each page has a link to report it, and shows when it was last checked.
		</p>
	</section>
</Handbook>

<style>
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}

	/* ---- The hero: the moving headline, one action, the formula box ---- */
	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(300px, 440px);
		gap: 40px 72px;
		align-items: start;
		padding: 64px 0 88px;
	}
	.head {
		grid-column: 1 / -1;
		margin: 0;
		font-size: clamp(48px, 9.6vw, 132px);
		line-height: 0.92;
		font-stretch: var(--display-stretch);
		font-weight: 800;
		letter-spacing: -0.035em;
		text-wrap: balance;
	}
	/* the "o": a gear in the handbook's one red, turning slowly */
	.gear {
		display: inline-block;
		width: 0.74em;
		height: 0.74em;
		margin: 0 0.01em;
		vertical-align: -0.02em;
	}
	.gear svg {
		display: block;
		width: 100%;
		height: 100%;
		animation: turn 9s linear infinite;
	}
	.gear path {
		fill: var(--tab);
	}
	.gear circle {
		fill: var(--bg);
	}
	/* the full stop: a piston, rising and falling */
	.piston {
		display: inline-block;
		width: 0.2em;
		height: 0.2em;
		margin-left: 0.05em;
		background: var(--ink);
		animation: pump 1.5s ease-in-out infinite;
	}
	@keyframes turn {
		to {
			transform: rotate(360deg);
		}
	}
	@keyframes pump {
		50% {
			transform: translateY(-0.32em);
		}
	}
	.lede {
		margin: 0;
		max-width: 46ch;
		font-size: 19px;
		line-height: 1.55;
		color: var(--ink-2);
	}
	.cta {
		display: inline-block;
		margin-top: 32px;
		padding: 16px 26px;
		background: var(--ink);
		color: var(--bg);
		font-size: 18px;
		font-weight: 650;
		text-decoration: none;
		transition:
			background-color 0.15s ease,
			transform 0.16s cubic-bezier(0.23, 1, 0.32, 1);
	}
	.cta:hover {
		background: var(--tab);
		color: var(--on-tab);
	}
	.cta:active {
		transform: scale(0.97);
	}

	/* The formula box: a 2px frame, as a handbook sets its key formulas. */
	.formulas {
		margin-top: 6px;
		border: 2px solid var(--ink);
		background: var(--surface);
		padding: 22px 24px 18px;
	}
	.formulas h2 {
		margin: 0 0 12px;
		font-size: 14px;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}
	.formulas dl {
		margin: 0;
	}
	.formulas div {
		display: grid;
		grid-template-columns: 9.5em minmax(0, 1fr);
		gap: 12px;
		padding: 9px 0;
		border-top: 1px solid var(--line);
		font-size: 16px;
	}
	.formulas dt a {
		color: var(--ink);
		font-weight: 650;
		text-decoration: none;
	}
	.formulas dt a:hover {
		color: var(--tab-text);
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.formulas dd {
		margin: 0;
		font-variant-numeric: tabular-nums;
	}
	.note {
		margin: 10px 0 0;
		padding-top: 10px;
		border-top: 1px solid var(--line);
		font-size: 13px;
		color: var(--ink-3);
	}

	/* ---- Section heads ---- */
	.open h2,
	.chapters h2 {
		margin: 0;
		padding-bottom: 12px;
		font-size: 28px;
		font-weight: 800;
		font-stretch: var(--display-stretch);
		letter-spacing: -0.02em;
		border-bottom: 3px solid var(--ink);
	}

	/* ---- Open now: a ruled table; the whole row is the link ---- */
	.row {
		position: relative;
		display: grid;
		grid-template-columns: 96px minmax(0, 1.3fr) minmax(0, 1fr) minmax(0, 1.1fr);
		gap: 24px;
		align-items: center;
		padding: 12px 8px;
		border-bottom: 1px solid var(--line);
		transition: background-color 0.15s ease;
	}
	.thead {
		padding-block: 10px;
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-2);
		border-bottom-color: var(--ink);
	}
	.row:not(.thead):hover {
		background: var(--surface);
	}
	.thumb {
		aspect-ratio: 3 / 2;
		background: var(--surface-2);
		overflow: hidden;
	}
	.thumb img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		/* the cover centres the scene at lesson size; crop in on it */
		transform: scale(2.3);
		transition: transform 0.3s cubic-bezier(0.23, 1, 0.32, 1);
	}
	.row:hover .thumb img {
		transform: scale(2.4);
	}
	.row h3 {
		display: flex;
		align-items: baseline;
		gap: 10px;
		margin: 0;
		font-size: 18px;
		font-weight: 650;
	}
	.link {
		color: var(--ink);
		text-decoration: none;
	}
	.link::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.row:hover .link {
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.link:focus-visible {
		outline: none;
	}
	.link:focus-visible::after {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}
	.tag {
		padding: 2px 7px;
		background: var(--tab);
		color: var(--on-tab);
		font-size: 11px;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.sys,
	.ima {
		margin: 0;
		font-size: 15px;
		color: var(--ink-2);
		font-variant-numeric: tabular-nums;
	}
	.ima {
		color: var(--ink);
	}

	/* ---- Chapters: four columns under one heavy rule ---- */
	.chapters {
		margin-top: 112px;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		grid-auto-rows: auto auto 1fr;
	}
	/* Heading, blurb and list sit on shared rows, so side-by-side lists line up. */
	.chapter {
		display: grid;
		grid-row: span 3;
		grid-template-rows: subgrid;
		align-content: start;
		padding: 22px 24px 8px;
		border-left: 1px solid var(--line);
		scroll-margin-top: 24px;
		transition: background-color 0.15s ease;
	}
	.chapter:hover {
		background: var(--surface);
	}
	.chapter:first-child {
		padding-left: 0;
		border-left: 0;
	}
	.chapter h3 {
		margin: 0;
		font-size: 22px;
		font-weight: 750;
		font-stretch: var(--display-stretch);
		letter-spacing: -0.02em;
		line-height: 1.15;
	}
	.chapter h3 a {
		color: var(--ink);
		text-underline-offset: 4px;
	}
	.chapter h3 a:hover {
		color: var(--tab-text);
	}
	.blurb {
		margin: 8px 0 16px;
		font-size: 15px;
		line-height: 1.5;
		color: var(--ink-2);
	}
	.chapter ul {
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 15px;
	}
	.chapter li {
		padding: 8px 0;
		border-top: 1px solid var(--line);
	}
	.chapter li a {
		color: var(--ink);
		text-decoration: none;
	}
	.chapter li a:hover {
		color: var(--tab-text);
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.more {
		color: var(--ink-3);
	}
	a.more {
		color: var(--tab-text) !important;
		font-weight: 650;
	}

	/* ---- The promise: a footnote in a frame ---- */
	.promise {
		margin-top: 112px;
		padding: 28px 0;
		border-top: 3px solid var(--ink);
		border-bottom: 1px solid var(--line);
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: 48px;
	}
	.promise p {
		margin: 0;
		font-size: 16px;
		color: var(--ink-2);
	}
	.promise .pledge {
		font-size: 24px;
		font-weight: 750;
		font-stretch: var(--display-stretch);
		letter-spacing: -0.02em;
		line-height: 1.2;
		color: var(--ink);
	}

	@media (max-width: 1100px) {
		.hero {
			grid-template-columns: minmax(0, 1fr);
			gap: 48px;
		}
		.formulas {
			max-width: 560px;
			margin-top: 0;
		}
		.grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.chapter:nth-child(3) {
			padding-left: 0;
			border-left: 0;
		}
		.chapter:nth-child(n + 3) {
			border-top: 1px solid var(--line);
		}
		.row {
			grid-template-columns: 96px minmax(0, 1.3fr) minmax(0, 1fr);
		}
		.ima,
		.thead span:last-child {
			display: none;
		}
	}

	/* Phones */
	@media (max-width: 760px) {
		.hero {
			padding: 44px 0 56px;
		}
		.formulas {
			padding: 18px 18px 14px;
		}
		.formulas div {
			grid-template-columns: minmax(0, 1fr);
			gap: 0;
			padding: 8px 0;
		}
		.formulas dd {
			color: var(--ink-2);
		}
		.cta {
			display: block;
			text-align: center;
		}
		.thead {
			display: none;
		}
		.row {
			grid-template-columns: 80px minmax(0, 1fr);
			gap: 4px 16px;
			padding: 12px 0;
		}
		.thumb {
			grid-row: span 2;
		}
		.row h3 {
			font-size: 17px;
		}
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
		.chapter,
		.chapter:nth-child(3) {
			padding: 20px 0 8px;
			border-left: 0;
		}
		.chapter + .chapter {
			border-top: 1px solid var(--line);
		}
		.promise {
			grid-template-columns: minmax(0, 1fr);
			gap: 12px;
		}
		.chapters,
		.promise {
			margin-top: 80px;
		}
		.chapter {
			scroll-margin-top: 60px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.gear svg,
		.piston {
			animation: none;
		}
		.cta,
		.thumb img,
		.chapter,
		.row {
			transition: none;
		}
	}
</style>
