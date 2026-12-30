/**
 * The guides: pages the site writes itself, each one task from start to end. The text of a guide
 * is `src/guides/<slug>.md`. A visitor reads it as a page, and a coding assistant as that file.
 */

import type { IconName } from './icons.ts';

/** One guide. */
export interface GuideEntry {
  /** The name of its Markdown file, and its address under `guides/`. */
  readonly slug: string;
  /** What a link to it says. */
  readonly name: string;
  /** The icon beside it in the list of guides. */
  readonly icon: IconName;
  /** The title of a search result, without the site's name. At most 60 characters. */
  readonly title: string;
  /** The description of a search result and of the list of guides. At most 160 characters. */
  readonly description: string;
}

/** Guides on one subject. */
interface GuideGroup {
  readonly name: string;
  readonly guides: readonly GuideEntry[];
}

export const guideGroups: readonly GuideGroup[] = [
  {
    name: 'Migrate',
    guides: [
      {
        slug: 'from-hls-js',
        icon: 'protocols',
        name: 'Migrate from hls.js',
        title: 'Migrate from hls.js: step by step',
        description:
          'Replace hls.js with Mattebox: choose a preset, change the setup, and find the matching option, call and event for each one you use. DRM included.',
      },
      {
        slug: 'from-dash-js',
        icon: 'quality',
        name: 'Migrate from dash.js',
        title: 'Migrate from dash.js: step by step',
        description:
          'Replace dash.js with Mattebox: choose a preset, change the setup, and find the matching setting, call and event for each one you use. DRM included.',
      },
      {
        slug: 'from-shaka-player',
        icon: 'drm',
        name: 'Migrate from Shaka Player',
        title: 'Migrate from Shaka Player: step by step',
        description:
          'Replace Shaka Player with Mattebox for HLS and DASH: the setup, the configuration, the calls, the events, DRM and the player interface.',
      },
      {
        slug: 'from-video-js',
        icon: 'controls',
        name: 'Migrate from Video.js 8',
        title: 'Migrate from Video.js 8: step by step',
        description:
          'Replace Video.js 8 with the Mattebox player: the packages, the markup, the options, the calls, DRM, the plugins and the styles.',
      },
    ],
  },
  {
    name: 'Build',
    guides: [
      {
        slug: 'video-js-10',
        icon: 'videojs',
        name: 'Use Mattebox in Video.js 10',
        title: 'Use Mattebox in Video.js 10: HLS, DASH and DRM',
        description:
          'Play HLS, DASH, low-latency streams and DRM in Video.js 10 with the Mattebox engine, in HTML and in React. With the code to copy.',
      },
      {
        slug: 'chromecast-receiver',
        icon: 'tv',
        name: 'Build a Chromecast receiver',
        title: 'Build a Chromecast sender and receiver for HLS and DASH',
        description:
          'Build the page with the cast button and the receiver page the Chromecast opens, for HLS and DASH with DRM. Then test it and register it.',
      },
      {
        slug: 'chromecast-playground',
        icon: 'diagnostics',
        name: 'Test a Chromecast receiver',
        title: 'Test a Chromecast receiver without a device',
        description:
          "Run any Cast receiver page in a desktop browser under Google's real framework, send it a LOAD, and read every message. No Chromecast needed.",
      },
    ],
  },
];

/** Every guide, in the order of the groups. */
export const guides: readonly GuideEntry[] = guideGroups.flatMap((group) => group.guides);
