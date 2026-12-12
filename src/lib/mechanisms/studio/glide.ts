/**
 * Smooths a scene's drawn values across a jump, and only across a jump.
 *
 * A lesson's one driving value moves continuously, but what it draws can jump:
 * when the lever moves on to its next step, the fulcrum, the load and the arms
 * all change at once. A Glide passes values straight through (so the picture
 * always agrees with the numbers beside it, and scrubbing stays 1:1), and when
 * the scene says a jump happened, such as a new step, it eases every value from
 * what was drawn to the new target over `duration` seconds. The target can
 * keep moving during the glide; the glide follows it.
 *
 * It holds only what was last drawn, never the lesson's state: the driving
 * value stays the single source of truth.
 */
export class Glide {
	#from: number[] = [];
	#shown: number[] = [];
	#t = 1;

	constructor(
		/** How long a glide takes, in seconds. 0 turns gliding off (reduced motion). */
		public duration = 0.35
	) {}

	/** True while a glide is under way: the scene needs another frame. */
	get active(): boolean {
		return this.#t < 1;
	}

	/**
	 * What to draw this frame, for these targets, `dt` seconds after the last
	 * frame. Pass `jumped` on the frame the targets jump.
	 */
	next(target: number[], dt: number, jumped = false): number[] {
		if (jumped && this.duration > 0 && this.#shown.length === target.length) {
			this.#from = this.#shown.slice();
			this.#t = 0;
		} else if (this.#t < 1) {
			this.#t = Math.min(1, this.#t + dt / this.duration);
		}
		if (this.#t >= 1) {
			this.#shown = target.slice();
			return this.#shown;
		}
		const e = easeInOut(this.#t);
		this.#shown = target.map((v, i) => this.#from[i] + (v - this.#from[i]) * e);
		return this.#shown;
	}
}

/** Starts and ends gently, like a part with mass: smoothstep of degree 3. */
export function easeInOut(t: number): number {
	return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}
