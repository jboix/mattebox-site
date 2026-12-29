/** The guides: pages of the site itself that answer one question, beside the products' docs. */

/** One guide. */
interface Guide {
  /** What a link to it says. */
  readonly name: string;
  /** Its path in the site. */
  readonly path: string;
  /** One sentence on what it answers. */
  readonly what: string;
}

export const guides: readonly Guide[] = [
  {
    name: 'From hls.js',
    path: 'guides/hls-js-alternative/',
    what: 'Mattebox as an alternative to hls.js: the sizes, the differences, and the same calls in both.',
  },
  {
    name: 'From Shaka Player',
    path: 'guides/shaka-player-alternative/',
    what: 'Mattebox as an alternative to Shaka Player: the sizes, the differences, and the same calls in both.',
  },
  {
    name: 'DASH in Video.js 10',
    path: 'guides/video-js-dash/',
    what: 'Play DASH, low-latency HLS and DRM in Video.js 10 with one media element.',
  },
  {
    name: 'Chromecast receiver',
    path: 'guides/chromecast-receiver/',
    what: 'Build a Chromecast sender and a custom receiver for HLS and DASH, and test them without a device.',
  },
];
