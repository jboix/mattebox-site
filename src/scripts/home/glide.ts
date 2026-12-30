/**
 * Takes the film from one slide to the next one. The film rests in the slot of a slide, and
 * leaves when the next slide comes into view.
 */
import type { Example } from './code.ts';
import type { Film } from './film.ts';
import { clamp, ease, mix, progress } from './math.ts';
import type { Page, Slot, StopName } from './page.ts';
import { all, headerHeight, one, phoneWidth, place } from './page.ts';

/** The stops of the film, in order. */
const order: readonly StopName[] = [
  'box',
  'engine',
  'screens',
  'controls',
  'connect',
  'play',
  'tv',
  'look',
  'chart',
  'mini',
  'end',
];

/** The stops that are a slot in the page: the film scrolls with it there. */
const inPage: readonly StopName[] = ['chart', 'end'];

/** The way back to the start: the last slide fades, then the film grows over it. */
const rewindFade = 220;
const rewindTime = 1150;

/** A stop, measured in this frame. */
interface Stop {
  readonly name: StopName;
  /** The film rests between these two scroll distances. Zero is where the page is now. */
  readonly from: number;
  readonly to: number;
  /** The slot's box, for a slot in the page. */
  readonly rect?: DOMRect;
  /** How far the slide itself is from its place. */
  readonly shift: number;
}

/** The way of the film. */
export interface Way {
  /** Moves the film. Tells if it needs another frame. */
  move: (follow: (rate: number) => number) => boolean;
  /** Plays the way back to the start of the page. */
  rewind: () => void;
}

/**
 * Makes the way of the film.
 *
 * @param page - The page.
 * @param film - The film.
 * @param example - The code example, which starts when the film arrives.
 * @returns The way.
 */
