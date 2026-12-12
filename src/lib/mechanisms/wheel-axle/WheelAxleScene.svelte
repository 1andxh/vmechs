<!--
	The wheel and axle lesson's scene. Everything is placed from the lesson's one
	angle through wheelAxleAt (wheel-axle.ts): which step, the radii, how far
	the pair has turned, and the forces.

	- A spoked wheel and a thin axle, fixed together on one centre, held by a
	  grey bracket behind. The spokes make the turning easy to see.
	- A rope hangs from the left of the wheel and another from the right of the
	  axle, in front of the wheel. In steps 1 to 4 you pull the wheel's rope and
	  the axle's rope lifts the load; in step 5 you pull the axle's rope and the
	  wheel's lifts it.
	- Two arrows, always vertical: your pull (green) and the load's weight
	  (blue), each with its value. Their lengths follow the forces.
	- The two radii, dimensioned on the front, as in an engineering drawing.

	Machined (ADR 0019), in the lesson's colours (ADR 0015): the wheel green, the axle gold, the load blue,
	the bracket and ropes warm grey. Coordinates: the axle's centre at the
	origin, x to the right, y up, z towards the camera.
-->
<script lang="ts">
	import { T } from '@threlte/core';
	import { getCycle } from '../../animation/cycle.svelte.ts';
	import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
	import Studio from '../studio/Studio.svelte';
	import { useGlidedState } from '../studio/useGlide.svelte.ts';
	import Dimension from '../studio/Dimension.svelte';
	import Finish from '../studio/Finish.svelte';
	import ForceArrow from '../studio/ForceArrow.svelte';
	import { bevelled, rounded } from '../studio/shapes.ts';
	import type { V3 } from '../studio/fit.ts';
	import { wheelAxleAt } from './wheel-axle.ts';
	import { PARTS, STRUCTURE } from '../palette.ts';

	const cycle = getCycle();
	// the sizes glide from one step's to the next (ADR 0019); within a step, 1:1 with the timeline
	const glided = useGlidedState(() => wheelAxleAt(cycle.angle));
	const now = $derived(glided.now);

	// the colours of the lesson's parts (ADR 0015)
	const WHEEL = PARTS.green.fill;
	const AXLE = PARTS.gold.fill;
	const LOAD = PARTS.blue.fill;
	const EFFORT = PARTS.green.fill; // your pull, the same green as the lever's
	// the darker text shades, for the drawing laid over the machine
	const EFFORT_INK = PARTS.green.text;
	const LOAD_INK = PARTS.blue.text;
	const WHEEL_INK = PARTS.green.text;
	const AXLE_INK = PARTS.gold.text;

	const REST = -0.8; // where both ropes end, at rest
	const AXLE_ROPE_Z = 0.22; // the axle's rope hangs in front of the wheel
	const ROPE = 0.012;

	// The wheel's rope hangs from its left, the axle's from its right. Which one
	// you pull, and which one carries the load, depends on the step.
	const pullOnWheel = $derived(now.driven === 'wheel');
	const pull = $derived({
		x: pullOnWheel ? -now.wheel : now.axle,
		z: pullOnWheel ? 0 : AXLE_ROPE_Z,
		end: REST - now.effortMoved
	});
	const hang = $derived({
		x: pullOnWheel ? now.axle : -now.wheel,
		z: pullOnWheel ? AXLE_ROPE_Z : 0,
		top: REST + now.loadMoved
	});

	const block = $derived(0.22 + 0.18 * Math.cbrt(now.load / 300)); // side of the load block
	/** An arrow's length for a force: 300 N is the longest in this lesson. */
	const arrowLength = (newtons: number) => 0.2 + (0.45 * newtons) / 300;

	// ---- camera: fit the machine, its ropes and arrows on any screen (Studio.svelte) ----
	const TARGET: V3 = [0, -0.58, 0.1];
	const DIR: V3 = [0.3, 0.18, 1]; // from a little to the right and above, so the axle shows in front
	// room above the bracket for the numbers readout, which sits over the top of the stage
	const HALF = { w: 1.0, h: 1.7 };
</script>

<Studio target={TARGET} dir={DIR} half={HALF} />

