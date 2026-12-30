/**
 * How the page goes from one step to the next with a mouse, a trackpad or the keys. One turn of
 * the wheel is one step. A phone has this in its browser, with the stops of the style sheet.
 */
import { clamp, ease, mix } from './math.ts';
import type { Page } from './page.ts';

/** How long the way to the next step takes, in milliseconds. */
const travelTime = 640;

/** A pause between two turns of the wheel, in milliseconds. A shorter one is the same turn. */
const turnGap = 220;

/** How long the page waits before it goes to the nearest step, in milliseconds. */
const settleTime = 220;

/** Two turns or swipes as near as this go on to the next step, in milliseconds. */
const hurry = 550;

/** How far a finger goes before it counts as a swipe, in pixels. */
const swipeSize = 12;

/** The keys that go one step. */
const keys: Readonly<Record<string, number>> = {
  ArrowDown: 1,
  PageDown: 1,
  ArrowUp: -1,
  PageUp: -1,
};

/**
 * Tells if a part of the page under the pointer scrolls by itself, as a menu or the playlist does.
 *
 * @param event - The wheel's event.
 * @returns If the wheel moves that part.
 */
function scrollsInside(event: WheelEvent): boolean {
  for (const target of event.composedPath()) {
    if (target === document.body) return false;
    if (!(target instanceof HTMLElement)) continue;
    const { scrollTop, scrollHeight, clientHeight } = target;
    if (scrollHeight <= clientHeight + 1) continue;
    if (!/auto|scroll/.test(getComputedStyle(target).overflowY)) continue;
    if (event.deltaY > 0 ? scrollTop + clientHeight < scrollHeight - 1 : scrollTop > 0) return true;
  }
  return false;
}

/**
 * Starts the steps, and gives the way to one.
 *
 * @param page - The page.
 * @param places - The scroll position of each step, then the one where the page scrolls freely.
 * @param rush - Makes the step on the screen go faster, or only asks if it can. Tells if it did.
 * @returns The function that goes to a scroll position.
 */
export function startTravel(
  page: Page,
  places: () => readonly number[],
  rush: (ask?: boolean) => boolean,
): (top: number) => void {
  let goal: number | undefined;
  let running = 0;
  let turned = 0;
  let stepped = 0;
  let size = 0;
  let pushed = 0;
  let rushed = Number.NEGATIVE_INFINITY;
  let settling: ReturnType<typeof setTimeout> | undefined;

  const travel = (top: number) => {
    const from = window.scrollY;
    const start = performance.now();
    goal = top;
    cancelAnimationFrame(running);
    const frame = () => {
      const t = clamp((performance.now() - start) / travelTime, 0, 1);
      window.scrollTo({ top: mix(from, top, ease(t)), behavior: 'instant' });
      if (t < 1) running = requestAnimationFrame(frame);
      else goal = undefined;
    };
    running = requestAnimationFrame(frame);
  };

  const nearest = (stops: readonly number[], at: number) =>
    stops.reduce(
      (best, top, index) => (Math.abs(top - at) < Math.abs((stops[best] ?? 0) - at) ? index : best),
      0,
    );
  /** A step that still plays goes faster first. A reader in a hurry goes on. */
  const faster = (): boolean => {
    const now = performance.now();
    if (now - rushed < hurry || !rush()) return false;
    rushed = now;
    page.tick();
    return true;
  };
  const step = (stops: readonly number[], way: number) => {
    if (way > 0 && goal === undefined && faster()) return;
    const next = stops[nearest(stops, goal ?? window.scrollY) + way];
    if (next !== undefined) travel(next);
  };
  /** The slides end here: under it the page scrolls as every page does. */
  const free = (stops: readonly number[], way: number) => {
    const end = stops.at(-1) ?? 0;
    return (
      goal === undefined && (window.scrollY > end + 2 || (way > 0 && window.scrollY > end - 2))
    );
  };
  const off = () => page.flat || page.hand;

  window.addEventListener(
    'wheel',
    (event) => {
      if (off() || event.ctrlKey || event.deltaY === 0) return;
      const stops = places();
      if (free(stops, event.deltaY) || scrollsInside(event)) return;
      event.preventDefault();
      const now = performance.now();
      const delta = event.deltaMode === 0 ? event.deltaY : event.deltaY * 40;
      const fresh = now - turned > turnGap;
      // A trackpad goes on alone after the fingers have left, slower and slower. A wheel that
      // still turns keeps its strength.
      const turning = now - stepped > travelTime + 250 && Math.abs(delta) >= Math.max(20, size);
      turned = now;
      size = Math.abs(delta);
      pushed = fresh ? delta : pushed + delta;
      if (
        goal !== undefined ||
        !(fresh || turning || stepped < now - 3000) ||
        Math.abs(pushed) < 4
      ) {
        return;
      }
      stepped = now;
      step(stops, Math.sign(delta));
    },
    { passive: false },
  );
  window.addEventListener('keydown', (event) => {
    if (off() || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    // A key belongs to the control that has the focus.
    if (document.activeElement !== document.body) return;
    const way = event.key === ' ' ? (event.shiftKey ? -1 : 1) : keys[event.key];
    const stops = places();
    if (way === undefined || free(stops, way)) return;
    event.preventDefault();
    if (goal === undefined) step(stops, way);
  });
  // A swipe on a phone belongs to the browser, except when the step on the screen still plays.
  let finger: { x: number; y: number; takes?: boolean; done?: boolean } | undefined;
  window.addEventListener(
    'touchstart',
    ({ touches }) => {
      const [touch] = touches;
      finger =
        touch === undefined || touches.length > 1
          ? undefined
          : { x: touch.clientX, y: touch.clientY };
    },
    { passive: true },
  );
  window.addEventListener(
    'touchmove',
    (event) => {
      const [touch] = event.touches;
      if (finger === undefined || touch === undefined || page.flat) return;
      const up = finger.y - touch.clientY;
      if (finger.takes === undefined) {
        // The browser starts its own scroll after the first move, so the answer is due now.
        finger.takes =
          event.cancelable &&
          up > 0 &&
          up >= Math.abs(finger.x - touch.clientX) &&
          performance.now() - rushed >= hurry &&
          rush(true);
      }
      if (!finger.takes) return;
      event.preventDefault();
      if (finger.done || up < swipeSize) return;
      finger.done = true;
      faster();
    },
    { passive: false },
  );
  // The scroll bar and the Tab key can leave the page between two steps.
  window.addEventListener(
    'scroll',
    () => {
      clearTimeout(settling);
      settling = setTimeout(() => {
        const stops = places();
        if (off() || goal !== undefined || free(stops, 1)) return;
        const top = stops[nearest(stops, window.scrollY)] ?? 0;
        if (Math.abs(top - window.scrollY) > 2) travel(top);
      }, settleTime);
    },
    { passive: true },
  );
  return travel;
}
