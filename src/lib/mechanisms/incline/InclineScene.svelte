<!--
	The inclined plane lesson's scene. Everything is placed from the lesson's
	one angle through inclineAt (incline.ts): which step, the ramp's length and
	height, how far the block has been pushed, and the forces.

	- A gold ramp rising to the right, against a grey ledge at its top, the
	  height the block is being raised to. The ramp's length changes by step,
	  its height stays 1 m.
	- A blue block slides up the slope. Your push (green) acts behind it,
	  along the slope; its weight (blue) presses down on its top. In the last
	  step, friction (red) acts down the slope, at the surface it rubs on.
	  Arrow lengths follow the forces.

	Machined (ADR 0019), in the lesson's colours (ADR 0015): the ramp gold, the load blue, your push green,
	friction red, the ledge warm grey. Coordinates: the ramp's foot at the
	origin, x to the right along the ground, y up, z towards the camera.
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
	import { inclineAt } from './incline.ts';
	import { PARTS, STRUCTURE } from '../palette.ts';

	const cycle = getCycle();
	// the sizes glide from one step's to the next (ADR 0019); within a step, 1:1 with the timeline
	const glided = useGlidedState(() => inclineAt(cycle.angle));
	const now = $derived(glided.now);

	// the colours of the lesson's parts (ADR 0015)
	const RAMP = PARTS.gold.fill;
	const LOAD = PARTS.blue.fill;
	const EFFORT = PARTS.green.fill;
	const FRICTION = PARTS.red.fill;

	const DEPTH = 0.7; // the ramp's width, front to back
	const SIDE = 0.32; // the block's side
	const START = 0.12; // where the block starts, as a share of the slope
	const ARROW_Z = DEPTH / 2 - 0.12; // the arrows run just inside the ramp's front face

	const run = $derived(Math.sqrt(now.length ** 2 - now.height ** 2)); // the horizontal run
	const theta = $derived(Math.atan2(now.height, run));
	const up = $derived([Math.cos(theta), Math.sin(theta)]); // along the slope
	const out = $derived([-Math.sin(theta), Math.cos(theta)]); // out of the slope

	// the ramp: a right-angled wedge, its slope from the origin to (run, height)
	const ramp = $derived.by(() => {
		const s = new Shape();
		s.moveTo(0, 0);
		s.lineTo(run, 0);
		s.lineTo(run, now.height);
		s.closePath();
		const g = new ExtrudeGeometry(s, bevelled(DEPTH));
		g.translate(0, 0, -DEPTH / 2);
		return g;
	});
	$effect(() => {
		const g = ramp;
		return () => g.dispose();
	});

	// the block's distance up the slope, from the foot to its back face
	const along = $derived(START * now.length + now.effortMoved);
	/** A point `s` along the slope and `n` out from it. */
	const at = (s: number, n: number): [number, number] => [
		up[0] * s + out[0] * n,
		up[1] * s + out[1] * n
	];
	const centre = $derived(at(along + SIDE / 2, SIDE / 2));

	/** An arrow's length for a force: 300 N is the longest in this lesson. */
	const arrowLength = (newtons: number) => 0.2 + (0.45 * newtons) / 300;

	// ---- camera: fit the ramp, the ledge and the arrows (Studio.svelte) ----
	// The ramp grows from 1.5 to 6 m long, so the frame follows it.
	const TARGET: V3 = $derived([run / 2 + 0.2, 0.75, 0]);
	const DIR: V3 = [0.12, 0.3, 1]; // from a little to the right and above
	// room above for the readout, which sits over the top of the stage
	const HALF = $derived({ w: run / 2 + 0.8, h: 1.25 }); // and the height's dimension, right of the ledge
</script>

<Studio
	target={TARGET}
	dir={DIR}
	half={HALF}
	ground={{ y: 0, x: run / 2 + 0.3, width: run + 2, depth: 2 }}
/>

<!-- the ledge at the top of the ramp: the height the block is raised to -->
<T.Mesh position={[run + 0.3, now.height / 2, 0]}>
	<T is={RoundedBoxGeometry} args={rounded(0.6, now.height, DEPTH)} />
	<Finish kind="aluminium" />
</T.Mesh>

<!-- the ramp -->
<T.Mesh geometry={ramp}>
	<Finish kind="anodised" color={RAMP} />
</T.Mesh>

<!-- the block, sitting on the slope -->
<T.Mesh position={[centre[0], centre[1], 0]} rotation.z={theta}>
	<T is={RoundedBoxGeometry} args={rounded(SIDE, SIDE, SIDE)} />
	<Finish kind="anodised" color={LOAD} />
</T.Mesh>

<!-- your push: along the slope, ending at the block's back face -->
<ForceArrow
	from={[...at(along - arrowLength(now.effort) - 0.02, SIDE / 2), ARROW_Z]}
	angle={theta}
	length={arrowLength(now.effort)}
	color={PARTS.green.text}
	label="{Math.round(now.effort)} N"
/>
<!-- its weight: straight down onto its top -->
<ForceArrow
	from={[centre[0], centre[1] + SIDE / 2 + 0.05 + arrowLength(now.load), ARROW_Z]}
	angle={-Math.PI / 2}
	length={arrowLength(now.load)}
	color={PARTS.blue.text}
	label="{Math.round(now.load)} N"
/>
<!-- friction: down the slope, along the surface the block rubs on -->
{#if now.friction > 0}
	<ForceArrow
		from={[...at(along + SIDE * 0.75, 0.03), ARROW_Z]}
		angle={theta + Math.PI}
		length={arrowLength(now.friction)}
		color={PARTS.red.text}
		label="{Math.round(now.friction)} N"
	/>
{/if}

<!-- the slope's length, drawn on the ramp's face, and its height, beside the ledge -->
<Dimension
	a={[0, 0]}
	b={[run, now.height]}
	toward={[Math.sin(theta), -Math.cos(theta)]}
	offset={Math.min(0.16, now.height * 0.3)}
	z={DEPTH / 2 + 0.01}
	color={PARTS.gold.text}
	text="{now.length.toFixed(2)} m"
/>
<Dimension
	a={[run + 0.6, 0]}
	b={[run + 0.6, now.height]}
	toward={[1, 0]}
	offset={0.14}
	z={DEPTH / 2}
	color={PARTS.gold.text}
	text="{now.height.toFixed(2)} m"
/>
