/** The steps of the home page: a scroll goes from one to the next, and time plays what is inside. */

/** A move inside a step, then a rest to read. */
export interface Beat {
  /** Where the slide's time line is at the end of the move. */
  readonly to: number;
  /** How long the move takes, in seconds. */
  readonly move: number;
  /** How long it stays there, in seconds. */
  readonly rest: number;
}

/** A step that plays no longer than this is over at once for a reader who goes on, in seconds. */
const shortMove = 0.8;

/** A step. */
export interface Step {
  /** Its name in the guide at the side. */
  readonly name: string;
  /** Where the slide's time line is when the step comes. */
  readonly from: number;
  /** What it plays by itself. A step without a beat stands still. */
  readonly beats: readonly Beat[];
}

/**
 * How long a step plays.
 *
 * @param step - The step.
 * @returns The time, in seconds.
 */
export const lengthOf = (step: Step): number =>
  step.beats.reduce((sum, { move, rest }) => sum + move + rest, 0);

/**
 * Where the slide's time line is at the end of a step.
 *
 * @param step - The step.
 * @returns The position.
 */
export const endOf = (step: Step): number => step.beats.at(-1)?.to ?? step.from;

/**
 * Where the slide's time line is after some time.
 *
 * @param step - The step.
 * @param seconds - The time since the step came.
 * @returns The position.
 */
export function positionAt(step: Step, seconds: number): number {
  let at = step.from;
  let left = seconds;
  for (const { to, move, rest } of step.beats) {
    if (left < move) return at + ((to - at) * left) / move;
    at = to;
    left -= move + rest;
    if (left < 0) return at;
  }
  return at;
}

/**
 * When the next move of a step ends. A reader who does not wait goes there.
 *
 * @param step - The step.
 * @param seconds - The time since the step came.
 * @returns The time, or nothing when all that matters has played.
 */
export function nextMove(step: Step, seconds: number): number | undefined {
  // A step with one short move has nothing to wait for.
  if (step.beats.length < 2 && lengthOf(step) <= shortMove) return undefined;
  let time = 0;
  for (const { move, rest } of step.beats) {
    // The sums of the times are not exact, so a thousandth of a second is no time.
    if (seconds < time + move - 0.001) return time + move;
    time += move + rest;
  }
  return undefined;
}
