<!--
	A force, drawn as in an engineering drawing (ADR 0019): a thin shaft and a
	sharp head, flat and unlit, labelled with its value. Its tail is at `from`
	and it points along `angle` (radians from +x, in the xy plane): -π/2 points
	down. Wrap it in a group to point it anywhere else.
-->
<script lang="ts">
	import { T } from '@threlte/core';
	import { HTML } from '@threlte/extras';

	let {
		from = [0, 0, 0],
		angle = 0,
		length,
		color,
		label = ''
	}: {
		from?: [number, number, number];
		angle?: number;
		length: number;
		color: string;
		label?: string;
	} = $props();

	// a short arrow gets a smaller head, so it still reads as a shaft and a point
	const head = $derived(Math.min(0.12, 0.4 * length));
	const shaft = $derived(Math.max(0.02, length - head));
	// the label sits beside the arrow's middle: to its right, or above it if it lies flat
	const labelAt = $derived.by((): [number, number, number] => {
		let n = [-Math.sin(angle), Math.cos(angle)];
		if (n[0] < -0.1 || (Math.abs(n[0]) <= 0.1 && n[1] < 0)) n = [-n[0], -n[1]];
		const k = Math.abs(n[0]) > 0.5 ? 0.17 : 0.07; // beside: clear the text's half-width
		return [
			from[0] + (Math.cos(angle) * length) / 2 + n[0] * k,
			from[1] + (Math.sin(angle) * length) / 2 + n[1] * k,
			from[2]
		];
	});
</script>

<T.Group position={from} rotation.z={angle}>
	<T.Mesh position.x={shaft / 2} rotation.z={-Math.PI / 2}>
		<T.CylinderGeometry args={[0.011, 0.011, shaft, 12]} />
		<T.MeshBasicMaterial {color} />
	</T.Mesh>
	<T.Mesh position.x={shaft + head / 2} rotation.z={-Math.PI / 2}>
		<T.ConeGeometry args={[head / 3, head, 24]} />
		<T.MeshBasicMaterial {color} />
	</T.Mesh>
</T.Group>
{#if label}
	<HTML position={labelAt} center pointerEvents="none">
		<span class="label" style:color aria-hidden="true">{label}</span>
	</HTML>
{/if}

<style>
	.label {
		display: block;
		font-family: var(--font);
		font-size: 13px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		user-select: none;
	}
</style>
