/** The steps of each slide of the home page, and the pace they play at. */
import type { Beat, Step } from '../lib/steps.ts';
import { codeSteps } from './home.ts';

/** The scroll distance between two parts of the stack. */
export const partStep = 0.46;

/** Where the first part of the stack comes. */
export const stackStart = 3.55;

/** The parts of the stack. */
export const partCount = 7;

/**
 * A beat of a step.
 *
 * @param to - Where the slide's time line goes.
 * @param move - The seconds it takes.
 * @param rest - The seconds it stays there.
 * @returns The beat.
 */
const beat = (to: number, move: number, rest: number): Beat => ({ to, move, rest });

/** Each part falls on the stack, then stays a moment. All of them and the end take five seconds. */
const partBeats = Array.from({ length: partCount }, (_, index) =>
  beat(stackStart + 0.05 + (index + 0.96) * partStep, 0.28, 0.3),
);

/** The steps of each slide, by the slide's name. */
export const sceneSteps = {
  box: [
    { name: 'Mattebox', from: 0, beats: [] },
    { name: 'HLS or DASH', from: 1.45, beats: [beat(2, 0.4, 2.2), beat(2.4, 0.3, 1.2)] },
    {
      name: 'Add what you need',
      from: stackStart,
      beats: [...partBeats, beat(stackStart + (partCount - 1) * partStep + 1.6, 0.94, 0)],
    },
  ],
  engine: [
    {
      name: 'The engine',
      from: 0,
      beats: [
        beat(0.4, 0.5, 1.5),
        beat(1.32, 1.4, 1),
        beat(2.56, 1.6, 0.9),
        beat(3.42, 1.1, 1.1),
        beat(4.2, 0.9, 0),
      ],
    },
  ],
  screens: [
    {
      name: 'Browsers, phones and TVs',
      from: 0,
      beats: [beat(0, 0, 1.6), beat(1.3, 1, 1.7), beat(2.3, 1, 0)],
    },
  ],
  // The time line of the code example counts its stages.
  controls: [
    {
      name: 'The controls',
      from: 0,
      beats: codeSteps.map((_, stage) =>
        beat(stage, 0, stage === 0 ? 1 : stage === codeSteps.length - 1 ? 0 : 1.6),
      ),
    },
  ],
  connect: [
    { name: 'Your content', from: 0, beats: [beat(0, 0, 0.3), beat(1.42, 2.2, 0)] },
    { name: 'Your analytics', from: 2.02, beats: [beat(3.35, 3, 0)] },
  ],
  play: [
    { name: 'Playlist', from: 0.6, beats: [] },
    {
      name: 'Reels',
      from: 2.04,
      beats: [
        beat(2.38, 1, 0.5),
        beat(2.78, 0.55, 0.2),
        beat(3.16, 1, 0.5),
        beat(3.56, 0.55, 0.2),
        beat(3.86, 1, 0),
      ],
    },
  ],
  tv: [
    { name: 'Chromecast', from: 0, beats: [beat(0, 0, 0.4), beat(0.5, 1.4, 0), beat(1.3, 1.1, 0)] },
    { name: 'Your TV page', from: 2, beats: [beat(2.4, 0.8, 0)] },
    { name: 'Test without a TV', from: 3.75, beats: [beat(4, 0.4, 0)] },
  ],
  look: [
    {
      name: '360° video',
      from: 0,
      beats: [beat(1.2, 1.1, 0), beat(1.8, 2.4, 0), beat(2.9, 1.3, 0)],
    },
  ],
} as const satisfies Readonly<Record<string, readonly Step[]>>;

/** Every step, in the order of the page. */
export const guideSteps = Object.entries(sceneSteps).flatMap(([scene, steps]) =>
  steps.map(({ name }, index) => ({ scene, index, name })),
);
