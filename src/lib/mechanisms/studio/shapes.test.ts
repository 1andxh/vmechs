import { describe, expect, it } from 'vitest';
import { bevelled, rounded } from './shapes.ts';

describe('machined shapes', () => {
	it('rounds a box in proportion, never more than its thinnest side allows', () => {
		expect(rounded(1, 1, 1)).toEqual([1, 1, 1, 3, 0.02]);
		const [, , , , r] = rounded(0.5, 0.01, 0.5);
		expect(r).toBeCloseTo(0.002, 9);
		expect(2 * r).toBeLessThan(0.01);
	});

	it('keeps a bevelled extrusion at its overall depth', () => {
		const o = bevelled(0.5, 0.012);
		expect((o.depth as number) + 2 * (o.bevelThickness as number)).toBeCloseTo(0.5, 9);
		expect(o.bevelEnabled).toBe(true);
	});
});
