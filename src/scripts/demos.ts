/** The examples of the features: each one moves while it is on the screen, and all can be paused. */

/**
 * Starts the examples.
 *
 * @param root - The page.
 */
export function startDemos(root: Document): void {
  const button = root.querySelector<HTMLButtonElement>('[data-pause]');
  const seen = new Set<Element>();
  let paused = false;
  const show = () => {
    for (const demo of root.querySelectorAll('[data-demo]')) {
      demo.classList.toggle('play', !paused && seen.has(demo));
    }
  };
  const watch = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (isIntersecting) seen.add(target);
      else seen.delete(target);
    }
    show();
  });
  for (const demo of root.querySelectorAll('[data-demo]')) watch.observe(demo);
  if (button === null || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  button.hidden = false;
  button.addEventListener('click', () => {
    paused = !paused;
    button.textContent = paused ? 'Play the examples' : 'Pause the examples';
    show();
  });
}
