import { expect, test } from 'bun:test';
import { playerSizes, presetChart } from './configurations.ts';
import type { SizeChart } from './size-chart.ts';

const chart = (rows: SizeChart['rows']): SizeChart => ({ title: 'Sizes', method: 'gzip', rows });

const stacks = chart([
  { label: 'Player alone', detail: 'main · no stages', kilobytes: 75 },
  { label: 'Player + hls preset', detail: 'main · the preset attribute', kilobytes: 99 },
  { label: 'Player + full preset', detail: 'main · the preset attribute', kilobytes: 141 },
  { label: '+ every package', detail: 'main · + every package', kilobytes: 209 },
]);
const hls = chart([
  { label: 'mattebox player', detail: 'main · + mattebox v1, hls-drm preset', kilobytes: 100 },
]);

test('reads each configuration from the chart that measures it', () => {
  const sizes = playerSizes({ stacks, hls });
  expect(sizes).toEqual({ alone: 75, hls: 99, hlsDrm: 100, full: 141, everything: 209 });
  expect(presetChart(sizes, 'gzip').rows.map((row) => row.kilobytes)).toEqual([
    75, 99, 100, 141, 209,
  ]);
});

test('fails when a chart lost a configuration', () => {
  expect(() => playerSizes({ stacks: chart([]), hls })).toThrow('Player alone');
});
