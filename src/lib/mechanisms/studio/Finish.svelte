<!--
	A part's surface (ADR 0019), placed inside a mesh:
	- aluminium: structure that isn't the point of the lesson, brushed and light;
	- steel: pins, rods and threads, darker and brighter-edged;
	- anodised: a part in its lesson colour (ADR 0015), only slightly metallic so
	  the colour still reads, under a clear coat;
	- rope: matte fibre.
	`glow` lights it from inside in `glowColor` (a hovered or picked part);
	`double` draws its inside too (a cutaway).
-->
<script lang="ts">
	import { T } from '@threlte/core';
	import { DoubleSide, FrontSide } from 'three';

	let {
		kind,
		color = '#e3e6ea',
		glow = 0,
		glowColor = '#000000',
		double = false
	}: {
		kind: 'aluminium' | 'steel' | 'anodised' | 'rope';
		color?: string;
		glow?: number;
		glowColor?: string;
		double?: boolean;
	} = $props();

	const LOOK = {
		aluminium: { metalness: 0.7, roughness: 0.28, envMapIntensity: 1.8, clearcoat: 0 },
		steel: { metalness: 0.9, roughness: 0.22, envMapIntensity: 1.6, clearcoat: 0 },
		anodised: { metalness: 0.08, roughness: 0.4, envMapIntensity: 1, clearcoat: 0.5 },
		rope: { metalness: 0, roughness: 0.95, envMapIntensity: 1, clearcoat: 0 }
	};
	const FIXED = { aluminium: '#e3e6ea', steel: '#b8bdc3', rope: '#6b655b' } as const;
	const look = $derived(LOOK[kind]);
</script>

<T.MeshPhysicalMaterial
	color={kind === 'anodised' ? color : FIXED[kind]}
	metalness={look.metalness}
	roughness={look.roughness}
	envMapIntensity={look.envMapIntensity}
	clearcoat={look.clearcoat}
	clearcoatRoughness={0.25}
	emissive={glowColor}
	emissiveIntensity={glow}
	side={double ? DoubleSide : FrontSide}
/>
