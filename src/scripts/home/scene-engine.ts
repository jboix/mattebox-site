/** The slide of the engine: a plot of the film's segments while the network changes. */
import { gapSegment, levels, lostSegment, networkLine, segments } from '../../data/home.ts';
import { clamp, easeOut, progress } from './math.ts';
import type { Page } from './page.ts';
import { all, child, frameOf, hintRoom, one, px, showSteps, write } from './page.ts';

/** The width of one segment, in percent of the plot. */
const slot = 100 / segments.length;

/**
 * The network's speed as a path over the plot.
 *
 * @returns The path's data, in a box of 1400 by 100.
 */
function networkPath(): string {
  const points = networkLine.map((value, index) => [index * 100 + 50, 100 - value * 100] as const);
  const first = points[0]?.[1] ?? 0;
  const last = points.at(-1)?.[1] ?? 0;
  return `M0 ${first}${points.map(([x, y]) => `L${x} ${y}`).join('')}L1400 ${last}`;
}

/**
 * Makes the slide.
 *
 * @param page - The page.
 * @param scene - The slide's element.
 * @returns The function that draws it at a scroll position.
 */
export function engineScene(page: Page, scene: HTMLElement) {
  const { part } = page;
  const bars = all(scene, '[data-seg]');
  const pins = all(scene, '[data-pin]');
  const texts = all(scene, '[data-step]');
  const figure = (name: string) => one(scene, `[data-e="${name}"]`);
  const line = part('line');
  line.setAttribute('d', networkPath());
  const lostAt = segments[lostSegment]?.at ?? 0;
  const gapAt = segments[gapSegment]?.at ?? 0;

  return (u: number): void => {
    const { W, H, small, pad } = frameOf(page, scene);
    const filmH = small ? 58 : clamp(H * 0.22, 110, 190);
    const filmW = small ? 92 : filmH * 1.95;
    const filmY = small ? H * 0.35 : clamp(H * 0.05, 18, 44);
    const stats = part('estats').style;
    stats.left = small ? '20px' : 'auto';
    stats.right = small ? 'auto' : px(pad);
    stats.top = px(small ? filmY : filmY + filmH + 12);
    if (small) stats.gap = '0px';
    const plot = part('plot').style;
    plot.left = px(pad + (small ? 44 : 62));
    plot.bottom = small ? px(16 + hintRoom) : '84px';
    // The network's line rises a quarter over the plot. In a low window it stays under the figures.
    const under = (H - 84 - (filmY + filmH + 78)) / 1.25;
    plot.height = px(small ? H * 0.38 - hintRoom / 2 : Math.min(H * 0.44, under));
    const text = part('etext').style;
    text.left = px(small ? 20 : pad + filmW + 36);
    text.right = px(pad);

    let last = 0;
    for (const [index, bar] of bars.entries()) {
      const segment = segments[index];
      if (segment === undefined) continue;
      const wait = index === lostSegment ? 0.45 : 0;
      const come = easeOut(progress(u, segment.at + wait, segment.at + wait + (wait ? 0.35 : 0.3)));
      if (come > 0) last = index;
      bar.style.height = `${(levels[segment.level]?.[1] ?? 1) * 100 * come}%`;
      // A narrow bar shows a full-height slice of its picture, a wide one the picture itself.
      const sliceH = H * 0.38;
      const sliceW = sliceH * 0.64;
      for (const layer of [child(bar, 0).style, child(bar, 1).style]) {
        layer.aspectRatio = small ? 'auto' : '192 / 270';
        layer.height = small ? px(sliceH) : 'auto';
        layer.backgroundSize = small ? `${px(sliceW * 20)} ${px(sliceH)}` : '2000% auto';
        layer.backgroundPosition = small
          ? `${px(-(index + 3.5) * sliceW + 8)} 0`
          : `${(((index + 3) * 100) / 19).toFixed(3)}% 30%`;
      }
    }

    // The film plays above the plot. It loses detail where the plot does.
    const poor = (segments[last]?.level ?? 0) > 1;
    page.slots.set('engine', {
      x: small ? W - pad - filmW : pad,
      y: filmY,
      w: filmW,
      h: filmH,
      blur: poor ? (small ? 1 : 2) : 0,
    });

    const saved = progress(u, lostAt + 0.45, lostAt + 0.8);
    const lost = part('lost');
    lost.style.left = `calc(${lostSegment * slot}% + 3px)`;
    lost.style.width = `calc(${slot}% - 6px)`;
    lost.style.height = `${levels[1][1] * 100}%`;
    lost.style.opacity = progress(u, lostAt, lostAt + 0.15).toFixed(3);
    one(lost, 'svg').style.opacity = (1 - saved).toFixed(3);
    const gap = part('gap').style;
    gap.left = `calc(${gapSegment * slot}% + 3px)`;
    gap.width = `calc(${slot * 0.4}% - 4px)`;
    gap.height = '100%';
    gap.opacity = progress(u, gapAt - 0.2, gapAt).toFixed(3);

    // The line grows with the segments.
    const head = segments.reduce(
      (sum, segment, index) =>
        sum + progress(u, segment.at, segments[index + 1]?.at ?? segment.at + 0.25),
      0,
    );
    if (line.parentElement !== null) {
      line.parentElement.style.clipPath = `inset(-40% ${(100 - head * slot).toFixed(2)}% -10% 0)`;
    }
    part('lname').style.opacity = head > 2.5 ? '1' : '0';

    const shown = segments[u >= lostAt && last < lostSegment ? lostSegment : last];
    if (shown !== undefined) {
      write(figure('net'), `${shown.network.toFixed(1)} Mb/s`);
      write(figure('q'), levels[shown.level]?.[0] ?? '');
      write(figure('buf'), `${shown.buffer} s`);
    }
    for (const pin of pins) {
      const at = segments[Number(pin.dataset.pin)]?.at ?? 0;
      pin.style.opacity = progress(u, at - 0.1, at + 0.15).toFixed(3);
    }
    showSteps(texts, u, [0.6, 1.5, 2.75, 3.6]);
  };
}
