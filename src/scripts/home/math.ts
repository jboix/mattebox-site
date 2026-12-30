/** The small maths every slide shares. A scroll position goes in, a value between two states comes out. */

/**
 * Keeps a value inside two limits.
 *
 * @param value - The value.
 * @param low - The lower limit.
 * @param high - The upper limit.
 * @returns The value, or the limit it passed.
 */
export const clamp = (value: number, low: number, high: number): number =>
  Math.min(high, Math.max(low, value));

/**
 * How far a position is between two others, from 0 to 1.
 *
 * @param position - The position.
 * @param from - Where 0 is.
 * @param to - Where 1 is.
 * @returns The progress.
 */
export const progress = (position: number, from: number, to: number): number =>
  clamp((position - from) / (to - from), 0, 1);

/**
 * Slows a progress down at both ends.
 *
 * @param t - The progress, from 0 to 1.
 * @returns The eased progress.
 */
export const ease = (t: number): number => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * Slows a progress down at its end only.
 *
 * @param t - The progress, from 0 to 1.
 * @returns The eased progress.
 */
export const easeOut = (t: number): number => 1 - (1 - t) ** 3;

/**
 * The value between two others.
 *
 * @param from - The value at 0.
 * @param to - The value at 1.
 * @param t - The progress.
 * @returns The value.
 */
export const mix = (from: number, to: number, t: number): number => from + (to - from) * t;
