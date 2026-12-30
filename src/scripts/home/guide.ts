/** The guide at the side: a mark for each step. The mark of the step on the screen fills as it plays. */

import { startHint } from './hint.ts';
import type { Pace } from './pace.ts';
import type { Page, SceneName } from './page.ts';
import { all, child, headerHeight, one } from './page.ts';
import { startTravel } from './travel.ts';

/** The guide. */
export interface Guide {
  /**
   * Shows where the page is.
   *
   * @param rests - The step on the screen is in its place.
   */
  show: (rests: boolean) => void;
  /** Puts the step on the screen back in its place, after the slides got another height. */
  hold: () => void;
}

/**
 * Starts the guide, and gives each step the place where a scroll stops.
 *
 * @param page - The page.
 * @param paces - The pace of each slide.
 * @param rush - Makes the step on the screen go faster. Tells if it did.
 * @param fit - Measures the window again, when the page rests.
 * @returns The guide.
 */
export function createGuide(
  page: Page,
  paces: ReadonlyMap<string, Pace>,
  rush: () => boolean,
  fit: () => void,
): Guide {
  const { root } = page;
  const guide = page.part('guide');
  const chart = one(root, '[data-scene="chart"]');
  const marks = all(guide, '[data-go]').map((mark) => {
    const [scene = '', index = '0'] = (mark.dataset.go ?? '').split(' ');
    const section = one(root, `[data-scene="${scene}"]`);
    const stop = document.createElement('i');
    stop.className = 'stop';
    stop.style.setProperty('--at', index);
    section.append(stop);
    return { mark, scene: scene as SceneName, stop, fill: child(mark, 0) };
  });

  const topOf = (element: HTMLElement) =>
    Math.round(element.getBoundingClientRect().top + window.scrollY - headerHeight);
  const travel = startTravel(
    page,
    () => [...marks.map(({ stop }) => topOf(stop)), topOf(chart)],
    rush,
    fit,
  );

  let current = -1;
  for (const [place, { mark, scene, stop }] of marks.entries()) {
    mark.addEventListener('click', () => {
      if (place === current) {
        paces.get(scene)?.reset();
        page.tick();
        return;
      }
      const far = Math.abs(place - current) > 1;
      const top = topOf(stop);
      if (!far) {
        travel(top);
        return;
      }
      window.scrollTo({ top, behavior: 'instant' });
      page.jump = true;
      root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
      page.tick();
    });
  }

  const hint = startHint(page, () => travel(topOf(marks[current + 1]?.stop ?? chart)));

  return {
    hold() {
      const stop = marks[current]?.stop;
      if (stop === undefined || page.flat || page.free) return;
      window.scrollTo({ top: topOf(stop), behavior: 'instant' });
    },
    show(rests) {
      if (page.flat) return;
      const line = headerHeight + page.stage / 2;
      const under = chart.getBoundingClientRect().top;
      guide.classList.toggle('gone', under < line);
      page.free = under < headerHeight + 2;
      let now = 0;
      for (const [place, { stop }] of marks.entries()) {
        if (stop.getBoundingClientRect().top <= line) now = place;
      }
      const here = marks[now];
      if (here === undefined) return;
      const done = paces.get(here.scene)?.played ?? 1;
      here.fill.style.setProperty('--p', done.toFixed(3));
      hint.show(rests && !page.free && (paces.get(here.scene)?.over() ?? true), here.scene);
      if (now === current) return;
      current = now;
      guide.dataset.on = here.scene;
      for (const [place, { mark }] of marks.entries()) {
        if (place === now) mark.setAttribute('aria-current', 'step');
        else mark.removeAttribute('aria-current');
      }
    },
  };
}
