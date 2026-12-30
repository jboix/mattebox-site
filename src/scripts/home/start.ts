/** Starts the home page: it draws each slide from the scroll position, and moves the film. */
import { MatteboxPlayerElement } from '@mattebox/player';
import '@mattebox/player-playlist';
import { matteboxHandler } from '@mattebox/player-core';
import dual from 'mattebox/presets/dual';
import abr from 'mattebox/stages/abr';
import { codeSteps } from '../../data/home.ts';
import { sceneSteps } from '../../data/home-steps.ts';
import { copyOnPress } from '../copy-code.ts';
import { startCards } from './cards.ts';
import { createExample } from './code.ts';
import { createFilm } from './film.ts';
import { createWay } from './glide.ts';
import { createGuide } from './guide.ts';
import { clamp, easeOut, mix, progress } from './math.ts';
import { createPace } from './pace.ts';
import type { Page, SceneName } from './page.ts';
import { all, createPage, grow, headerHeight, measure, one, write } from './page.ts';
import { boxScene } from './scene-box.ts';
import { castScene } from './scene-cast.ts';
import { connectScene } from './scene-connect.ts';
import { engineScene } from './scene-engine.ts';
import { lookScene } from './scene-look.ts';
import { feedStart, reelsScene } from './scene-reels.ts';
import { screensScene } from './scene-screens.ts';

/** The state each slide shows when the slides do not move. */
const stillAt: Readonly<Record<SceneName, number>> = {
  box: 0,
  engine: 4.5,
  screens: 0,
  controls: codeSteps.length - 1,
  connect: 3.3,
  play: 2.2,
  tv: 2.4,
  look: 1.3,
};

/** A slide that the scroll draws. */
interface Drawn {
  readonly name: string;
  readonly element: HTMLElement;
  /** Its length, in screens. The chart has none: it scrolls with the page. */
  readonly length: number | undefined;
  readonly draw: (u: number) => void;
}

/**
 * Makes the functions that draw the slides.
 *
 * @param page - The page.
 * @param film - The film.
 * @param example - The code example.
 * @returns The slides.
 */
function slidesOf(
  page: Page,
  film: ReturnType<typeof createFilm>,
  example: ReturnType<typeof createExample>,
): Drawn[] {
  const { root } = page;
  const scene = (name: string) => one(root, `[data-scene="${name}"]`);
  const controls = scene('controls');
  const slot = one(controls, '[data-slot="controls"]');
  const chart = scene('chart');
  const bars = all(chart, '[data-bar]');
  let shown = 0;
  const draws: Readonly<Record<string, (u: number) => void>> = {
    box: boxScene(page, film.choose),
    engine: engineScene(page, scene('engine')),
    screens: screensScene(page, scene('screens')),
    controls(u) {
      // A press on a step stays, also when the slides do not move.
      const step = Math.round(u);
      if (step !== shown) example.show(step);
      shown = step;
      const stage = page.part('cstage').getBoundingClientRect();
      const { left, top, width, height } = slot.getBoundingClientRect();
      page.slots.set('controls', { x: left - stage.left, y: top - stage.top, w: width, h: height });
    },
    connect: connectScene(page, scene('connect')),
    play: reelsScene(page, scene('play'), film),
    tv: castScene(page, scene('tv')),
    look: lookScene(page, scene('look'), film),
    chart(u) {
      const t = page.flat ? 1 : progress(u, 0.14, 0.5);
      for (const [index, bar] of bars.entries()) {
        const grown = easeOut(progress(t, index * 0.1, 0.7 + index * 0.1));
        const part = Number(bar.dataset.bar) * mix(0.18, 1, grown);
        bar.style.width = `calc((100% - 6.2em) * ${part.toFixed(4)})`;
      }
    },
  };
  return Object.entries(draws).map(([name, draw]) => {
    const element = scene(name);
    const length = Number.parseFloat(element.style.getPropertyValue('--len'));
    return { name, element, draw, length: Number.isNaN(length) ? undefined : length };
  });
}

/**
 * Writes what the player plays now: the picture, the buffer and the position.
 *
 * @param root - The page's root element.
 * @param video - The film's video element.
 */
function showFigures(root: HTMLElement, video: HTMLVideoElement): void {
  const say = (name: string, text: string) => {
    for (const element of all(root, `[data-r="${name}"]`)) write(element, text);
  };
  const { buffered, currentTime, videoWidth, videoHeight } = video;
  let ahead = 0;
  for (let index = 0; index < buffered.length; index++) {
    const end = buffered.end(index);
    if (buffered.start(index) <= currentTime + 0.1 && end > currentTime) ahead = end - currentTime;
  }
  if (videoWidth > 0) say('q', `${videoWidth} × ${videoHeight}`);
  say('b', `${ahead.toFixed(0)} s`);
  const seconds = Math.floor(currentTime);
  say('t', `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`);
}

