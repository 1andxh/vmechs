<!--
	A dimension line, as in an engineering drawing (ADR 0019): the length of a
	feature from `a` to `b` (in the xy plane), drawn `offset` away from it along
	the unit vector `toward`, with extension lines back to the feature, slash
	ticks at the ends and its value as text. Flat and unlit, at depth `z`. With
	offset 0 it is a radius: a line on the feature itself, no extension lines.
-->
<script lang="ts">
	import { T } from '@threlte/core';
	import { HTML } from '@threlte/extras';

	let {
		a,
		b,
		toward,
		offset,
		z = 0,
		color,
		text,
		along = 0
	}: {
		a: [number, number];
		b: [number, number];
		toward: [number, number];
		offset: number;
		z?: number;
		color: string;
		text: string;
		/** Slide the value along the line, past an end when the feature is small, as drawings do. */
		along?: number;
	} = $props();

	const LINE = 0.006;
	const GAP = 0.03; // between the feature and the start of an extension line
	const PAST = 0.04; // how far extension lines run past the dimension line
	const INK = '#141414';

	const dx = $derived(b[0] - a[0]);
	const dy = $derived(b[1] - a[1]);
	const length = $derived(Math.hypot(dx, dy));
	const theta = $derived(Math.atan2(dy, dx));
	const shift = (p: [number, number], k: number): [number, number] => [
		p[0] + toward[0] * k,
		p[1] + toward[1] * k
	];
	const mid = $derived(shift([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], offset));
	const ext = $derived(offset + PAST - GAP);
	const labelAt = $derived([
		mid[0] + toward[0] * 0.075 + (dx / (length || 1)) * along,
		mid[1] + toward[1] * 0.075 + (dy / (length || 1)) * along
	]);
</script>

{#if length > 0.01}
	{#if offset > GAP}
		{#each [a, b] as p, i (i)}
			{@const c = shift(p, GAP + ext / 2)}
			<T.Mesh position={[c[0], c[1], z]} rotation.z={Math.atan2(toward[1], toward[0])}>
				<T.BoxGeometry args={[ext, LINE, 0.001]} />
				<T.MeshBasicMaterial color={INK} transparent opacity={0.4} />
			</T.Mesh>
		{/each}
	{/if}
	{#each [a, b] as p, i (i)}
		{@const c = shift(p, offset)}
		<!-- a slash tick where the dimension line meets the extension line -->
		<T.Mesh position={[c[0], c[1], z]} rotation.z={theta + Math.PI / 4}>
			<T.BoxGeometry args={[0.05, LINE * 1.6, 0.001]} />
			<T.MeshBasicMaterial {color} />
		</T.Mesh>
	{/each}
	<T.Mesh position={[mid[0], mid[1], z]} rotation.z={theta}>
		<T.BoxGeometry args={[length, LINE, 0.001]} />
		<T.MeshBasicMaterial {color} />
	</T.Mesh>
	<HTML position={[labelAt[0], labelAt[1], z]} center pointerEvents="none">
		<span class="dim" style:color aria-hidden="true">{text}</span>
	</HTML>
{/if}

<style>
	.dim {
		display: block;
		padding: 1px 4px;
		background: color-mix(in srgb, var(--bg) 85%, transparent);
		font-family: var(--font);
		font-size: 12.5px;
		font-weight: 650;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		user-select: none;
	}
</style>
