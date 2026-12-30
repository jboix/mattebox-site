/**
 * The parts of the player, each on top of the ones before it, with the size of the whole bundle
 * at that point. The player's own chart measures them.
 */
import { sizeOf } from './configurations.ts';
import type { SizeChart } from './size-chart.ts';

/** One part of the player. */
export interface PlayerPart {
  readonly name: string;
  /** What it adds. */
  readonly what: string;
  /** Its icon, as a path in a box of 32 by 32. */
  readonly icon: string;
  /** The bundle with this part and the ones before it, minified and gzipped. */
  readonly kilobytes: number;
}

/** The parts in the order of the chart, with the label of each row. */
const rows = [
  {
    label: 'Player alone',
    name: 'Player',
    what: 'The element, its controls and the core of the engine. It has no protocol yet.',
    icon: 'M9 5L26 16L9 27z',
  },
  {
    label: '+ HLS on demand',
    name: 'HLS',
    what: 'HLS on demand, with a quality that adapts to the network.',
    icon: 'M4 9h16v14H4zM6.5 11.5h11v9h-11zM21 14l7-4v12l-7-4z',
  },
  {
    label: '+ live',
    name: 'Live',
    what: 'Live HLS, with a window to go back in.',
    icon: 'M16 6.75A10.25 10.25 0 1 1 7.12 11.88L9.29 13.12A7.75 7.75 0 1 0 16 9.25zM16 3.5L16 12.5L10 8z',
  },
  {
    label: '+ subtitles',
    name: 'Subtitles',
    what: 'WebVTT subtitles, as one file or in segments.',
    icon: 'M4 6h20l4 4v16H4zM6.5 8.5H22.96L25.5 11.04V23.5H6.5zM9 14h8v2.5h-8zM19 14h4v2.5h-4zM9 18.5h4v2.5h-4zM15 18.5h8v2.5h-8z',
  },
  {
    label: '+ live captions',
    name: 'Live captions',
    what: 'Captions from the speech in the video, for a stream that has none.',
    icon: 'M14.24 20.24A6 6 0 1 1 14.24 11.76L12.47 13.53A3.5 3.5 0 1 0 12.47 18.47zM26.24 20.24A6 6 0 1 1 26.24 11.76L24.47 13.53A3.5 3.5 0 1 0 24.47 18.47z',
  },
  {
    label: '+ Chromecast',
    name: 'Chromecast',
    what: 'Sends the stream to a TV.',
    icon: 'M4 6H28V26H17.5V23.5H25.5V8.5H6.5V12H4zM4 22.5A3.5 3.5 0 0 1 7.5 26H4zM4 16A10 10 0 0 1 14 26H11.5A7.5 7.5 0 0 0 4 18.5z',
  },
  {
    label: '+ Widevine, FairPlay',
    name: 'DRM',
    what: 'Protected streams, with Widevine and FairPlay.',
    icon: 'M7 14h18v13H7zM14.75 18.5v4.5h2.5v-4.5zM9.75 14V11A6.25 6.25 0 0 1 22.25 11V14H19.75V11A3.75 3.75 0 0 0 12.25 11V14z',
  },
] as const;

/**
 * Reads the parts from the player's chart.
 *
 * @param chart - The chart of the player by configuration.
 * @returns The parts, the player alone first.
 */
export function playerParts(chart: SizeChart): PlayerPart[] {
  return rows.map(({ label, ...part }) => ({ ...part, kilobytes: sizeOf(chart, label) }));
}

/**
 * The player with DASH on demand and nothing else.
 *
 * @param chart - The chart of the player by configuration.
 * @returns The size in kilobytes.
 */
export const dashPlayerSize = (chart: SizeChart): number =>
  sizeOf(chart, 'Player + DASH on demand');