/**
 * Starts the page.
 *
 * @param root - The page's root element.
 */
export function startHome(root: HTMLElement): void {
  // A getter: the page would share one engine between two players otherwise.
  MatteboxPlayerElement.define({
    get handlers() {
      return [
        matteboxHandler({
          preset: dual,
          // The film is short, so it starts at a high quality instead of climbing to it.
          stages: [abr({ startEstimate: 14_000_000, upBufferSeconds: 1, downBufferSeconds: 1 })],
        }),
      ];
    },
  });
  const page = createPage(root);
  measure(page);
  const paces = new Map(
    Object.entries(sceneSteps).map(([name, steps]) => [name, createPace(steps)]),
  );
  const example = createExample(page, (index) => {
    if (page.flat) example.show(index);
    else paces.get('controls')?.stay(index);
    page.tick();
  });
  const film = createFilm(page, example, () => paces.get('controls')?.hold(), feedStart);
  const slides = slidesOf(page, film, example);
  const way = createWay(page, film);
  /** The last slide that arrived, and the one that rests on the screen now. */
  let arrived = '';
  let resting: string | undefined;
  const guide = createGuide(
    page,
    paces,
    () => (resting !== undefined && paces.get(resting)?.rush()) || false,
    () => {
      if (window.innerHeight !== page.height) refit();
    },
  );
  let asked = 0;
  let drawn = 0;

  /**
   * The scroll position of a slide, in its steps.
   *
   * @param slide - The slide.
   * @param rect - Its box on the screen.
   * @returns The position, in screens, or the part of the way through the window.
   */
  const positionOf = ({ name, length }: Drawn, rect: DOMRect): number => {
    if (length === undefined) {
      return page.flat ? 0.5 : progress(page.height - rect.top, 0, page.height + rect.height);
    }
    if (page.flat) return stillAt[name as SceneName];
    return clamp((headerHeight - rect.top) / page.stage, 0, length - 1);
  };

  const frame = () => {
    asked = 0;
    const clock = performance.now();
    const seconds = clamp((clock - drawn) / 1000, 0.004, 0.1);
    drawn = clock;
    // The same speed at 60 and at 120 frames per second.
    const follow = (rate: number) => 1 - (1 - rate) ** (seconds * 60);
    let moving = grow(page, follow(0.16));
    resting = undefined;
    for (const slide of slides) {
      const rect = slide.element.getBoundingClientRect();
      const place = positionOf(slide, rect);
      const pace = page.flat ? undefined : paces.get(slide.name);
      const off = Math.abs(headerHeight - rect.top - place * page.stage);
      const now = pace?.go(place, off < page.stage * 0.03, seconds);
      const want = now?.u ?? place;
      if (now?.playing) moving = true;
      if (now?.there && off < 2) resting = slide.name;
      if (now?.there && arrived !== slide.name) {
        arrived = slide.name;
        // The slides that left the screen start again the next time.
        for (const [name, each] of paces) if (name !== arrived) each.reset();
      }
      const was = page.at.get(slide.name);
      const near = rect.top < page.height * 1.3 && rect.bottom > -page.height * 0.3;
      if (!near && was !== undefined && !page.jump) {
        page.at.set(slide.name, want);
        continue;
      }
      let at = was === undefined || page.jump ? want : was + (want - was) * follow(0.16);
      if (Math.abs(want - at) < 0.0006) at = want;
      else moving = true;
      page.at.set(slide.name, at);
      slide.draw(at);
    }
    if (way.move(follow)) moving = true;
    page.jump = false;
    film.keep();
    guide.show(resting !== undefined);
    if (moving) page.tick();
  };
  page.tick = () => {
    if (asked === 0) asked = requestAnimationFrame(frame);
  };
  const refit = () => {
    measure(page);
    guide.hold();
    page.tick();
  };
  window.addEventListener('scroll', page.tick, { passive: true });
  window.addEventListener('resize', refit);
  page.still.addEventListener('change', refit);
  // The lengths of the texts change when the fonts arrive.
  void document.fonts.ready.then(refit);
  for (const button of all(root, '[data-protocol]')) {
    button.addEventListener('click', () => {
      paces.get('box')?.hold();
      film.choose(button.dataset.protocol === 'dash' ? 'dash' : 'hls');
    });
  }
  for (const button of root.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
    copyOnPress(button, button.dataset.copy ?? '');
  }
  one(root, '[data-again]').addEventListener('click', way.rewind);
  startCards(one(root, '[data-view="cards"]'), page.still);
  setInterval(() => {
    const video = film.video();
    if (video !== null) showFigures(root, video);
  }, 400);
  page.tick();
}
