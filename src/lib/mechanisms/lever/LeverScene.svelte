<!--
	The lever lesson's scene. Everything is placed from the lesson's one angle
	through leverAt (lever.ts): which step, the lever's class and arms, its
	tilt, and the forces.

	- A bar on a wedge-shaped fulcrum, standing on the page with a soft contact
	  shadow under it. The bar turns about the fulcrum's tip; the load (a block,
	  bigger for a heavier load) rides on it.
	- Two arrows, always vertical: your push and the load's weight, each with
	  its force in newtons. Their lengths follow the forces, so 900 N looks
	  three times 300 N.
	- Dimension lines under the bar, as in an engineering drawing: the effort
	  arm and the load arm with their lengths. They turn with the bar.
	- In "The trade", two markers show how far each end has moved.

	Machined, not modelled (ADR 0019): rounded edges, a brushed-aluminium bar,
	anodised parts in the lesson's colours (ADR 0015). The arrows, dimension
	lines and markers are drawing, not machine: flat and unlit. When the lesson
	moves to its next step, the drawn layout glides there (glide.ts) instead of
	snapping; within a step it follows the angle exactly. Coordinates: x along
	the bar, y up, z towards the camera; the bar's middle is at x = 0.
-->
<script lang="ts">
	import { T } from '@threlte/core';
	import { ExtrudeGeometry, Shape } from 'three';
	import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
	import { getCycle } from '../../animation/cycle.svelte.ts';
	import Studio from '../studio/Studio.svelte';
	import type { V3 } from '../studio/fit.ts';
	import { useGlide } from '../studio/useGlide.svelte.ts';
	import Dimension from '../studio/Dimension.svelte';
	import Finish from '../studio/Finish.svelte';
	import ForceArrow from '../studio/ForceArrow.svelte';
	import { bevelled } from '../studio/shapes.ts';
	import { layout, leverAt } from './lever.ts';
	import { PARTS } from '../palette.ts';

	const cycle = getCycle();
	const now = $derived(leverAt(cycle.angle));

	// the colours of the lesson's parts (ADR 0015): fills for the machine, the
	// darker text shades for the drawing laid over it
	const EFFORT = PARTS.green.fill;
	const LOAD = PARTS.blue.fill;
	const FULCRUM = PARTS.gold.fill;
	const EFFORT_INK = PARTS.green.text;
	const LOAD_INK = PARTS.blue.text;
	const H = 0.55; // height of the fulcrum's tip
	const BAR = { thick: 0.08, depth: 0.36, overhang: 0.15 };

	// the fulcrum: a wedge, its tip under the bar
	const wedge = (() => {
		const s = new Shape();
		s.moveTo(-0.24, 0);
		s.lineTo(0.24, 0);
		s.lineTo(0, H);
		s.closePath();
		// a small bevel on every edge, so the light catches it like a machined part
		const g = new ExtrudeGeometry(s, bevelled(0.5));
		g.translate(0, 0, -0.25);
		return g;
	})();

	// where things sit along the bar, the fulcrum at 0, then shifted so the bar's middle is at x = 0
	const pos = $derived(layout(now.cls, now.effortArm, now.loadArm));
	const ends = $derived([
		Math.min(pos.effort, pos.load, pos.fulcrum),
		Math.max(pos.effort, pos.load, pos.fulcrum)
	]);
	const shift = $derived(-(ends[0] + ends[1]) / 2);
	const pivot = $derived(shift); // the fulcrum's x in the scene

	// a point on the bar's top surface, `x` along it from the fulcrum, in the scene
	const onBar = (x: number): [number, number] => {
		const t = now.tilt;
		const up = BAR.thick;
		return [pivot + x * Math.cos(t) - up * Math.sin(t), H + x * Math.sin(t) + up * Math.cos(t)];
	};

	const block = $derived(0.3 + 0.2 * Math.cbrt(now.load / 300)); // side of the load block
	/** An arrow's length for a force: 900 N is the longest. */
	const arrowLength = (newtons: number) => 0.3 + (0.9 * newtons) / 900;

	// your push: down on the bar in the first class (the effort end goes down),
	// up from it in the second and third (you lift)
	const effortDown = $derived(now.cls === 1);

	// "The trade": how far each end has risen or fallen from rest
	const REST = H + BAR.thick; // the bar's top surface when level
	const travel = $derived(
		now.step === 2
			? [
					[pos.effort, EFFORT],
					[pos.load, LOAD]
				].map(([x, color]) => {
					const [sx, sy] = onBar(x as number);
					return { x: sx, from: REST, to: sy, color: color as string };
				})
			: []
	);

	// ---- the glide: when the step changes, the drawn layout eases to the new one ----
	const glide = useGlide(
		() => [
			pivot,
			pos.effort,
			pos.load,
			ends[0],
			ends[1],
			block,
			arrowLength(now.effort),
			arrowLength(now.load),
			now.tilt
		],
		() => now.step
	);
	const shown = $derived(glide.shown);
	const d = $derived({
		pivot: shown[0],
		effort: shown[1],
		load: shown[2],
		left: shown[3],
		right: shown[4],
		block: shown[5],
		effortLen: shown[6],
		loadLen: shown[7],
		tilt: shown[8]
	});
	// a point on the bar's top surface, as drawn
	const onShownBar = (x: number): [number, number] => {
		const t = d.tilt;
		return [
			d.pivot + x * Math.cos(t) - BAR.thick * Math.sin(t),
			H + x * Math.sin(t) + BAR.thick * Math.cos(t)
		];
	};
	const shownEffortAt = $derived(onShownBar(d.effort));
	const shownLoadTop = $derived.by((): [number, number] => {
		const [x, y] = onShownBar(d.load);
		return [x - d.block * Math.sin(d.tilt), y + d.block * Math.cos(d.tilt)];
	});

	// ---- the machine's parts: rounded like machined stock ----
	const barGeo = $derived(
		new RoundedBoxGeometry(d.right - d.left + 2 * BAR.overhang, BAR.thick, BAR.depth, 3, 0.014)
	);
	const blockGeo = $derived(new RoundedBoxGeometry(d.block, d.block, d.block, 4, 0.03));
	$effect(() => {
		const g = barGeo;
		return () => g.dispose();
	});
	$effect(() => {
		const g = blockGeo;
		return () => g.dispose();
	});

	// ---- the drawing: labels read off what is drawn, so during a glide they count across too ----
	const forceOf = (len: number) => Math.round((len - 0.3) * 1000); // arrowLength, inverted
	const fmt = (m: number) => `${Math.abs(m).toFixed(2)} m`;
	const dims = $derived([
		{ to: d.effort, offset: 0.2, color: EFFORT_INK },
		// in the first class the arms are on opposite sides and share a line; otherwise stack them
		{ to: d.load, offset: now.cls === 1 ? 0.2 : 0.34, color: LOAD_INK }
	]);
	const FRONT = BAR.depth / 2 + 0.03; // the drawing sits just in front of the machine

	// ---- camera: fit the lever, its arrows and its dimensions on any screen (Studio.svelte) ----
	const TARGET: V3 = [0, 1.05, 0];
	const DIR: V3 = [0.18, 0.32, 1]; // from a little to the right and above
	const HALF = { w: 2.3, h: 1.6 }; // room for the tallest arrow, on step 5
