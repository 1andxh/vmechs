/**
 * Glide a scene's drawn values to the next step's (ADR 0019), inside a Threlte
 * scene. Within a step the values pass straight through, so scrubbing stays
 * one-to-one with the lesson's one driving value; only a change of step (a
 * jump to new sizes) eases, for 0.35 s, or not at all under reduced motion.
 * The physics is untouched: this only changes what is drawn while it moves.
 */
import { untrack } from 'svelte';
import { useTask, useThrelte } from '@threlte/core';
import { Glide } from './glide.ts';

/** Glide a list of numbers; `step` says which step they belong to. */
export function useGlide(target: () => number[], step: () => number): { readonly shown: number[] } {
	const reduced =
		typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const glide = new Glide(reduced ? 0 : 0.35);
	// start from the first frame's values; after that, only the task below updates them
	let shown = $state(untrack(() => [...target()]));
	let last = untrack(step);
	const { invalidate } = useThrelte();
	$effect(() => {
		target();
		invalidate();
	});
	useTask(
		(dt) => {
			const s = step();
			const next = glide.next(target(), dt, s !== last);
			last = s;
			if (next.some((v, i) => v !== shown[i])) {
				shown = next;
				invalidate();
			}
			if (glide.active) invalidate();
		},
		{ autoInvalidate: false }
	);
	return {
		get shown() {
			return shown;
		}
	};
}

/**
 * Glide every number in a machine's state (from its `…At` function) except
 * `step` and the keys in `held`; anything else (a flag, a name) switches at once.
 */
export function useGlidedState<S extends { step: number }>(
	read: () => S,
	held: (keyof S)[] = []
): { readonly now: S } {
	const keys = untrack(() =>
		(Object.keys(read()) as (keyof S)[]).filter(
			(k) => k !== 'step' && !held.includes(k) && typeof read()[k] === 'number'
		)
	);
	const g = useGlide(
		() => {
			const s = read();
			return keys.map((k) => s[k] as number);
		},
		() => read().step
	);
	const now = $derived.by(() => {
		const out = { ...read() };
		keys.forEach((k, i) => ((out[k] as number) = g.shown[i]));
		return out;
	});
	return {
		get now() {
			return now;
		}
	};
}
