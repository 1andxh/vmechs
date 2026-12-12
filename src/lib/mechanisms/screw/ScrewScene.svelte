<!--
	The screw lesson's scene: a screw jack. Everything is placed from the
	lesson's one angle through screwAt (screw.ts): which step, the pitch, the
	radius it is turned at, how many turns, and the forces.

	- A gold threaded rod turns in a grey base, the nut, and lifts a blue load
	  (the corner of a car) on a cap that doesn't turn. The thread is drawn to
	  the step's pitch. Turning once raises the rod one pitch, so its thread
	  looks still where it passes through the nut, as on a real jack.
	- Steps 1 and 2 turn the screw by its head; from step 3 a grey handle, a
	  lever, turns it. Your push (green) acts at the head's rim or the handle's
	  tip, round the circle; the load's weight (blue) presses down on top.
	  Arrow lengths follow the forces.

	Machined (ADR 0019), in the lesson's colours (ADR 0015): the screw gold, the load blue, your push green,
	the base, head, handle and cap warm grey. Coordinates: the screw's axis is
	the y axis, the nut's top at y = 0.2, z towards the camera.
-->
<script lang="ts">
	import { T } from '@threlte/core';
	import { Curve, TubeGeometry, Vector3 } from 'three';
	import { getCycle } from '../../animation/cycle.svelte.ts';
	import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
	import Studio from '../studio/Studio.svelte';
	import { useGlidedState } from '../studio/useGlide.svelte.ts';
	import Dimension from '../studio/Dimension.svelte';
	import Finish from '../studio/Finish.svelte';
	import ForceArrow from '../studio/ForceArrow.svelte';
	import { bevelled, rounded } from '../studio/shapes.ts';
	import type { V3 } from '../studio/fit.ts';
	import { screwAt } from './screw.ts';
	import { PARTS, STRUCTURE } from '../palette.ts';

	const cycle = getCycle();
	// the sizes glide from one step's to the next (ADR 0019); within a step, 1:1 with the timeline
	const glided = useGlidedState(() => screwAt(cycle.angle));
	const now = $derived(glided.now);

	// the colours of the lesson's parts (ADR 0015)
	const SCREW = PARTS.gold.fill;
	const LOAD = PARTS.blue.fill;

	const ROD = 0.042; // the rod's radius, inside the thread
	const THREAD = 0.05; // the thread's radius (the head's too)
	const BOTTOM = -0.1; // the rod's foot at rest
	const TOP = 0.62; // the rod's top at rest
	const BASE_TOP = 0.2;
	const PITCH_AT = BASE_TOP + 0.06; // where the pitch is measured, just above the nut

	/** The thread: a helix round the rod, rising one pitch per turn. */
	class Helix extends Curve<Vector3> {
		pitch: number;
		length: number;
		constructor(pitch: number, length: number) {
			super();
			this.pitch = pitch;
			this.length = length;
		}
		getPoint(t: number, target = new Vector3()) {
			const turns = this.length / this.pitch;
			const a = 2 * Math.PI * turns * t;
			return target.set(THREAD * Math.cos(a), this.length * t, -THREAD * Math.sin(a));
		}
	}
	const thread = $derived.by(() => {
		const length = TOP - BOTTOM - 0.04;
		const turns = length / now.pitch;
		return new TubeGeometry(new Helix(now.pitch, length), Math.round(turns * 28), 0.009, 8);
	});
	$effect(() => {
		const g = thread;
		return () => g.dispose();
	});

	// turning one way raises the rod one pitch per turn (screw.ts); the jack starts
	// with the handle pointing at the camera, so your push runs across the screen
	const spin = $derived(2 * Math.PI * now.turns - Math.PI / 2);
	const GRIP = TOP - 0.2; // the height of the head or handle, below the load
	const lift = $derived(now.loadMoved);

	/** An arrow's length for a force: 200 N is the longest push in this lesson. */
	const pushLength = (newtons: number) => 0.12 + (0.33 * newtons) / 200;
	const weightLength = 0.3;

	// ---- camera: fit the jack, its handle and the arrows (Studio.svelte) ----
	const TARGET: V3 = [0.05, 0.6, 0];
	const DIR: V3 = [0.45, 0.42, 1]; // from the right and above, to see the handle go round
	// room above for the readout, which sits over the top of the stage
	const HALF = { w: 0.6, h: 0.82 };
