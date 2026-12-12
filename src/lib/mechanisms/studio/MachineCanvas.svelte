<!--
	The canvas every lesson scene is drawn in (ADR 0019): sharp on high-density
	screens, and with neutral tone mapping, so the part colours (ADR 0015) stay
	true instead of drifting towards brown. No outline pass: the machined
	shading separates the parts.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Canvas } from '@threlte/core';
	import { NeutralToneMapping } from 'three';

	let { children }: { children: Snippet } = $props();
</script>

<Canvas dpr={[1, 2]} toneMapping={NeutralToneMapping}>
	{@render children()}
</Canvas>
