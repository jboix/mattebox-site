/**
 * The pace of the slides. The scroll goes from one step to the next one, and a step that has
 * arrived plays by itself. A scroll makes a step that still plays go faster.
 */
import { lengthOf, nextMove, positionAt, type Step } from '../../lib/steps.ts';
import { clamp, mix } from './math.ts';

/** How near a step has to be to play, in screens. */
const arrived = 0.03;

/** How many times faster a step plays after a scroll. */
const rushSpeed = 5;

/** The pace of one slide. */
export interface Pace {
  /** How much of the step on the screen has played, from 0 to 1. */
  readonly played: number;
  /**
   * Takes the slide's time line to where the scroll and the time put it.
   *
   * @param place - The scroll position, in steps.
   * @param here - The slide is the one on the screen, so its step plays.
   * @param seconds - The time since the last frame.
   * @returns The position on the time line, if the step goes on by itself, and if it is there.
   */
  readonly go: (
    place: number,
    here: boolean,
    seconds: number,
  ) => { u: number; playing: boolean; there: boolean };
  /**
   * Plays fast to the end of the next move, then to the end of the step, or only asks if it can.
   * Tells if there was something left to play.
   */
  readonly rush: (ask?: boolean) => boolean;
  /** Tells if the step on the screen has nothing left to play. */
  readonly over: () => boolean;
  /** The step on the screen stays as it is, until the reader goes to another one. */
  readonly hold: () => void;
  /** The step on the screen goes to the end of one of its moves, and stays there. */
  readonly stay: (beat: number) => void;
  /** Every step plays from its start the next time. */
  readonly reset: () => void;
}

/**
 * Makes the pace of a slide.
 *
 * @param steps - The slide's steps.
 * @returns The pace.
 */
export function createPace(steps: readonly Step[]): Pace {
  const lengths = steps.map(lengthOf);
  /** The step on the screen, how long it has played, and until when it plays fast. */
  let index = 0;
  let time = 0;
  let fast = 0;
  let rushes = 0;
  let held = false;
  const reset = () => {
    time = 0;
    fast = 0;
    rushes = 0;
    held = false;
  };
  const at = (which: number) => {
    const step = steps[which];
    return step === undefined ? 0 : positionAt(step, which === index ? time : 0);
  };
  return {
    get played() {
      const length = lengths[index] ?? 0;
      return length > 0 ? clamp(time / length, 0, 1) : 1;
    },
    go(place, here, seconds) {
      const nearest = clamp(Math.round(place), 0, steps.length - 1);
      const near = Math.abs(place - nearest) < arrived;
      // The step that is left keeps its state until the next one is there.
      if (near && nearest !== index) {
        index = nearest;
        reset();
      }
      const length = lengths[index] ?? 0;
      const playing = near && here && !held && time < length;
      if (playing) {
        const left = Math.max(0, fast - time);
        time = left > 0 ? time + Math.min(left, seconds * rushSpeed) : time + seconds;
        time = Math.min(time, length);
      }
      const before = clamp(Math.floor(place), 0, steps.length - 1);
      const after = Math.min(before + 1, steps.length - 1);
      return {
        u: near ? at(index) : mix(at(before), at(after), clamp(place - before, 0, 1)),
        playing,
        there: near && here,
      };
    },
    rush(ask = false) {
      const step = steps[index];
      if (held || step === undefined) return false;
      const next = nextMove(step, Math.max(time, fast));
      if (next === undefined) return false;
      if (ask) return true;
      // The first scroll goes to the next move, and the second one through all that is left.
      fast = rushes > 0 ? (lengths[index] ?? next) : next;
      rushes += 1;
      return true;
    },
    over: () => held || time >= (lengths[index] ?? 0),
    hold() {
      held = true;
    },
    stay(beat) {
      const beats = steps[index]?.beats ?? [];
      time = beats.slice(0, beat).reduce((sum, { move, rest }) => sum + move + rest, 0);
      time += beats[beat]?.move ?? 0;
      fast = 0;
      held = true;
    },
    reset,
  };
}
