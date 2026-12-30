/**
 * What the slides of the home page share: the page's measures, where the film rests in each
 * slide, and the helpers that write a style.
 */
import { clamp, progress } from './math.ts';

/** The height of the site's header, which every slide stays under. */
export const headerHeight = 64;

/** The width under which a slide takes its layout for a phone. */
export const phoneWidth = 820;

/** The room the hint to scroll takes at the bottom of a slide on a phone. */
export const hintRoom = 32;

/** The slides that stay on the screen while the page scrolls. */
export type SceneName =
  'box' | 'engine' | 'screens' | 'controls' | 'connect' | 'play' | 'tv' | 'look';

/** Where the film can rest: a slide, a slot in the page, or the corner of the screen. */
export type StopName = SceneName | 'chart' | 'mini' | 'end';

/** The film's box in a slide, and how it stands there. */
export interface Slot {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  /** The radius of its corners. */
  readonly r?: number;
  /** Its turn around each axis, in degrees. */
  readonly rx?: number;
  readonly ry?: number;
  readonly rz?: number;
  /** Which part of the picture a portrait box shows, in percent from the left. */
  readonly op?: number;
  readonly blur?: number;
  readonly dark?: number;
  /** How much it floats over the page, from 0 to 1. */
  readonly lift?: number;
}

/** The two formats the film comes in. */
export type Protocol = 'hls' | 'dash';

/** The page and its state. */
export interface Page {
  readonly root: HTMLElement;
  /** The window's height. Under the slides it ignores the bar of a phone's browser. */
  height: number;
  /** The screen's width at the last measure. */
  width: number;
  /** The height of a slide. The scroll counts in it. */
  stage: number;
  /** The height the film's lane has now. It grows into the strip that the browser's bar leaves. */
  tall: number;
  /** What the browser's bar gives back when it hides. */
  more: number;
  /** The page is under the slides, where it scrolls as every page does. */
  free: boolean;
  /** The slides do not move: the reader asked for less motion, or the window is very tall. */
  flat: boolean;
  /** The reader asked for less motion. */
  readonly still: MediaQueryList;
  /** The page is used by hand, as on a phone. */
  readonly hand: boolean;
  /** The scroll position each slide shows. It follows the real one with a short delay. */
  readonly at: Map<string, number>;
  /** Where the film rests in each slide. */
  readonly slots: Map<StopName, Slot>;
  /** The slides take their real position at once in the next frame. */
  jump: boolean;
  /** Where the film is now. */
  stop: StopName;
  protocol: Protocol;
  /** Which part of the picture the reel shows. */
  reelFocus: number;
  /** The screen of the phone that casts, and how much of its notch is in front of the film. */
  phone: Slot & { notch: number };
  /** Asks for another frame. */
  tick: () => void;
  /** The part of the page with a `data-k` name. */
  part: (name: string) => HTMLElement;
}

/**
 * A length in pixels.
 *
 * @param value - The number of pixels.
 * @returns The CSS length.
 */
export const px = (value: number): string => `${value.toFixed(1)}px`;

/**
 * Every element that matches a selector.
 *
 * @param root - Where to look.
 * @param selector - The selector.
 * @returns The elements.
 */
export const all = (root: ParentNode, selector: string): HTMLElement[] => [
  ...root.querySelectorAll<HTMLElement>(selector),
];

/**
 * The element that matches a selector. The page's own markup holds it.
 *
 * @param root - Where to look.
 * @param selector - The selector.
 * @returns The element.
 */
export function one(root: ParentNode, selector: string): HTMLElement {
  const found = root.querySelector<HTMLElement>(selector);
  if (found === null) throw new Error(`The home page has no ${selector}.`);
  return found;
}

/**
 * A child of an element, by its place.
 *
 * @param element - The element.
 * @param index - The place.
 * @returns The child.
 */
export function child(element: Element, index: number): HTMLElement {
  const found = element.children[index];
  if (!(found instanceof HTMLElement)) throw new Error(`No child ${index}.`);
  return found;
}

/**
 * Reads the page and makes its state.
 *
 * @param root - The page's root element.
 * @returns The page.
 */
export function createPage(root: HTMLElement): Page {
  const parts = new Map<string, HTMLElement>();
  return {
    root,
    height: 0,
    width: 0,
    stage: 800,
    tall: 800,
    more: 0,
    free: false,
    flat: false,
    still: matchMedia('(prefers-reduced-motion: reduce)'),
    hand: matchMedia('(pointer: coarse)').matches,
    at: new Map(),
    slots: new Map(),
    jump: true,
    stop: 'box',
    protocol: 'hls',
    reelFocus: 50,
    phone: { x: 0, y: 0, w: 0, h: 0, notch: 0 },
    tick: () => {},
    part(name) {
      const known = parts.get(name);
      if (known !== undefined) return known;
      const found = one(root, `[data-k="${name}"]`);
      parts.set(name, found);
      return found;
    },
  };
}