export function createWay(page: Page, film: Film, example: Example): Way {
  const { root, part, slots } = page;
  const box = part('one');
  const lane = part('lane');
  const shell = part('shell');
  const ring = part('pring');
  const feedParts = [...all(root, '[data-lab],[data-reel]'), part('pnext')];
  const elements = new Map<StopName, HTMLElement>(
    order
      .filter((name) => name !== 'mini')
      .map((name) => [
        name,
        one(root, inPage.includes(name) ? `[data-slot="${name}"]` : `[data-scene="${name}"]`),
      ]),
  );
  const sections = new Map(
    [...elements].map(([name, element]) => [name, element.closest('section') ?? element]),
  );
  let way: number | undefined;
  let rewindFrom = 0;

  const measureStops = (): Stop[] => {
    let last = Number.NEGATIVE_INFINITY;
    const end = elements.get('end')?.getBoundingClientRect();
    // The film goes to its last slot as soon as the slot comes into view, then the page holds it.
    const endAt = end === undefined ? 0 : end.top + end.height * 0.1 - page.height;
    return order.map((name): Stop => {
      let from: number;
      let to: number;
      let shift = 0;
      const rect = elements.get(name)?.getBoundingClientRect();
      if (rect === undefined) {
        from = last + page.stage * 0.45;
        to = Math.max(from, endAt - page.stage * 0.22);
      } else if (name === 'end') {
        from = endAt;
        to = Number.POSITIVE_INFINITY;
      } else if (name === 'chart') {
        from = rect.bottom - page.height + 20;
        to = rect.top - headerHeight - 20;
        if (from > to) from = to = (from + to) / 2;
      } else {
        from = rect.top - headerHeight;
        to = rect.bottom - headerHeight - page.stage;
        shift = from > 0 ? from : Math.min(0, to);
      }
      from = Math.max(from, last);
      to = Math.max(to, from);
      last = to;
      return inPage.includes(name) && rect !== undefined
        ? { name, from, to, shift, rect }
        : { name, from, to, shift };
    });
  };

  /**
   * The last slide goes up and fades before the film moves. The next one comes when it is there.
   *
   * @param stops - The stops.
   * @param current - The place of the stop the film is at, or leaves.
   * @param gone - How far the film has left it.
   */
  const veil = (stops: readonly Stop[], current: number, gone: number) => {
    for (const [index, stop] of stops.entries()) {
      const section = sections.get(stop.name);
      if (section === undefined || inPage.includes(stop.name)) continue;
      const out = index < current ? 1 : index === current ? progress(gone, 0.02, 0.34) : 0;
      const wait = index === current + 1 && gone > 0 ? 1 - progress(gone, 0.84, 0.99) : 0;
      const near = page.hand && index > 0 ? 1 - progress(-stop.from, 0, page.stage * 0.1) : 0;
      const hidden = page.flat ? 0 : Math.max(out, page.hand ? near : wait);
      // The next slide appears where it is going to stop, so its words never cross the film. On
      // a phone nothing moves against the finger: the browser scrolls before the page can answer.
      const shift = page.hand ? 0 : out > 0 ? -out * 70 : -Math.max(0, stop.from);
      const opacity = hidden > 0.001 ? (1 - hidden).toFixed(3) : '';
      for (const each of section.children) {
        if (!(each instanceof HTMLElement) || each.classList.contains('ground')) continue;
        const layer = each.classList.contains('under') ? each.firstElementChild : each;
        if (!(layer instanceof HTMLElement) || layer.style.opacity === opacity) continue;
        layer.style.opacity = opacity;
        layer.style.transform = opacity === '' ? '' : `translateY(${shift.toFixed(1)}px)`;
      }
    }
  };

  const arrive = (name: StopName) => {
    page.stop = name;
    if (name === 'controls' && !page.flat) example.arrive();
    film.leave();
  };

  const finishRewind = () => {
    rewindFrom = 0;
    way = 0;
    page.at.clear();
    page.jump = true;
    window.scrollTo({ top: 0, behavior: 'instant' });
    // The words of the first slide come after the film, not with the jump.
    for (const name of ['live', 'filmshade']) {
      part(name).animate([{ opacity: 0, offset: 0 }], { duration: 800, easing: 'ease-out' });
    }
    requestAnimationFrame(() => root.classList.remove('leaving'));
  };

  const move = (follow: (rate: number) => number): boolean => {
    const { stage, flat, hand } = page;
    const area = root.getBoundingClientRect();
    const full: Slot = { x: 0, y: 0, w: area.width, h: stage };
    const phone = area.width < phoneWidth;
    const miniW = phone ? 156 : 280;
    const miniGap = phone ? 14 : 28;
    slots.set('mini', {
      x: area.width - miniGap - miniW,
      y: stage - miniGap - miniW / 1.95,
      w: miniW,
      h: miniW / 1.95,
      r: 6,
      lift: 1,
    });
    const stops = measureStops();
    const lastPlace = stops.length - 1;

    let want = lastPlace;
    let cut = false;
    let left = 0;
    for (const [index, stop] of stops.entries()) {
      if (stop.to < 0 && index < lastPlace) continue;
      want = index;
      const before = stops[index - 1];
      if (before === undefined || stop.from <= 0) break;
      left = Math.max(before.to, stop.from - stage);
      const rest = before.rect === undefined ? 1 : before.rect.bottom - headerHeight - left;
      // Nothing of the last slot is on the screen any more: the film waits in the next one.
      cut = rest < 0;
      if (cut) want = left > 0 ? index - 1 : index;
      else want = index - 1 + progress(0, left, Math.max(stop.from, left + 1));
      break;
    }
    let turn = 0;
    if (rewindFrom > 0) {
      const time = performance.now() - rewindFrom;
      if (time >= rewindTime) {
        finishRewind();
        return true;
      }
      want = way = lastPlace;
      turn = ease(progress(time, rewindFade, rewindTime));
    }
    if (flat) want = page.height > 1800 ? 0 : Math.round(want);
    if (cut && !flat && way !== undefined && Math.abs(want - way) > 0.3) {
      box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
    }
    if (way === undefined || page.jump || flat || cut || Math.abs(want - way) > 1.2) way = want;
    way += (want - way) * follow(0.22);
    if (Math.abs(want - way) < 0.0015) way = want;

    const index = Math.min(Math.floor(way), lastPlace);
    const here = stops[index];
    const next = stops[index + 1];
    if (here === undefined) return false;
    const k = turn > 0 ? turn : ease(way - index);

    /**
     * The film's box at a stop: where it is now, or where it is when the film leaves or arrives.
     *
     * @param stop - The stop.
     * @param side - The film rests in it, leaves it, or arrives at it.
     * @returns The box.
     */
    const boxAt = (stop: Stop, side: 'rests' | 'leaves' | 'arrives'): Slot => {
      const { rect } = stop;
      if (rect !== undefined) {
        const later =
          side === 'rests' ? 0 : side === 'leaves' ? Math.min(left, 0) : Math.max(stop.from, 0);
        return {
          x: rect.left - area.left,
          y: rect.top - headerHeight - later,
          w: rect.width,
          h: rect.height,
        };
      }
      const slot = slots.get(stop.name) ?? full;
      if (side === 'rests') return { ...slot, y: slot.y + stop.shift };
      return side === 'leaves' ? { ...slot, y: slot.y + Math.min(0, stop.to - left) } : slot;
    };
    const A = boxAt(here, k > 0 && turn === 0 ? 'leaves' : 'rests');
    const B = turn > 0 ? full : k > 0 && next !== undefined ? boxAt(next, 'arrives') : undefined;
    veil(stops, index, way - index);

    const now = (key: keyof Slot, rest = 0) => {
      const a = A[key] ?? rest;
      return B === undefined ? a : mix(a, B[key] ?? rest, k);
    };
    const w = now('w');
    // The phone's browser hid its bar: a film that fills the slide fills the freed strip too.
    const fills =
      page.more > 0 &&
      B === undefined &&
      here.rect === undefined &&
      w >= area.width - 1 &&
      now('h') >= stage - 1;
    const h = now('h') + (fills ? page.more : 0);
    const x = now('x') + w / 2;
    const arc = B === undefined ? 0 : Math.sin(k * Math.PI);
    // In a slot of the page itself, the film is part of the page and scrolls with it.
    const docked = B === undefined && here.rect !== undefined;
    const y = docked ? h / 2 : now('y') + h / 2;
    const middle = docked ? h / 2 : stage / 2;

    // One phone from the reels to the remote: this frame, in front of the film, holds it from the
    // moment it leaves the reels. The slide of the Chromecast draws the phone when the film lifts.
    const casts = here.name === 'tv' && B === undefined && page.phone.notch > 0;
    const keepsPhone = turn === 0 && !flat && ((here.name === 'play' && k > 0) || casts);
    shell.style.visibility = keepsPhone ? 'visible' : 'hidden';
    if (keepsPhone) {
      ring.style.visibility = 'hidden';
      if (k > 0) {
        const rest = 1 - progress(k, 0, 0.003);
        for (const each of feedParts) {
          const opacity = Math.min(rest, Number(each.style.opacity) || 0);
          each.style.opacity = opacity.toFixed(3);
          if (opacity < 0.01) each.style.visibility = 'hidden';
        }
      }
      const at = casts ? { ...page.phone, y: page.phone.y + here.shift } : undefined;
      place(shell, at?.x ?? now('x'), at?.y ?? now('y'), at?.w ?? now('w'), at?.h ?? now('h'));
      shell.style.borderRadius = `${at?.r ?? now('r')}px`;
      shell.style.opacity = casts ? page.phone.notch.toFixed(3) : '1';
      shell.classList.toggle('open', casts && page.phone.notch < 1);
    }

    // In the corner, and on its way there and back, the film is in front of the page.
    const inFront = (here.name === 'chart' && k > 0) || here.name === 'mini' || turn > 0;
    lane.style.zIndex = inFront ? '15' : '-1';
    lane.style.position = docked ? 'absolute' : 'sticky';
    lane.style.top = docked
      ? `${((here.rect?.top ?? 0) - area.top).toFixed(2)}px`
      : `${headerHeight}px`;

    const { style } = box;
    style.width = `${w.toFixed(2)}px`;
    style.height = `${h.toFixed(2)}px`;
    style.top = `${middle}px`;
    style.margin = `${(-h / 2).toFixed(2)}px 0 0 ${(-w / 2).toFixed(2)}px`;
    const sideways = B === undefined || turn > 0 ? 0 : B.x - A.x;
    const swing = Math.abs(sideways) > 60 ? Math.sign(sideways) * 6 * arc : 0;
    style.transform = `perspective(1500px) translate3d(${(x - area.width / 2).toFixed(2)}px,${(y - middle).toFixed(2)}px,0) rotateX(${now('rx').toFixed(2)}deg) rotateY(${(now('ry') + swing).toFixed(2)}deg) rotateZ(${now('rz').toFixed(2)}deg)`;
    if (index > 0) part('filmshade').style.opacity = '0';
    style.borderRadius = `${now('r').toFixed(1)}px`;
    const lift = now('lift');
    style.boxShadow =
      arc > 0.01 || lift > 0
        ? `0 ${mix(30, 12, lift).toFixed(0)}px ${mix(80, 36, lift).toFixed(0)}px rgba(0,0,0,${Math.max(arc * 0.5, lift * 0.55).toFixed(2)})`
        : 'none';
    style.setProperty('--op', `${now('op', 50).toFixed(1)}%`);
    // A blur of a moving video costs a phone too much.
    const blur = hand ? 0 : now('blur');
    const dark = now('dark');
    style.filter =
      blur > 0.05 || dark > 0.01
        ? `brightness(${(1 - dark).toFixed(2)}) blur(${blur.toFixed(1)}px)`
        : 'none';

    const stop = stops[clamp(Math.round(way), 0, lastPlace)]?.name ?? 'box';
    if (stop !== page.stop) arrive(stop);
    film.play(stop === 'play' && !flat ? 'clips' : 'film');
    film.dress(Math.abs(way - Math.round(way)) <= 0.06);
    return way !== want || rewindFrom > 0;
  };

  return {
    move,
    rewind() {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      if (page.flat) {
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      }
      film.leave();
      root.classList.add('leaving');
      rewindFrom = performance.now();
      page.tick();
    },
  };
}
