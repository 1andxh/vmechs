import { describe, expect, it } from 'vitest';
import { easeInOut, Glide } from './glide.ts';

describe('Glide (smoothing a scene only across a jump)', () => {
	it('passes values straight through until a jump is signalled, even big changes (scrubbing)', () => {
		const g = new Glide(0.35);
		expect(g.next([0, 1], 1 / 60)).toEqual([0, 1]);
		expect(g.next([3, -2], 1 / 60)).toEqual([3, -2]);
		expect(g.active).toBe(false);
	});

	it('eases from what was drawn to the new target when a jump is signalled', () => {
		const g = new Glide(0.4);
		g.next([0, 0], 0.1);
		// the frame of the jump still draws the old values
		expect(g.next([0, 2], 0.1, true)).toEqual([0, 0]);
		expect(g.active).toBe(true);
		// halfway through the glide, halfway there (the curve is symmetric)
		expect(g.next([0, 2], 0.2)[1]).toBeCloseTo(1, 9);
		// then it arrives, and stops asking for frames
		expect(g.next([0, 2], 0.2)).toEqual([0, 2]);
		expect(g.active).toBe(false);
	});

	it('follows a target that keeps moving during the glide', () => {
		const g = new Glide(0.4);
		g.next([0], 0.1);
		g.next([1], 0.1, true);
		g.next([1.01], 0.2);
		expect(g.next([1.02], 0.2)).toEqual([1.02]);
	});

	it('never glides with a duration of 0 (reduced motion)', () => {
		const g = new Glide(0);
		g.next([0], 0.1);
		expect(g.next([5], 0.1, true)).toEqual([5]);
		expect(g.active).toBe(false);
	});

	it('draws the target on the very first frame, even if it is called a jump', () => {
		expect(new Glide(0.4).next([7], 0.1, true)).toEqual([7]);
	});

	it('eases in and out, from 0 to 1', () => {
		expect(easeInOut(0)).toBe(0);
		expect(easeInOut(0.5)).toBe(0.5);
		expect(easeInOut(1)).toBe(1);
		expect(easeInOut(0.1)).toBeLessThan(0.1);
		expect(easeInOut(0.9)).toBeGreaterThan(0.9);
	});
});