{#snippet rope(x: number, z: number, from: number, to: number)}
	<T.Mesh position={[x, (from + to) / 2, z]}>
		<T.CylinderGeometry args={[ROPE, ROPE, Math.max(0.001, from - to), 8]} />
		<Finish kind="rope" />
	</T.Mesh>
{/snippet}

<!-- the bracket: a post behind the wheel, up from the axle to a short beam -->
<T.Mesh position={[0, 0.375, -0.32]}>
	<T is={RoundedBoxGeometry} args={rounded(0.1, 0.75, 0.1)} />
	<Finish kind="aluminium" />
</T.Mesh>
<T.Mesh position={[0, 0.75, -0.32]}>
	<T is={RoundedBoxGeometry} args={rounded(0.8, 0.08, 0.16)} />
	<Finish kind="aluminium" />
</T.Mesh>

<!-- the wheel and the axle, fixed together, turning about one centre -->
<T.Group rotation.z={now.spin}>
	<T.Mesh>
		<T.TorusGeometry args={[now.wheel, 0.035, 14, 72]} />
		<Finish kind="anodised" color={WHEEL} />
	</T.Mesh>
	{#each [0, 1, 2, 3] as i (i)}
		<T.Mesh rotation.z={(i * Math.PI) / 4}>
			<T is={RoundedBoxGeometry} args={rounded(2 * now.wheel, 0.035, 0.03)} />
			<Finish kind="anodised" color={WHEEL} />
		</T.Mesh>
	{/each}
	<T.Mesh position.z={0.02} rotation.x={Math.PI / 2}>
		<T.CylinderGeometry args={[now.axle, now.axle, 0.7, 40]} />
		<Finish kind="anodised" color={AXLE} />
	</T.Mesh>
	<!-- a flat on the axle's front, so it can be seen turning too -->
	<T.Mesh position={[0, now.axle * 0.55, 0.37]}>
		<T is={RoundedBoxGeometry} args={rounded(now.axle * 0.9, now.axle * 0.5, 0.01)} />
		<Finish kind="steel" />
	</T.Mesh>
</T.Group>

<!-- your pull: a rope down to a handle, and an arrow below it -->
{@render rope(pull.x, pull.z, 0, pull.end)}
<T.Mesh position={[pull.x, pull.end - 0.04, pull.z]}>
	<T.SphereGeometry args={[0.045, 20, 12]} />
	<Finish kind="anodised" color={EFFORT} />
</T.Mesh>
<ForceArrow
	from={[pull.x, pull.end - 0.09, pull.z]}
	angle={-Math.PI / 2}
	length={arrowLength(now.effort)}
	color={EFFORT_INK}
	label="{Math.round(now.effort)} N"
/>

<!-- the load: a rope down to a block, and its weight below it -->
{@render rope(hang.x, hang.z, 0, hang.top)}
<T.Mesh position={[hang.x, hang.top - block / 2, hang.z]}>
	<T is={RoundedBoxGeometry} args={rounded(block, block, block)} />
	<Finish kind="anodised" color={LOAD} />
</T.Mesh>
<ForceArrow
	from={[hang.x, hang.top - block - 0.03, hang.z]}
	angle={-Math.PI / 2}
	length={arrowLength(now.load)}
	color={LOAD_INK}
	label="{Math.round(now.load)} N"
/>

<!-- the two radii, drawn from the centre on the front, their values just past the ends -->
<Dimension
	a={[0, 0]}
	b={[-now.wheel * Math.SQRT1_2, now.wheel * Math.SQRT1_2]}
	toward={[Math.SQRT1_2, Math.SQRT1_2]}
	offset={0}
	along={now.wheel / 2 + 0.13}
	z={0.08}
	color={WHEEL_INK}
	text="{now.wheel.toFixed(2)} m"
/>
<Dimension
	a={[0, 0]}
	b={[now.axle * Math.SQRT1_2, now.axle * Math.SQRT1_2]}
	toward={[-Math.SQRT1_2, Math.SQRT1_2]}
	offset={0}
	along={now.axle / 2 + 0.12}
	z={0.4}
	color={AXLE_INK}
	text="{now.axle.toFixed(2)} m"
/>
