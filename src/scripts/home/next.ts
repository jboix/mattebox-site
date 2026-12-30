/** The button that scrolls to the next point: each slide has one or more states worth a stop. */
import { slidePoints } from '../../data/home.ts';
import { nextPoint } from '../../lib/next-point.ts';
import { clamp, ease } from './math.ts';
import type { Page, SceneName } from './page.ts';
import { all, headerHeight } from './page.ts';

/** How long a scroll of one screen takes, and the limits of a longer or shorter one. */
const screenTime = 800;
const shortest = 600;
const longest = 2600;

/** The button comes back this long after a finger scrolled the page. */
const restTime = 450;

/** What the reader does to scroll the page. Any of these ends the scroll of the button. */
const ownScroll = ['wheel', 'touchstart', 'keydown'] as const;

/**
 * Starts the button.
 *
 * @param page - The page.
 */
export function startNext(page: Page): void {
  const { root, part } = page;
  const button = part('nextpoint') as HTMLButtonElement;
  let target: number | undefined;
  let resting: ReturnType<typeof setTimeout> | undefined;

  const pointsNow = (): number[] => {
    const lowest = document.documentElement.scrollHeight - window.innerHeight;
    const topOf = (element: HTMLElement) =>
      element.getBoundingClientRect().top + window.scrollY - headerHeight;
    const slides = all(root, '[data-scene]').flatMap((scene) => {
      const states = slidePoints[scene.dataset.scene as SceneName] ?? [];
      const top = topOf(scene);
      return page.flat ? [top] : states.map((u) => top + u * page.stage);
    });
    return [...slides, ...all(root, '[data-point]').map(topOf)].map((y) => clamp(y, 0, lowest));
  };
  const following = (at: number) => nextPoint(pointsNow(), at, page.stage * 0.1);

  const show = () => {
    const first = window.scrollY < page.stage * 0.25;
    if (first !== button.classList.contains('first')) {
      button.classList.toggle('first', first);
      if (!page.still.matches) button.animate([{ opacity: 0 }, { opacity: 1 }], 400);
    }
    // In the corner it stays above the small player.
    const small = page.slots.get('mini');
    const lift = page.stop === 'mini' && small !== undefined ? small.h + 14 : 0;
    button.style.setProperty('--lift', `${lift}px`);
    const done = following(target ?? window.scrollY) === undefined && target === undefined;
    if (done && document.activeElement === button) {
      // The button goes, so the focus continues in the slide it led to.
      const last = all(root, '[data-point]').at(-1);
      last?.setAttribute('tabindex', '-1');
      last?.focus({ preventScroll: true });
    }
    button.hidden = done;
  };

  const go = (to: number) => {
    if (page.still.matches) {
      window.scrollTo({ top: to, behavior: 'instant' });
      return;
    }
    target = to;
    const from = window.scrollY;
    const time = clamp((Math.abs(to - from) / page.stage) * screenTime, shortest, longest);
    const start = performance.now();
    const step = () => {
      if (target !== to) return;
      const k = clamp((performance.now() - start) / time, 0, 1);
      window.scrollTo({ top: from + (to - from) * ease(k), behavior: 'instant' });
      if (k < 1) {
        requestAnimationFrame(step);
        return;
      }
      target = undefined;
      show();
    };
    step();
  };

  button.addEventListener('click', () => {
    // A press during a scroll goes one point further.
    const to = following(target ?? window.scrollY);
    if (to !== undefined) go(to);
  });
  for (const type of ownScroll) {
    window.addEventListener(
      type,
      (event) => {
        if (event.target instanceof Node && button.contains(event.target)) return;
        target = undefined;
      },
      { passive: true },
    );
  }
  window.addEventListener(
    'scroll',
    () => {
      // On a phone the button would cover the slide, so it waits until the finger rests.
      if (page.hand && target === undefined) {
        button.classList.add('away');
        clearTimeout(resting);
        resting = setTimeout(() => button.classList.remove('away'), restTime);
      }
      show();
    },
    { passive: true },
  );
  window.addEventListener('resize', show);
  show();
}
