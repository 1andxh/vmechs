<!--
	The wedge lesson's scene. Everything is placed from the lesson's one angle
	through wedgeAt (wedge.ts): which step, the wedge's length and thickness,
	how far it has gone in, and the forces.

	- A log in two halves, and a gold wedge above them, point down. Your push
	  drives it into the gap; the halves slide apart by the wedge's thickness at
	  the log's top. The machine moves; the load only spreads.
	- Your push (green) presses down on the wedge's back. Two arrows (blue), one
	  on each half, show the force pressing it aside. Arrow lengths follow the
	  forces.

	Machined (ADR 0019), in the lesson's colours (ADR 0015): the wedge gold, the wood blue, your push green.
	Coordinates: the log's top at y = 0, its middle at x = 0, y up, z towards
	the camera.
-->
<script lang="ts">
	import { T } from '@threlte/core';
	import { ExtrudeGeometry, Shape } from 'three';
	import { getCycle } from '../../animation/cycle.svelte.ts';
	import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
	import Studio from '../studio/Studio.svelte';
	import { useGlidedState } from '../studio/useGlide.svelte.ts';
	import Dimension from '../studio/Dimension.svelte';
	import Finish from '../studio/Finish.svelte';
	import ForceArrow from '../studio/ForceArrow.svelte';
	import { bevelled, rounded } from '../studio/shapes.ts';
	import type { V3 } from '../studio/fit.ts';
	import { wedgeAt } from './wedge.ts';
	import { PARTS } from '../palette.ts';

	const cycle = getCycle();
	// the sizes glide from one step's to the next (ADR 0019); within a step, 1:1 with the timeline
	const glided = useGlidedState(() => wedgeAt(cycle.angle));
	const now = $derived(glided.now);

	// the colours of the lesson's parts (ADR 0015)
	const WEDGE = PARTS.gold.fill;
	const WOOD = PARTS.blue.fill;
	const EFFORT = PARTS.green.fill;

	const HALF_W = 0.36; // each half of the log, across
	const LOG_H = 0.5; // the log's height
	const DEPTH = 0.42; // front to back, for the log and the wedge
	const ARROW_Z = DEPTH / 2 - 0.08; // the arrows run just inside the front faces

	// the wedge: a triangle, its tip at the origin, its back `length` above it
	const wedge = $derived.by(() => {
		const s = new Shape();
		s.moveTo(0, 0);
		s.lineTo(now.thickness / 2, now.length);
		s.lineTo(-now.thickness / 2, now.length);
		s.closePath();
		const g = new ExtrudeGeometry(s, bevelled(DEPTH));
		g.translate(0, 0, -DEPTH / 2);
		return g;
	});
	$effect(() => {
		const g = wedge;
		return () => g.dispose();
	});

	const tip = $derived(-now.effortMoved); // the tip goes in below the log's top
	const back = $derived(tip + now.length);
	const gap = $derived(now.loadMoved); // the halves part by the wedge's thickness at y = 0

	/** An arrow's length for a force: 1,000 N is the longest in this lesson. */
	const arrowLength = (newtons: number) => 0.2 + (0.45 * newtons) / 1000;

	// ---- camera: fit the log, the wedge and the arrows (Studio.svelte) ----
	const TARGET: V3 = [0, 0.2, 0];
	const DIR: V3 = [0.25, 0.32, 1]; // from a little to the right and above
	// room above the wedge for the readout, which sits over the top of the stage
	const HALF = { w: 1.15, h: 0.85 };
</script>

<Studio target={TARGET} dir={DIR} half={HALF} ground={{ y: -LOG_H, width: 3, depth: 1.6 }} />

<!-- the two halves of the log, pushed apart by the wedge -->
{#each [-1, 1] as side (side)}
	<T.Mesh position={[side * (gap / 2 + HALF_W / 2), -LOG_H / 2, 0]}>
		<T is={RoundedBoxGeometry} args={rounded(HALF_W, LOG_H, DEPTH)} />
		<Finish kind="anodised" color={WOOD} />
	</T.Mesh>
	<!-- the force pressing this half aside, from its outer face -->
	<ForceArrow
		from={[side * (gap / 2 + HALF_W + 0.04), -0.36, ARROW_Z]}
		angle={side > 0 ? 0 : Math.PI}
		length={arrowLength(now.load)}
		color={PARTS.blue.text}
		label="{Math.round(now.load)} N"
	/>
{/each}

<!-- the wedge, point down, driven into the gap -->
<T.Mesh geometry={wedge} position.y={tip}>
	<Finish kind="anodised" color={WEDGE} />
</T.Mesh>

<!-- your push: straight down onto the wedge's back -->
<ForceArrow
	from={[0, back + 0.04 + arrowLength(now.effort), ARROW_Z]}
	angle={-Math.PI / 2}
	length={arrowLength(now.effort)}
	color={PARTS.green.text}
	label="{Math.round(now.effort)} N"
/>

<!-- the two sizes that set the advantage: the wedge's length, and its thickness at the back -->
<Dimension
	a={[-now.thickness / 2, tip]}
	b={[-now.thickness / 2, back]}
	toward={[-1, 0]}
	offset={gap / 2 + HALF_W + 0.12}
	z={DEPTH / 2 + 0.02}
	color={PARTS.gold.text}
	text="{now.length.toFixed(2)} m"
/>
<Dimension
	a={[-now.thickness / 2, back]}
	b={[now.thickness / 2, back]}
	toward={[0, 1]}
	offset={0.1}
	along={now.thickness / 2 + 0.16}
	z={DEPTH / 2 + 0.02}
	color={PARTS.gold.text}
	text="{now.thickness.toFixed(2)} m"
/>
