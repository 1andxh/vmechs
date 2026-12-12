<!--
	A section page: one system's pages in teaching order (/learn/simple-machines).
	Where the system has families (systems.ts), the pages are grouped by them;
	each open page shows its cover, its one-line summary and, for the simple
	machines, its ideal mechanical advantage, so the page doubles as a students'
	cheat sheet. Pages still to come are listed, but don't link. Set as a
	handbook chapter (ADR 0018): a ruled table per family, formulas framed.
-->
<script lang="ts">
	import PageMeta from '#lib/components/PageMeta.svelte';
	import Handbook from '#lib/components/Handbook.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const s = $derived(data.system);
</script>

<PageMeta
	title={s.name}
	description="{s.blurb} {s.open} of {s.planned} pages open, each taken apart and set in motion."
	path="/learn/{s.id}"
	image={data.cover ?? '/covers/four-stroke-cycle.jpg'}
/>

<Handbook current={s.group}>
	<div class="intro">
		<h1>{s.name}</h1>
		<p class="lede">{s.blurb}</p>
		<p class="count">
			{s.open === s.planned
				? `All ${s.planned} pages open.`
				: `${s.open} of ${s.planned} pages open.`}
			{#if data.withNumbers}
				Each ends with the numbers: the formulas, a worked example and a question to try.
			{/if}
		</p>
	</div>

	{#each data.groups as group, i (group.name ?? i)}
		<section class="group" aria-labelledby="group-{i}">
			<h2 id="group-{i}" class:sr-only={!group.name}>{group.name ?? 'Pages'}</h2>
			<ol class="lessons" class:first={!group.name}>
				{#each group.lessons as lesson (lesson.slug)}
					<li class:open={lesson.href}>
						<span class="n">{lesson.n}</span>
						<div class="thumb">
							{#if lesson.cover}
								<img
									src={lesson.cover}
									alt=""
									width="1280"
									height="860"
									loading="lazy"
									decoding="async"
								/>
							{/if}
						</div>
						<div class="text">
							<h3>
								{#if lesson.href}
									<a class="link" href={lesson.href}>{lesson.title}</a>
								{:else}
									{lesson.title}
								{/if}
							</h3>
							{#if lesson.summary}<p class="sum">{lesson.summary}</p>{/if}
							{#if !lesson.href}<p class="soon">On the way</p>{/if}
						</div>
						{#if lesson.ima}
							<p class="ima"><abbr title="Ideal mechanical advantage">IMA</abbr> = {lesson.ima}</p>
						{/if}
					</li>
				{/each}
			</ol>
		</section>
	{/each}
</Handbook>

<style>
	.intro {
		max-width: 760px;
		padding: 64px 0 8px;
	}
	h1 {
		margin: 0;
		font-size: clamp(44px, 7vw, 96px);
		line-height: 0.95;
		font-stretch: var(--display-stretch);
		font-weight: 800;
		letter-spacing: -0.035em;
		text-wrap: balance;
	}
	.lede {
		margin: 24px 0 0;
		font-size: 20px;
		line-height: 1.5;
		color: var(--ink-2);
	}
	.count {
		margin: 10px 0 0;
		font-size: 15px;
		line-height: 1.55;
		color: var(--ink-3);
	}

	/* A family: its name as a section head over a heavy rule. */
	.group {
		margin-top: 72px;
	}
	h2 {
		margin: 0;
		padding-bottom: 12px;
		font-size: 28px;
		font-weight: 800;
		font-stretch: var(--display-stretch);
		letter-spacing: -0.02em;
		border-bottom: 3px solid var(--ink);
	}
	.lessons {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.lessons.first {
		border-top: 3px solid var(--ink);
	}
	li {
		position: relative;
		display: grid;
		/* the formulas sit in one column, so their left edges line up */
		grid-template-columns: 40px 120px minmax(0, 1fr) 290px;
		gap: 24px;
		align-items: center;
		padding: 16px 8px;
		border-bottom: 1px solid var(--line);
		transition: background-color 0.15s ease;
	}
	li.open:hover {
		background: var(--surface);
	}
	/* teaching order: the number is the sequence a student follows */
	.n {
		font-size: 28px;
		font-weight: 800;
		font-stretch: var(--display-stretch);
		color: var(--ink);
		font-variant-numeric: tabular-nums;
	}
	li:not(.open) .n {
		color: var(--ink-3);
	}
	.thumb {
		overflow: hidden;
		aspect-ratio: 3 / 2;
		background: var(--surface-2);
	}
	/* covers keep their scene small and centred; zoom in for a thumbnail */
	.thumb img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transform: scale(2.1);
		transition: transform 0.3s cubic-bezier(0.23, 1, 0.32, 1);
	}
	li.open:hover .thumb img {
		transform: scale(2.2);
	}
	h3 {
		margin: 0;
		font-size: 22px;
		line-height: 1.15;
		font-weight: 750;
		font-stretch: var(--display-stretch);
		letter-spacing: -0.02em;
	}
	li:not(.open) h3 {
		color: var(--ink-3);
	}
	.link {
		color: inherit;
		text-decoration: none;
	}
	/* the whole row is the link */
	.link::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	li.open:hover .link {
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
	.sum,
	.soon {
		margin: 6px 0 0;
		max-width: 60ch;
		font-size: 15px;
		line-height: 1.5;
		color: var(--ink-2);
	}
	.soon {
		color: var(--ink-3);
	}
	/* the formula, framed as a handbook sets its key formulas */
	.ima {
		margin: 0;
		padding: 8px 14px;
		border: 2px solid var(--ink);
		background: var(--surface);
		font-size: 15px;
		color: var(--ink);
		font-variant-numeric: tabular-nums;
		justify-self: start;
	}
	abbr {
		text-decoration: none;
		font-weight: 700;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}

	@media (max-width: 1000px) {
		li {
			grid-template-columns: 32px 100px minmax(0, 1fr);
		}
		.ima {
			grid-column: 3;
		}
	}
	@media (max-width: 760px) {
		.intro {
			padding-top: 40px;
		}
		.lede {
			font-size: 18px;
		}
		.group {
			margin-top: 56px;
		}
		li {
			grid-template-columns: 28px 80px minmax(0, 1fr);
			gap: 8px 14px;
			padding: 14px 0;
		}
		.n {
			font-size: 20px;
		}
		h3 {
			font-size: 18px;
		}
		.ima {
			grid-column: 3;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		li,
		.thumb img {
			transition: none;
		}
	}
</style>
