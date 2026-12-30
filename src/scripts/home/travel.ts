/**
 * How the page goes from one step to the next. One swipe, one turn of the wheel or one key is one
 * step. The page moves itself: a phone's browser hides its bar when it scrolls, and the slides
 * would have another height in the middle of a swipe.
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
const swipeSize = 14;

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
 * @param event - The event of the wheel or the finger.
 * @param way - Where it goes: down the page is more than zero.
 * @returns If it moves that part.
 */
function scrollsInside(event: Event, way: number): boolean {
  for (const target of event.composedPath()) {
    if (target === document.body) return false;
    if (!(target instanceof HTMLElement)) continue;
    const { scrollTop, scrollHeight, clientHeight } = target;
    if (scrollHeight <= clientHeight + 1) continue;
    if (!/auto|scroll/.test(getComputedStyle(target).overflowY)) continue;
    if (way > 0 ? scrollTop + clientHeight < scrollHeight - 1 : scrollTop > 0) return true;
  }
  return false;
}

/**
 * Starts the steps, and gives the way to one.
 *
 * @param page - The page.
 * @param places - The scroll position of each step, then the one where the page scrolls freely.
 * @param rush - Makes the step on the screen go faster. Tells if it did.
 * @param fit - Measures the window again, when the page rests.
 * @returns The function that goes to a scroll position.
 */
export function startTravel(
  page: Page,
  places: () => readonly number[],
  rush: () => boolean,
  fit: () => void,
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
      else {
        goal = undefined;
        fit();
      }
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
  window.addEventListener(
    'wheel',
    (event) => {
      if (page.flat || event.ctrlKey || event.deltaY === 0) return;
      const stops = places();
      if (free(stops, event.deltaY) || scrollsInside(event, event.deltaY)) return;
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
    if (page.flat || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey)
      return;
    // A key belongs to the control that has the focus.
    if (document.activeElement !== document.body) return;
    const way = event.key === ' ' ? (event.shiftKey ? -1 : 1) : keys[event.key];
    const stops = places();
    if (way === undefined || free(stops, way)) return;
    event.preventDefault();
    if (goal === undefined) step(stops, way);
  });
  /** The finger on the screen: where it started, if the page takes its swipe, and if it did. */
  let finger: { x: number; y: number; takes?: boolean; done?: boolean } | undefined;
  /** The page was under the slides at the last scroll. */
  let below = false;

  /**
   * Tells if a swipe is for the page: not over a control that a finger drags or a part that
   * scrolls, and not where the browser scrolls, under the slides or over the first one.
   *
   * @param event - The move of the finger.
   * @param up - How far the finger went up.
   * @returns If the page takes it.
   */
  const takes = (event: TouchEvent, up: number): boolean => {
    if (!event.cancelable || scrollsInside(event, up)) return false;
    if (event.composedPath().some((at) => at instanceof Element && at.matches('mbx-seek-bar'))) {
      return false;
    }
    const end = places().at(-1) ?? 0;
    const at = window.scrollY;
    if (goal !== undefined) return true;
    if (up > 0) return at < end - 2;
    return at <= end + 2 && (up === 0 || at > 2);
  };
  /** The scroll bar, the Tab key and a scroll from under the slides can stop between two steps. */
  const settle = () => {
    clearTimeout(settling);
    settling = setTimeout(() => {
      const stops = places();
      if (page.flat || finger !== undefined || goal !== undefined || free(stops, 1)) return;
      const top = stops[nearest(stops, window.scrollY)] ?? 0;
      if (Math.abs(top - window.scrollY) > 2) travel(top);
      else fit();
    }, settleTime);
  };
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
      // The browser starts its own scroll after the first move, so the answer is due now.
      finger.takes ??= takes(event, up);
      if (!finger.takes) return;
      event.preventDefault();
      const across = Math.abs(finger.x - touch.clientX);
      if (finger.done || Math.abs(up) < swipeSize || Math.abs(up) < across) return;
      finger.done = true;
      step(places(), Math.sign(up));
    },
    { passive: false },
  );
  for (const type of ['touchend', 'touchcancel']) {
    window.addEventListener(
      type,
      () => {
        finger = undefined;
        settle();
      },
      { passive: true },
    );
  }
  window.addEventListener(
    'scroll',
    () => {
      settle();
      const stops = places();
      const was = below;
      below = window.scrollY > (stops.at(-1) ?? 0) + 2;
      const last = stops.at(-2);
      // A fast swipe from under the slides stops at the last one instead of going through them.
      if (!was || below || page.flat || finger !== undefined || goal !== undefined) return;
      if (last !== undefined && free(stops, -1) === false && window.scrollY > last) travel(last);
    },
    { passive: true },
  );
  return travel;
}