</script>

<Studio target={TARGET} dir={DIR} half={HALF} />

<!-- the base: the nut the screw turns in -->
<T.Mesh position.y={BASE_TOP / 2}>
	<T.CylinderGeometry args={[0.13, 0.17, BASE_TOP, 40]} />
	<Finish kind="aluminium" />
</T.Mesh>

<!-- the screw, turning and rising together -->
<T.Group position.y={lift} rotation.y={spin}>
	<T.Mesh position.y={(BOTTOM + TOP) / 2}>
		<T.CylinderGeometry args={[ROD, ROD, TOP - BOTTOM, 32]} />
		<Finish kind="anodised" color={SCREW} />
	</T.Mesh>
	<T.Mesh geometry={thread} position.y={BOTTOM + 0.02}>
		<Finish kind="anodised" color={SCREW} />
	</T.Mesh>
	{#if now.handle}
		<!-- the handle, a lever, from the axis out to the radius you push at -->
		<T.Mesh position={[now.radius / 2, GRIP, 0]} rotation.z={Math.PI / 2}>
			<T.CylinderGeometry args={[0.014, 0.014, now.radius, 12]} />
			<Finish kind="steel" />
		</T.Mesh>
		<T.Mesh position={[now.radius, GRIP, 0]}>
			<T.SphereGeometry args={[0.025, 16, 10]} />
			<Finish kind="aluminium" />
		</T.Mesh>
	{:else}
		<!-- the head you turn it by -->
		<T.Mesh position.y={GRIP}>
			<T.CylinderGeometry args={[now.radius + 0.012, now.radius + 0.012, 0.05, 6]} />
			<Finish kind="aluminium" />
		</T.Mesh>
	{/if}
	<!-- your push, at the head's rim or the handle's tip, round the circle -->
	<!-- (a ForceArrow lies in its group's xy plane: turn it to run along −z) -->
	<T.Group position={[now.radius + 0.02, GRIP, 0]} rotation.y={Math.PI / 2}>
		<ForceArrow
			from={[-pushLength(now.effort), 0, 0]}
			length={pushLength(now.effort)}
			color={PARTS.green.text}
			label="{Math.round(now.effort)} N"
		/>
	</T.Group>
</T.Group>

<!-- the cap, which doesn't turn, and the load on it -->
<T.Mesh position.y={TOP + 0.02 + lift}>
	<T.CylinderGeometry args={[0.07, 0.07, 0.04, 32]} />
	<Finish kind="aluminium" />
</T.Mesh>
<T.Mesh position.y={TOP + 0.04 + 0.08 + lift}>
	<T is={RoundedBoxGeometry} args={rounded(0.36, 0.16, 0.28)} />
	<Finish kind="anodised" color={LOAD} />
</T.Mesh>
<!-- the load's weight, pressing down on its top -->
<ForceArrow
	from={[0, TOP + 0.2 + weightLength + lift, 0]}
	angle={-Math.PI / 2}
	length={weightLength}
	color={PARTS.blue.text}
	label="{Math.round(now.load).toLocaleString('en-GB')} N"
/>

<!-- the pitch: how far it rises in one turn, measured between two turns of the thread -->
<Dimension
	a={[THREAD + 0.02, PITCH_AT + lift]}
	b={[THREAD + 0.02, PITCH_AT + now.pitch + lift]}
	toward={[1, 0]}
	offset={0.14}
	z={0.12}
	color={PARTS.gold.text}
	text="{(now.pitch * 1000).toFixed(0)} mm"
/>
