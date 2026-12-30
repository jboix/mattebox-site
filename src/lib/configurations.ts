/**
 * The player's size by preset: the player alone, with each preset the player's charts measure,
 * and with every package. The home page and the size page show the same rows.
 */
import type { SizeChart } from './size-chart.ts';
import type { Sizes } from './sizes.ts';

/** The player in each configuration the pages name, minified and gzipped, in kilobytes. */
export interface PlayerSizes {
  /** The element, its controls and the engine's core, with no preset. */
  readonly alone: number;
  readonly hls: number;
  readonly hlsDrm: number;
  readonly full: number;
  /** The full preset and every package. */
  readonly everything: number;
}

/**
 * The size of the chart's row whose label or detail ends with a text.
 *
 * @param chart - The chart.
 * @param text - The end of the label or of the detail.
 * @returns The size in kilobytes.
 */
export function sizeOf(chart: SizeChart, text: string): number {
  const row = chart.rows.find((each) => each.label === text || each.detail.endsWith(text));
  if (row === undefined) throw new Error(`${chart.title} has no row "${text}".`);
  return row.kilobytes;
}

/**
 * Reads the player's sizes from the charts. The `hls-drm` preset is measured in the HLS chart,
 * by the same script and method as the others.
 *
 * @param sizes - The collected charts.
 * @returns The sizes.
 */
export function playerSizes(sizes: Pick<Sizes, 'stacks' | 'hls'>): PlayerSizes {
  return {
    alone: sizeOf(sizes.stacks, 'Player alone'),
    hls: sizeOf(sizes.stacks, 'Player + hls preset'),
    hlsDrm: sizeOf(sizes.hls, 'hls-drm preset'),
    full: sizeOf(sizes.stacks, 'Player + full preset'),
    everything: sizeOf(sizes.stacks, '+ every package'),
  };
}

/**
 * The sizes as a chart, with what each configuration plays.
 *
 * @param sizes - The player's sizes.
 * @param method - How they were measured, for the chart's caption.
 * @returns The chart, the smallest first.
 */
export function presetChart(sizes: PlayerSizes, method: string): SizeChart {
  return {
    title: 'Player size by preset',
    method,
    rows: [
      {
        label: 'Player alone',
        detail: 'the element, its controls, the core',
        kilobytes: sizes.alone,
      },
      {
        label: 'hls preset',
        detail: 'on demand, live, subtitles',
        kilobytes: sizes.hls,
      },
      {
        label: 'hls-drm preset',
        detail: 'the same, with DRM',
        kilobytes: sizes.hlsDrm,
      },
      {
        label: 'full preset',
        detail: 'HLS, DASH, low latency, DRM, MPEG-TS',
        kilobytes: sizes.full,
      },
      {
        label: 'full preset, every package',
        detail: 'ads, casting, playlist, 360°, captions…',
        kilobytes: sizes.everything,
      },
    ],
  };
}
