/**
 * Machined shapes (ADR 0019): every edge slightly rounded, so it catches the
 * light like a real part instead of meeting at a hard CG corner.
 */
import type { ExtrudeGeometryOptions } from 'three';

/** Arguments for three's RoundedBoxGeometry: a box with its edges rounded in proportion. */
export function rounded(w: number, h: number, d: number): [number, number, number, number, number] {
	const r = Math.min(0.02, 0.2 * Math.min(w, h, d));
	return [w, h, d, 3, r];
}

/** Extrusion options with a small bevel on every edge, `depth` deep overall. */
export function bevelled(depth: number, size = 0.012): ExtrudeGeometryOptions {
	return {
		// the bevel adds its thickness to both faces, so take it off the depth
		depth: Math.max(0.001, depth - 2 * size),
		bevelEnabled: true,
		bevelThickness: size,
		bevelSize: size,
		bevelSegments: 3
	};
}
