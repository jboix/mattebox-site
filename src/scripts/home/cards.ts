/** The feature cards: each one plays a short example while it is on the screen. */
import { clamp } from './math.ts';
import { all, one, write } from './page.ts';

/** How long each state of a card stays, in milliseconds. */
const cardTime = 2400;

/** Where the thumbnail of the seek bar goes, in percent. */
const seekPlaces = [22, 50, 78, 50] as const;

/** The start and the width of each chapter on the seek bar, in percent. */
const chapters = [
  [6, 20],
  [27, 31],
  [59, 15],
  [75, 19],
] as const;

/** Where the playback is in each state of the card of the chapters, and the chapter's name. */
const chapterStates = [
  [12, 'Opening'],
  [20, 'Opening'],
  [44, 'The workshop'],
  [66, 'The chase'],
] as const;

/** The seconds of one ad, and the second its skip button opens. */
const adSeconds = 10;
const skipSecond = 5;

/**
 * Puts the cards in one of their states.
 *
 * @param section - The section of the cards.
 * @param count - The state, which goes up without end.
 */
function showCards(section: HTMLElement, count: number): void {
  const { style, dataset } = section;
  const state = count % 4;
  const odd = count % 2 === 1;
  dataset.odd = String(odd);
  write(one(section, '[data-d="cue"]'), odd ? '[un feu crépite]' : '[a fire crackles]');
  const spot = seekPlaces[state] ?? 50;
  style.setProperty('--seek', `${spot}%`);
  style.setProperty('--thumb', `${((Math.round(spot / 5) * 100) / 19).toFixed(2)}%`);
  style.setProperty('--live', odd ? '48%' : '94%');
  style.setProperty('--dot', odd ? '#9a9aa2' : '#ff5a43');
  write(one(section, '[data-d="behind"]'), odd ? '1:20 behind' : 'At the live edge');
  for (const name of ['shot', 'cue']) {
    for (const [index, element] of all(section, `[data-${name}]`).entries()) {
      element.classList.toggle('now', index === state);
    }
  }
  const split = state > 0;
  const [played, chapter] = chapterStates[state] ?? chapterStates[0];
  style.setProperty('--chx', `${played}%`);
  style.setProperty('--cho', split ? '1' : '0');
  write(one(section, '[data-d="chapter"]'), chapter);
  for (const [index, [start, width]] of chapters.entries()) {
    const full = width + (split || index === chapters.length - 1 ? 0 : 1);
    style.setProperty(`--c${index}x`, `${start}%`);
    style.setProperty(`--c${index}w`, `${full}%`);
    style.setProperty(`--c${index}p`, `${clamp((played - start) / full, 0, 1) * 100}%`);
  }
}

/**
 * One second of the ad break: the count goes down, the button opens, then the next ad comes.
 *
 * @param section - The section of the cards.
 * @param second - The second, which goes up without end.
 */
function showAd(section: HTMLElement, second: number): void {
  const now = second % (adSeconds * 2);
  const next = now >= adSeconds;
  const k = now % adSeconds;
  const part = (name: string) => one(section, `[data-ad="${name}"]`);
  part('0').style.opacity = next ? '0' : '1';
  part('1').style.opacity = next ? '1' : '0';
  write(part('info'), `Ad ${next ? 2 : 1} of 2, 0:${String(15 - k).padStart(2, '0')}`);
  write(part('head'), next ? 'Your next ad' : 'Charge');
  write(part('line'), next ? 'Played in the same player' : 'A film by Blender Studio');
  const open = k >= skipSecond;
  write(part('skip'), open ? 'Skip ad' : `Skip in ${skipSecond - k}`);
  part('skip').classList.toggle('open', open);
  const bar = part('bar').style;
  bar.transition = k > 0 ? 'transform 1s linear' : 'none';
  bar.transform = `scaleX(${k / 15})`;
}

/**
 * Starts the cards.
 *
 * @param section - The section of the cards.
 * @param still - Tells when the reader asked for less motion. The cards keep their first state.
 */
export function startCards(section: HTMLElement, still: MediaQueryList): void {
  let count = 0;
  let second = 0;
  let seen = false;
  showCards(section, count);
  showAd(section, second);
  new IntersectionObserver((entries) => {
    seen = entries.some((entry) => entry.isIntersecting);
  }).observe(section);
  setInterval(() => {
    if (seen && !still.matches) showCards(section, ++count);
  }, cardTime);
  setInterval(() => {
    if (seen && !still.matches) showAd(section, ++second);
  }, 1000);
}
