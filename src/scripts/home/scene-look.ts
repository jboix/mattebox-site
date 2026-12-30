/** The slide of the 360° video. */
import type { Film } from './film.ts';
import { progress } from './math.ts';
import type { Page } from './page.ts';
import { all, fade, headerHeight, one, showSteps } from './page.ts';
import { createSphere } from './sphere.ts';

/** The sphere starts to close here on its own time line, when the film fills the screen. */
const sphereStart = 3.3;

/**
 * Makes the slide.
 *
 * @param page - The page.
 * @param scene - The slide's element.
 * @param film - The film, which the sphere shows.
 * @returns The function that draws it at a scroll position.
 */
export function lookScene(page: Page, scene: HTMLElement, film: Film) {
  const { part } = page;
  const texts = all(scene, '[data-step]');
  const first = one(scene, '[data-step="0"]');
  const canvas = part('globe') as HTMLCanvasElement;
  let sphere: ReturnType<typeof createSphere>;
  let running = false;

  /** Draws in every frame while the slide is on the screen. */
  const run = () => {
    if (!running) return;
    sphere?.draw();
    requestAnimationFrame(run);
  };

  return (scroll: number): void => {
    const u = scroll + sphereStart;
    page.slots.set('look', { x: 0, y: 0, w: scene.clientWidth, h: page.stage });
    const { top, bottom } = scene.getBoundingClientRect();
    const near = top < window.innerHeight * 2 && bottom > headerHeight;
    if (sphere === undefined && near) {
      sphere = createSphere(canvas, page.root.dataset.poster ?? '', () => film.video());
    }
    if (sphere !== undefined) sphere.at = u;
    canvas.style.visibility = u > 3.66 ? 'visible' : 'hidden';
    canvas.style.pointerEvents = u > 5.9 ? 'auto' : 'none';
    part('gshade').style.opacity = progress(u, 5.7, 6.1).toFixed(3);
    showSteps(texts, u, [5.75]);
    // The text comes when the sphere has its shape.
    if (u < 4.5) fade(first, progress(u, 4.15, 4.45));
    if (page.flat) {
      running = false;
      sphere?.draw();
      return;
    }
    const seen = u > 3.66 && bottom > 0 && top < window.innerHeight;
    if (seen && !running) {
      running = true;
      run();
    }
    running = seen;
  };
}
