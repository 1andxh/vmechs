<!--
	The pulley lesson's scene. Everything is placed from the lesson's one angle
	through pulleyAt (pulley.ts): which step, how the rope is threaded, how far
	the load has risen, and the forces.

	- The pulleys sit in a row, as in a textbook figure, so every rope runs
	  straight up and down and can be counted. Ropes 0 to n − 1 hold the load;
	  rope n, on the right, is the one you pull.
	- Fixed pulleys hang from a grey beam; moving pulleys hang from a grey bar
	  that carries the load. Each pulley turns by the rope that has run through it.
	- Two arrows, always vertical: your pull (green) and the load's weight (blue),
	  each with its value.

	Machined (ADR 0019), in the lesson's colours (ADR 0015): fixed pulleys gold, moving pulleys red, the load
	blue, your pull green, the beam, bar and rope warm grey. Coordinates: the
	fixed pulleys' centres at y = 0, x to the right, y up, z towards the camera.
-->
<script lang="ts">
	import { T } from '@threlte/core';
	import { getCycle } from '../../animation/cycle.svelte.ts';
	import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
	import Studio from '../studio/Studio.svelte';
	import Finish from '../studio/Finish.svelte';
	import ForceArrow from '../studio/ForceArrow.svelte';
	import { rounded } from '../studio/shapes.ts';
	import type { V3 } from '../studio/fit.ts';
	import { pulleyAt, ropeThrough } from './pulley.ts';
	import { PARTS, STRUCTURE } from '../palette.ts';

	const cycle = getCycle();
	const now = $derived(pulleyAt(cycle.angle));

	// the colours of the lesson's parts (ADR 0015)
	const FIXED = PARTS.gold.fill;
	const MOVING = PARTS.red.fill;
	const LOAD = PARTS.blue.fill;
	const EFFORT = PARTS.green.fill;

	const R = 0.14; // every pulley's radius: neighbouring ropes are 2R apart
	const BEAM = 0.32; // the beam's height above the fixed pulleys
	const LOW = -1.0; // the moving pulleys' centres at rest
	const HANDLE = -0.75; // where your rope ends at rest
	const ROPE = 0.012;
	const BLOCK = 0.32; // the load's side

	// ropes 0..n, left to right, centred on x = 0
	const ropeX = $derived(
		Array.from({ length: now.ropes + 1 }, (_, k) => (k - now.ropes / 2) * 2 * R)
	);
	const low = $derived(LOW + now.lift); // the moving pulleys rise with the load

	// each pulley joins rope k to rope k + 1, between them; it turns by the rope run through it
	// (over a fixed pulley the rope runs clockwise as seen, under a moving one anticlockwise)
	const pulleys = $derived(
		now.joins.map((at, k) => ({
			k,
			fixed: at === 'top',
			x: ropeX[k] + R,
			y: at === 'top' ? 0 : low,
			turn: ((at === 'top' ? -1 : 1) * ropeThrough(k, now.lift)) / R
		}))
	);
	const moving = $derived(pulleys.filter((p) => !p.fixed));

	// where each rope holding the load ends: at a pulley, at the beam (tied there), or at the
	// moving pulleys (tied there; with no moving pulley, straight onto the load's hook)
	const ropeEnds = $derived(
		ropeX.slice(0, now.ropes).map((x, k) => ({
			x,
			top: k === 0 && now.anchor === 'top' ? BEAM : 0,
			bottom: k === 0 && now.anchor === 'bottom' && moving.length ? barY : low
		}))
	);
	// the bar the moving pulleys hang from, and the load hangs below; with no moving pulley,
	// the load hangs straight from rope 0
	const barY = $derived(low - R - 0.06);
	const loadX = $derived(moving.length ? (ropeX[0] + ropeX[now.ropes - 1]) / 2 : ropeX[0]);
	const loadTop = $derived(moving.length ? barY - 0.12 : low);
	const span = $derived([ropeX[0] - 0.12, ropeX[now.ropes] + 0.12]);

	/** An arrow's length for a force: 300 N is the longest in this lesson. */
	const arrowLength = (newtons: number) => 0.2 + (0.45 * newtons) / 300;
	const handleY = $derived(HANDLE - now.effortMoved);

	// ---- camera: fit the pulleys, ropes and arrows on any screen (Studio.svelte) ----
	const TARGET: V3 = [0, -0.8, 0];
	const DIR: V3 = [0.22, 0.14, 1]; // from a little to the right and above
	// room above the beam for the readout, which sits over the top of the stage
	const HALF = { w: 0.95, h: 1.7 };
