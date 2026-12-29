/**
 * Keyboard scrolling for wide tables and code. A doc's table or a code block scrolls inside its
 * own box when it is wider than the page, and a box that scrolls needs keyboard focus, or a
 * keyboard cannot reach what is past its edge (WCAG 2.2 SC 2.1.1). One that fits takes no focus,
 * so Tab skips it.
 */

/**
 * Makes each box focusable while its content is wider than it, and again on every resize.
 *
 * @param boxes - The elements that scroll: `table` or `pre`.
 */
export function focusWideBoxes(boxes: Iterable<HTMLElement>): void {
  const observer = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const box = target as HTMLElement;
      if (box.scrollWidth > box.clientWidth) box.tabIndex = 0;
      else box.removeAttribute('tabindex');
    }
  });
  for (const box of boxes) observer.observe(box);
}