</script>

<Studio target={TARGET} dir={DIR} half={HALF} ground={{ y: 0, width: 7, depth: 3 }} />

<!-- the fulcrum: anodised gold -->
<T.Mesh geometry={wedge} position={[d.pivot, 0, 0]}>
	<Finish kind="anodised" color={FULCRUM} />
</T.Mesh>

<!-- the bar and the load on it, turning about the fulcrum's tip -->
<T.Group position={[d.pivot, H, 0]} rotation.z={d.tilt}>
	<T.Mesh geometry={barGeo} position={[(d.left + d.right) / 2, BAR.thick / 2, 0]}>
		<Finish kind="aluminium" />
	</T.Mesh>
	<T.Mesh geometry={blockGeo} position={[d.load, BAR.thick + d.block / 2, 0]}>
		<Finish kind="anodised" color={LOAD} />
	</T.Mesh>

	<!-- the arms, dimensioned under the bar; they turn with it -->
	{#each dims as dim, i (i)}
		<Dimension
			a={[0, 0]}
			b={[dim.to, 0]}
			toward={[0, -1]}
			offset={dim.offset}
			z={FRONT}
			color={dim.color}
			text={fmt(dim.to)}
		/>
	{/each}
</T.Group>

<!-- forces: your push and the load's weight, each with its value -->
<ForceArrow
	from={effortDown
		? [shownEffortAt[0], shownEffortAt[1] + d.effortLen, 0]
		: [shownEffortAt[0], shownEffortAt[1], 0]}
	angle={effortDown ? -Math.PI / 2 : Math.PI / 2}
	length={d.effortLen}
	color={EFFORT_INK}
	label="{forceOf(d.effortLen)} N"
/>
<ForceArrow
	from={[shownLoadTop[0], shownLoadTop[1] + d.loadLen, 0]}
	angle={-Math.PI / 2}
	length={d.loadLen}
	color={LOAD_INK}
	label="{forceOf(d.loadLen)} N"
/>

<!-- "The trade": a bar for each end's travel, from rest to where it is now -->
{#each travel as t (t.x)}
	{@const lo = Math.min(t.from, t.to)}
	{@const hi = Math.max(t.from, t.to)}
	<T.Mesh position={[t.x, (lo + hi) / 2, BAR.depth / 2 + 0.05]}>
		<T.BoxGeometry args={[0.024, Math.max(0.001, hi - lo), 0.024]} />
		<T.MeshBasicMaterial color={t.color} />
	</T.Mesh>
{/each}
