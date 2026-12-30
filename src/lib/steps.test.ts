import { expect, test } from 'bun:test';
import { sceneSteps } from '../data/home-steps.ts';
import { endOf, lengthOf, nextMove, positionAt, type Step } from './steps.ts';

const step: Step = {
  name: 'Example',
  from: 1,
  beats: [
    { to: 2, move: 2, rest: 1 },
    { to: 4, move: 1, rest: 0 },
  ],
};

test('a step moves, rests and stays at its end', () => {
  expect(lengthOf(step)).toBe(4);
  expect(positionAt(step, 0)).toBe(1);
  expect(positionAt(step, 1)).toBe(1.5);
  expect(positionAt(step, 2.5)).toBe(2);
  expect(positionAt(step, 3.5)).toBe(3);
  expect(positionAt(step, 9)).toBe(endOf(step));
});

test('a reader who goes on gets to the end of the next move', () => {
  expect(nextMove(step, 0.5)).toBe(2);
  expect(nextMove(step, 2.5)).toBe(4);
  expect(nextMove(step, 4)).toBeUndefined();
  expect(nextMove({ name: 'Short', from: 0, beats: [{ to: 1, move: 0.5, rest: 0 }] }, 0)).toBe(
    undefined,
  );
});

test('every step lets the reader go on when it has played', () => {
  for (const each of Object.values(sceneSteps).flat()) {
    expect(nextMove(each, lengthOf(each))).toBeUndefined();
  }
});

test('a stage that comes at once counts as a move', () => {
  const [example] = sceneSteps.controls;
  let time = 0;
  let stages = 0;
  for (let next = nextMove(example, time); next !== undefined; next = nextMove(example, time)) {
    time = next;
    stages += 1;
    expect(positionAt(example, time)).toBe(stages);
  }
  expect(stages).toBe(example.beats.length - 1);
});

test('a step without a beat stands still', () => {
  expect(positionAt({ name: 'Still', from: 0.5, beats: [] }, 3)).toBe(0.5);
});

test('the time line of a slide only goes forward', () => {
  for (const steps of Object.values(sceneSteps)) {
    let at = Number.NEGATIVE_INFINITY;
    for (const { from, beats } of steps) {
      for (const position of [from, ...beats.map(({ to }) => to)]) {
        expect(position).toBeGreaterThanOrEqual(at);
        at = position;
      }
    }
  }
});