</script>

<Studio target={TARGET} dir={DIR} half={HALF} />

{#snippet rod(x: number, top: number, bottom: number, radius: number)}
	<T.Mesh position={[x, (top + bottom) / 2, 0]}>
		<T.CylinderGeometry args={[radius, radius, Math.max(0.001, top - bottom), 8]} />
		<!-- a rope is fibre; anything thicker is a steel rod -->
		<Finish kind={radius === ROPE ? 'rope' : 'steel'} />
	</T.Mesh>
{/snippet}

<!-- the beam the fixed pulleys hang from -->
<T.Mesh position={[(span[0] + span[1]) / 2, BEAM + 0.04, 0]}>
	<T is={RoundedBoxGeometry} args={rounded(span[1] - span[0], 0.08, 0.2)} />
	<Finish kind="aluminium" />
</T.Mesh>

<!-- the pulleys: a grooved wheel with spokes, so its turning shows -->
{#each pulleys as p (p.k)}
	{#if p.fixed}{@render rod(p.x, BEAM, 0, 0.018)}{/if}
	<T.Group position={[p.x, p.y, 0]} rotation.z={p.turn}>
		<T.Mesh rotation.x={Math.PI / 2}>
			<T.CylinderGeometry args={[R * 0.82, R * 0.82, 0.07, 40]} />
			<Finish kind="anodised" color={p.fixed ? FIXED : MOVING} />
		</T.Mesh>
		<T.Mesh>
			<T.TorusGeometry args={[R * 0.9, 0.022, 10, 48]} />
			<Finish kind="anodised" color={p.fixed ? FIXED : MOVING} />
		</T.Mesh>
		<T.Mesh position.z={0.04}>
			<T is={RoundedBoxGeometry} args={rounded(R * 1.5, 0.025, 0.005)} />
			<Finish kind="steel" />
		</T.Mesh>
	</T.Group>
{/each}

<!-- the bar that carries the moving pulleys and the load -->
{#if moving.length}
	{#each moving as p (p.k)}{@render rod(p.x, p.y, barY, 0.018)}{/each}
	<T.Mesh position={[(ropeX[0] + ropeX[now.ropes - 1]) / 2, barY, 0]}>
		<T
			is={RoundedBoxGeometry}
			args={rounded(Math.max(0.24, ropeX[now.ropes - 1] - ropeX[0] + 0.16), 0.06, 0.16)}
		/>
		<Finish kind="aluminium" />
	</T.Mesh>
	{@render rod(loadX, barY, loadTop, 0.018)}
{/if}

<!-- the ropes holding the load -->
{#each ropeEnds as r (r.x)}
	{@render rod(r.x, r.top, r.bottom, ROPE)}
{/each}

<!-- the load, and its weight -->
<T.Mesh position={[loadX, loadTop - BLOCK / 2, 0]}>
	<T is={RoundedBoxGeometry} args={rounded(BLOCK, BLOCK, BLOCK)} />
	<Finish kind="anodised" color={LOAD} />
</T.Mesh>
<ForceArrow
	from={[loadX, loadTop - BLOCK - 0.03, 0]}
	angle={-Math.PI / 2}
	length={arrowLength(now.load)}
	color={PARTS.blue.text}
	label="{Math.round(now.load)} N"
/>

<!-- your rope, down off the last fixed pulley to a handle, and your pull -->
{@render rod(ropeX[now.ropes], 0, handleY, ROPE)}
<T.Mesh position={[ropeX[now.ropes], handleY - 0.04, 0]}>
	<T.SphereGeometry args={[0.045, 20, 12]} />
	<Finish kind="anodised" color={EFFORT} />
</T.Mesh>
<ForceArrow
	from={[ropeX[now.ropes], handleY - 0.09, 0]}
	angle={-Math.PI / 2}
	length={arrowLength(now.effort)}
	color={PARTS.green.text}
	label="{Math.round(now.effort)} N"
/>
