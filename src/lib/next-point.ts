/** The points of a long page that a button goes to, one after the other. */

/**
 * The first point under a place of the page.
 *
 * @param points - The points, as scroll positions from the top to the bottom.
 * @param at - The scroll position now.
 * @param near - A point closer than this counts as reached.
 * @returns The next point, or `undefined` after the last one.
 */
export function nextPoint(points: readonly number[], at: number, near: number): number | undefined {
  return points.find((point) => point > at + near);
}
