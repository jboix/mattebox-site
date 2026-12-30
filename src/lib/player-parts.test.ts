import { expect, test } from 'bun:test';
import { dashPlayerSize, playerParts } from './player-parts.ts';

const labels = [
  'Player alone',
  '+ HLS on demand',
  '+ live',
  '+ subtitles',
  '+ live captions',
  '+ Chromecast',
  '+ Widevine, FairPlay',
  'Player + DASH on demand',
];
const chart = {
  title: 'Player size by configuration',
  method: '',
  rows: labels.map((label, index) => ({ label, detail: '', kilobytes: 70 + index })),
};

test('reads each part from its row, the player alone first', () => {
  const parts = playerParts(chart);
  expect(parts.map((part) => part.kilobytes)).toEqual([70, 71, 72, 73, 74, 75, 76]);
  expect(parts[0]?.name).toBe('Player');
  expect(parts.at(-1)?.name).toBe('DRM');
});

test('reads the player with DASH from its own row', () => {
  expect(dashPlayerSize(chart)).toBe(77);
});

test('fails when the chart loses a row', () => {
  expect(() => playerParts({ ...chart, rows: chart.rows.slice(1) })).toThrow('Player alone');
});
