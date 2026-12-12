<!--
	About vmechs: what it is, who it's for, how a page works, how accuracy is
	handled, and how to report a mistake (roadmap, Phase 1). Set as a
	handbook's front matter (ADR 0018): each section's heading beside its
	text, under a heavy rule.
-->
<script lang="ts">
	import Handbook from '#lib/components/Handbook.svelte';
	import PageMeta from '#lib/components/PageMeta.svelte';
	import { SITE } from '#lib/site.ts';

	const reportUrl = `${SITE.repo}/issues/new?template=report-a-mistake.yml`;
</script>

<PageMeta
	title="About"
	description="vmechs takes machines apart and sets them in motion: what it is, who it's for, how accuracy is handled, and how to report a mistake."
	path="/about"
	image="/covers/four-stroke-cycle.jpg"
/>

<Handbook about={false}>
	<article>
		<h1>Machines are easier to understand when you can watch them move.</h1>
		<p class="lede">
			vmechs takes machines apart and sets them in motion, one idea at a time: car engines and
			gearboxes, clocks and watches, the lever and the other simple machines, and the mechanisms
			they all share.
		</p>

		<section aria-labelledby="who">
			<h2 id="who">Who it’s for</h2>
			<p>
				Anyone curious about how things work, with no background needed, and engineering students
				who want the numbers behind the motion. Each page starts in plain words. The details, the
				formulas and the sources are one tap away, in its “All steps” sheet.
			</p>
		</section>

		<section aria-labelledby="how">
			<h2 id="how">How a page works</h2>
			<p>
				Each page shows one mechanism, driven by a single value, such as a crank angle or a push.
				Play it, pause it, or drag through it, and the subtitles explain each step as it happens.
				Nobody drew the motion by hand: it’s calculated from the same equations an engineer would
				use, and those calculations are tested.
			</p>
		</section>

		<section aria-labelledby="accuracy">
			<h2 id="accuracy">How accuracy is handled</h2>
			<ul>
				<li>Every page names its sources: textbooks, standards and handbooks.</li>
				<li>
					Every page says where it simplifies (no friction, idealised timing), and shows when it was
					last checked against its sources.
				</li>
				<li>The numbers on screen come from that tested code.</li>
			</ul>
			<p class="safety">
				vmechs explains how machines work. It never diagnoses a fault in your car, or in anything
				else.
			</p>
		</section>

		<section aria-labelledby="mistake">
			<h2 id="mistake">Spotted a mistake?</h2>
			<p>
				Every page ends with a “Report a mistake” link. It opens a short form on GitHub, with the
				page’s address already filled in (you’ll need a free GitHub account). Confirmed mistakes get
				fixed, and the page’s review date is updated.
			</p>
			<p>
				<a class="report" href={reportUrl} target="_blank" rel="noopener">Report a mistake</a>
				<span class="note">(opens GitHub)</span>
			</p>
		</section>
	</article>
</Handbook>

<style>
	article {
		padding-top: 64px;
	}
	h1,
	h2 {
		margin: 0;
		font-stretch: var(--display-stretch);
		letter-spacing: -0.03em;
		color: var(--ink);
		text-wrap: balance;
	}
	h1 {
		max-width: 16ch;
		font-size: clamp(40px, 6vw, 84px);
		line-height: 0.98;
		font-weight: 800;
	}
	.lede {
		max-width: 46ch;
		margin: 28px 0 0;
		font-size: 21px;
		line-height: 1.5;
		color: var(--ink-2);
	}
	/* each section: its heading in the left column, the text beside it */
	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		gap: 0 48px;
		margin-top: 72px;
		padding-top: 20px;
		border-top: 3px solid var(--ink);
	}
	section > :not(h2) {
		grid-column: 2;
	}
	section > :not(h2) + :not(h2) {
		margin-top: 14px;
	}
	h2 {
		grid-row: span 3;
		font-size: 24px;
		line-height: 1.15;
		font-weight: 800;
		letter-spacing: -0.02em;
	}
	p,
	li {
		max-width: 62ch;
		font-size: 17px;
		line-height: 1.65;
		color: var(--ink-2);
	}
	p,
	ul {
		margin: 0;
	}
	ul {
		padding: 0;
		list-style: none;
	}
	li {
		padding: 10px 0;
		border-top: 1px solid var(--line);
	}
	li:last-child {
		border-bottom: 1px solid var(--line);
	}
	/* the safety line, framed like a handbook's warning box */
	.safety {
		margin-top: 8px;
		padding: 14px 18px;
		border: 2px solid var(--ink);
		background: var(--surface);
		color: var(--ink);
		font-weight: 600;
	}
	.report {
		display: inline-block;
		padding: 12px 20px;
		background: var(--ink);
		color: var(--bg);
		font-weight: 650;
		text-decoration: none;
		transition:
			background-color 0.15s ease,
			transform 0.16s cubic-bezier(0.23, 1, 0.32, 1);
	}
	.report:hover {
		background: var(--tab);
		color: var(--on-tab);
	}
	.report:active {
		transform: scale(0.97);
	}
	.note {
		margin-left: 10px;
		font-size: 14px;
		color: var(--ink-3);
	}
	@media (max-width: 760px) {
		article {
			padding-top: 40px;
		}
		.lede {
			font-size: 18px;
		}
		section {
			grid-template-columns: minmax(0, 1fr);
			margin-top: 56px;
		}
		section > :not(h2) {
			grid-column: 1;
		}
		h2 {
			grid-row: auto;
			margin-bottom: 14px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.report {
			transition: none;
		}
	}
</style>
