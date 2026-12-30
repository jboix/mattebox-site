/** What a reader can open in a browser and use, with the book that documents each. */

import { hosted, repositories } from '../lib/site.ts';
import type { DemoName } from './icons.ts';

/** One hosted page. */
export interface Tryable {
  readonly name: string;
  /** The example drawn over its name. */
  readonly picture: DemoName;
  readonly what: string;
  readonly href: string;
  /** The repository the page is built from. */
  readonly source: string;
  /** The id of the book that documents it, when there is one. */
  readonly book?: string;
}

export const tryables: readonly Tryable[] = [
  {
    name: 'Player demo',
    picture: 'controls',
    what: 'The player with every control. Load your own stream, switch controls on and off, and copy the markup the page writes for you.',
    href: hosted.demo,
    source: repositories.player,
    book: 'player',
  },
  {
    name: 'Engine playground',
    picture: 'network',
    what: 'The engine with its internals on the page: the event log, the buffer timeline, the manifest, network faults you can inject, and a stage list you can edit.',
    href: hosted.playground,
    source: repositories.engine,
    book: 'engine',
  },
  {
    name: 'Player editor',
    picture: 'editor',
    what: 'Restyle the player in the browser: a stylesheet, the markup, and a live preview side by side.',
    href: hosted.editor,
    source: repositories.editor,
  },
  {
    name: 'Video.js demo',
    picture: 'videojs',
    what: 'Video.js 10 with Mattebox as its engine, in HTML and in React. Choose a stream and a preset, and copy the code the page shows.',
    href: hosted.videojs,
    source: repositories.videojs,
    book: 'videojs',
  },
  {
    name: 'Playlist demo',
    picture: 'playlist',
    what: 'A list of films with artwork, chapters and an up next card. Try repeat, shuffle and the list over the picture.',
    href: hosted.playlist,
    source: repositories.player,
    book: 'playlist',
  },
  {
    name: 'Reels demo',
    picture: 'reels',
    what: 'A feed of short clips, one player. The page measures how fast each clip starts with the next one preloaded.',
    href: hosted.reels,
    source: repositories.player,
    book: 'playlist',
  },
  {
    name: 'Ads demo',
    picture: 'ads',
    what: "Ad breaks from the stream itself or from an ad server's VAST or VMAP, in HLS and DASH. The page lists each break and logs every event and beacon.",
    href: hosted.ads,
    source: repositories.player,
    book: 'ads',
  },
  {
    name: '360° demo',
    picture: 'sphere',
    what: 'A 360° programme seen from inside. Drag the picture to look around, zoom with the wheel, and switch the projection.',
    href: hosted.view360,
    source: repositories.player,
    book: '360',
  },
  {
    name: 'TV demo',
    picture: 'tv',
    what: 'The player on a TV screen with a remote control beside it. Press the remote or the arrow keys to move the focus, and copy the markup the page writes for you.',
    href: hosted.tv,
    source: repositories.player,
    book: 'tv',
  },
  {
    name: 'Cast receiver',
    picture: 'receiver',
    what: "The receiver page a Chromecast loads, running under Google's real receiver framework in a desktop browser.",
    href: hosted.receiver,
    source: repositories.receiver,
    book: 'cast-receiver',
  },
];
