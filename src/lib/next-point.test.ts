import { expect, test } from 'bun:test';
import { nextPoint } from './next-point.ts';

const points = [0, 800, 1600];

test('goes to the first point under the page', () => {
  expect(nextPoint(points, 0, 50)).toBe(800);
  expect(nextPoint(points, 900, 50)).toBe(1600);
});

test('skips a point the page is already at', () => {
  expect(nextPoint(points, 770, 50)).toBe(1600);
});

test('has no point after the last one', () => {
  expect(nextPoint(points, 1600, 50)).toBeUndefined();
});
