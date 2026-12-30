/** The hint on the first slide that the page scrolls. It goes with the first scroll. */
import type { Page } from './page.ts';

/** The first step of the page after the title, in screens. */
const firstStep = 1.6;

/**
 * Starts the hint.
 *
 * @param page - The page.
 */
export function startHint(page: Page): void {
  const button = page.part('hint');
  const show = () => button.classList.toggle('gone', window.scrollY > page.stage * 0.08);
  button.addEventListener('click', () => {
    // Without the slides' motion the first slide is one screen.
    window.scrollTo({
      top: page.stage * (page.flat ? 1 : firstStep),
      behavior: page.still.matches ? 'instant' : 'smooth',
    });
  });
  window.addEventListener('scroll', show, { passive: true });
  button.hidden = false;
  show();
}
