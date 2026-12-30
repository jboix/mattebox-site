/**
 * The slide of the connectors and the trackers: three sources build the player, then its seek
 * bar opens into the graph of a session.
 */
import { clamp, ease, mix, progress } from './math.ts';
import type { Page } from './page.ts';
import { all, frameOf, hintRoom, one, place, px, showSteps } from './page.ts';

/** Where each source starts to answer. */
const answers = [0.1, 0.45, 0.8] as const;

/** Where each event of the session is on the graph, from 0 to 1. */
const events = [0, 0.36, 0.54, 1] as const;

/**
 * Makes the slide.
 *
 * @param page - The page.
 * @param scene - The slide's element.
 * @returns The function that draws it at a scroll position.
 */
export function connectScene(page: Page, scene: HTMLElement) {
  const { part } = page;
  const texts = all(scene, '[data-step]');
  const sources = all(scene, '[data-src]');
  const wires = [...scene.querySelectorAll<SVGGElement>('[data-cable]')];
  const lights = all(scene, '.rack > div');
  const marks = all(scene, '[data-ev]');
  const first = one(scene, '[data-step="0"]');
  const second = one(scene, '[data-step="1"]');
  const column = first.parentElement ?? scene;

  return (u: number): void => {
    const { W, H, small, pad, room } = frameOf(page, scene);
    const seen = small ? texts : [first];
    const under = column.offsetTop + Math.max(...seen.map((text) => text.offsetHeight));
    const toGraph = ease(progress(u, 1.45, 2));
    const top = under + (small ? 30 : clamp(H * 0.06, 36, 60));
    const tall = H - top - (small ? 8 + hintRoom : clamp(H * 0.05, 14, 48));
    const between = small ? 8 : 14;
    const gap = small ? 58 : clamp(W * 0.075, 76, 120);
    const narrowest = clamp(room * 0.26, 220, 340);
    // In a low window the text goes beside the player.
    const beside = !small && H < 264 + (room - narrowest - gap) / 2.05;
    first.classList.toggle('beside', beside);

    const smallH = clamp(tall * 0.31, 96, 146);
    const h1 = small
      ? Math.min(room / 1.95, tall - smallH - gap)
      : Math.min(beside ? H - 56 : tall, (room - narrowest - gap) / 1.95);
    const w1 = h1 * 1.95;
    const x1 = small ? W / 2 - w1 / 2 : pad;
    const y1 = small ? top + smallH + gap : beside ? (H - h1) / 2 : top + (tall - h1) / 2;
    const sourceX = x1 + w1 + gap;
    const sourceW = small ? (room - between * 2) / 3 : Math.min(W - pad - sourceX, 440);
    first.style.left = beside ? px(sourceX - pad) : '0';
    first.style.top = beside ? px(y1 - column.offsetTop) : '0';
    first.style.width = beside ? px(sourceW) : '';
    const sourceY = beside ? y1 + first.offsetHeight + 20 : y1;
    const sourceH = small ? smallH : (y1 + h1 - sourceY - between * 2) / 3;

    const w2 = small ? Math.min(room, tall * 0.42 * 1.95) : Math.min(room * 0.45, H * 0.4 * 1.95);
    const h2 = w2 / 1.95;
    const x2 = small ? W / 2 - w2 / 2 : pad;
    const y2 = small ? top : clamp(H * 0.06, 20, 52);
    const x = mix(x1, x2, toGraph);
    const y = mix(y1, y2, toGraph);
    const w = mix(w1, w2, toGraph);
    const h = mix(h1, h2, toGraph);
    place(part('cplay'), x, y, w, h);
    place(part('cback'), x, y, w, h);

    const arrived = answers.map((at) => ease(progress(u, at, at + 0.5)));
    const gone = progress(toGraph, 0, 0.4);
    for (const [index, source] of sources.entries()) {
      const t = arrived[index] ?? 0;
      const left = small ? pad + index * (sourceW + between) : sourceX;
      const above = small ? top : sourceY + index * (sourceH + between);
      const lit = mix(0.5, 1, progress(t, 0.05, 0.3)).toFixed(2);
      place(source, left, above - gone * 40, sourceW, sourceH);
      source.style.opacity = (1 - gone).toFixed(3);
      source.style.visibility = gone >= 1 ? 'hidden' : 'visible';
      source.style.filter = `brightness(${lit}) saturate(${lit})`;
      // Dashed until the source has answered, as between the formats and the engine.
      const wire = wires[index];
      const [waiting, done] = wire === undefined ? [] : [...wire.querySelectorAll('line')];
      if (wire === undefined || waiting === undefined || done === undefined) continue;
      const length = small ? y1 - above - sourceH : gap;
      wire.setAttribute(
        'transform',
        small
          ? `translate(${left + sourceW / 2} ${above + sourceH}) rotate(90)`
          : `translate(${left} ${above + sourceH / 2}) rotate(180)`,
      );
      waiting.setAttribute('x1', String(length * t));
      waiting.setAttribute('x2', String(length));
      waiting.style.opacity = t < 1 ? '1' : '0';
      done.setAttribute('x2', String(length * t));
      done.style.opacity = t > 0 ? '1' : '0';
      wire.style.opacity = (1 - progress(toGraph, 0, 0.15)).toFixed(3);
    }
    const [cms = 0, dam = 0] = arrived;
    for (const [index, light] of lights.entries()) {
      light.classList.toggle('on', cms > 0.1 + index * 0.22);
    }

    const named = progress(cms, 0.85, 1);
    const pictured = progress(dam, 0.8, 1);
    const open = progress(u, 1.22, 1.4);
    part('ctitle').style.opacity = (named * (1 - progress(toGraph, 0, 0.3))).toFixed(3);
    part('cpics').style.opacity = pictured.toFixed(3);
    page.slots.set('connect', {
      x,
      y,
      w,
      h,
      dark: mix(mix(0.92, 0.72, pictured), 0, open),
      blur: (1 - open) * 8,
    });
    const lock = part('clock').style;
    lock.opacity = (1 - open).toFixed(3);
    lock.transform = `translate(-50%, -50%) scale(${(1 + open * 0.5).toFixed(3)})`;

    // The seek bar of the player becomes the time line of the graph.
    const graphY = small ? top + h2 + 34 : Math.max(y2 + h2 + 34, H * 0.52);
    const graphH = H - graphY - (small ? 52 + hintRoom : 74);
    const margin = w * 0.04;
    const bar = part('cbar');
    place(
      bar,
      mix(x + margin, pad, toGraph),
      mix(y + h - margin - 5, graphY + graphH, toGraph),
      mix(w - margin * 2, room, toGraph),
      5,
    );
    bar.style.opacity = named.toFixed(3);
    bar.style.gap = px(mix(4, 2, toGraph));
    const graph = part('cgraph');
    const played = progress(u, 2, 3.3);
    place(graph, pad, graphY, room, graphH);
    graph.style.opacity = progress(u, 1.9, 2.05).toFixed(3);
    one(graph, 'svg').style.clipPath = `inset(-5% ${(100 - played * 100).toFixed(2)}% -5% 0)`;
    const hand = part('chand').style;
    hand.left = `${(played * 100).toFixed(2)}%`;
    hand.opacity = played >= 1 ? '0' : '1';
    for (const [index, mark] of marks.entries()) {
      mark.style.opacity = u > 2 && played >= (events[index] ?? 0) ? '1' : '0';
    }
    second.style.left = small ? '0' : px(w2 + 44);
    showSteps(texts, u, [1.7]);
  };
}
