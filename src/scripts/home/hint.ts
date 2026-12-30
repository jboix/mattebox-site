/** The hint that the page scrolls. It comes when a step has played, and a press goes on. */
import type { Page } from './page.ts';

/** The hint. */
export interface Hint {
  /**
   * Shows the hint, or takes it away.
   *
   * @param done - The step on the screen has played.
   * @param scene - The slide, because one of them has no room for the hint on a low phone.
   */
  show: (done: boolean, scene: string) => void;
}

/**
 * Starts the hint.
 *
 * @param page - The page.
 * @param next - Goes to the next step.
 * @returns The hint.
 */
export function startHint(page: Page, next: () => void): Hint {
  const button = page.part('hint');
  button.addEventListener('click', () => {
    // Without the slides' motion the first slide is one screen.
    if (page.flat) window.scrollTo({ top: page.stage, behavior: 'instant' });
    else next();
  });
  const away = () => {
    if (page.flat) button.classList.toggle('gone', window.scrollY > page.stage * 0.08);
  };
  window.addEventListener('scroll', away, { passive: true });
  button.hidden = false;
  away();
  return {
    show(done, scene) {
      if (page.flat) return;
      button.classList.toggle('gone', !done);
      if (done) button.dataset.on = scene;
    },
  };
}