/**
 * Measures the window. A phone's browser hides its bar while a finger scrolls the page under the
 * slides. The slides over it keep their height then, because the page would jump, and
 * {@link grow} gives the film the freed strip.
 *
 * @param page - The page.
 */
export function measure(page: Page): void {
  const { innerHeight: height, innerWidth: width } = window;
  const barMoved =
    page.hand && page.free && page.width === width && Math.abs(height - page.height) <= 160;
  if (!barMoved) page.height = height;
  page.width = width;
  page.flat = page.height > 1800 || page.still.matches;
  page.stage = page.flat ? 900 : Math.max(480, page.height - headerHeight);
  page.more = page.flat ? 0 : height - page.height;
  page.root.classList.toggle('flat', page.flat);
  page.root.style.setProperty('--stage', `${page.stage}px`);
  if (barMoved) return;
  page.jump = true;
  setTall(page, page.stage + page.more);
}

/**
 * Gives the slides a height.
 *
 * @param page - The page.
 * @param tall - The height.
 */
function setTall(page: Page, tall: number): void {
  page.tall = tall;
  page.root.style.setProperty('--more', `${(tall - page.stage).toFixed(1)}px`);
}

/**
 * Takes the slides one step nearer to the height of the window, when the browser's bar moved.
 *
 * @param page - The page.
 * @param part - The part of the way this frame goes.
 * @returns If there is more to go.
 */
export function grow(page: Page, part: number): boolean {
  const want = page.stage + page.more;
  if (page.tall === want) return false;
  const left = (want - page.tall) * (1 - part);
  setTall(page, Math.abs(left) < 0.5 ? want : want - left);
  return page.tall !== want;
}

/**
 * The measures a slide starts from.
 *
 * @param page - The page.
 * @param scene - The slide.
 * @returns The width, the height, the margin, the room between the margins, and if it is narrow.
 */
export function frameOf(page: Page, scene: HTMLElement) {
  const W = scene.clientWidth;
  const small = W < phoneWidth;
  const pad = small ? 20 : clamp(W * 0.06, 20, 96);
  return { W, H: page.tall, small, pad, room: W - pad * 2 };
}

/**
 * Sets how visible an element is. One that is not visible takes no press.
 *
 * @param element - The element.
 * @param opacity - The opacity.
 */
export function fade(element: HTMLElement, opacity: number): void {
  element.style.opacity = opacity.toFixed(3);
  element.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
}

/**
 * Puts an element at a place of its slide.
 *
 * @param element - The element.
 * @param x - The left edge.
 * @param y - The top edge.
 * @param w - The width.
 * @param h - The height, or nothing to keep its own.
 */
export function place(element: HTMLElement, x: number, y: number, w: number, h?: number): void {
  const { style } = element;
  style.left = px(x);
  style.top = px(y);
  style.width = px(w);
  if (h !== undefined) style.height = px(h);
}

/**
 * Puts an element at a place with a transform, for one that moves in every frame.
 *
 * @param element - The element.
 * @param x - The left edge.
 * @param y - The top edge.
 * @param w - The width.
 * @param h - The height.
 */
export function carry(element: HTMLElement, x: number, y: number, w: number, h: number): void {
  const { style } = element;
  style.width = px(w);
  style.height = px(h);
  style.transform = `translate(${px(x)},${px(y)})`;
}

/**
 * Shows the text of the step the scroll is at. The last one goes up as the next one comes.
 *
 * @param texts - The texts, in order.
 * @param u - The scroll position.
 * @param cuts - Where each step after the first one starts.
 */
export function showSteps(texts: readonly HTMLElement[], u: number, cuts: readonly number[]): void {
  for (const [index, text] of texts.entries()) {
    const start = cuts[index - 1];
    const end = cuts[index];
    const come = start === undefined ? 1 : progress(u, start + 0.02, start + 0.2);
    const gone = end === undefined ? 0 : progress(u, end - 0.16, end);
    fade(text, come * (1 - gone));
    text.style.transform = `translateY(${px((1 - come) * 36 - gone * 36)})`;
  }
}

/**
 * Writes a text, when it is not there already.
 *
 * @param element - The element.
 * @param text - The text.
 */
export function write(element: Element, text: string): void {
  if (element.textContent !== text) element.textContent = text;
}
