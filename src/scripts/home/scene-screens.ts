/** The slide of the screens: one frame that turns from a browser into a phone, then into a TV. */
import { ease, mix, progress } from './math.ts';
import type { Page } from './page.ts';
import { all, px, showSteps } from './page.ts';

/** The frame of one device. */
interface Device {
  readonly w: number;
  readonly h: number;
  /** The height of the browser's bar. */
  readonly bar: number;
  readonly radius: number;
}

/**
 * Makes the slide.
 *
 * @param page - The page.
 * @param scene - The slide's element.
 * @returns The function that draws it at a scroll position.
 */
export function screensScene(page: Page, scene: HTMLElement) {
  const { part } = page;
  const texts = all(scene, '[data-scr]');

  return (u: number): void => {
    const W = scene.clientWidth;
    const H = page.stage;
    const small = W < 720;
    const toPhone = ease(progress(u, 0.6, 1.1));
    const toTv = ease(progress(u, 1.6, 2.1));
    const room = small ? W - 40 : W * 0.56;
    const tall = small ? H * 0.5 : H * 0.76;
    const browserW = Math.min(room, tall * 1.5);
    const tvW = Math.min(room, tall * 1.62);
    const browser: Device = { w: browserW, h: browserW / 1.6, bar: 34, radius: 8 };
    const phone: Device = { w: tall * 0.49, h: tall, bar: 0, radius: 38 };
    const tv: Device = { w: tvW, h: tvW / 1.78, bar: 0, radius: 6 };
    const now = (key: keyof Device) => mix(mix(browser[key], phone[key], toPhone), tv[key], toTv);
    const w = now('w');
    const h = now('h');
    const bar = now('bar');
    const x = small ? W / 2 : W * 0.345;
    const y = small ? H * 0.71 : H * 0.5;
    const edge = mix(mix(4, 11, toPhone), 9, toTv);
    const turn = Math.sin(toPhone * Math.PI) * -7 + Math.sin(toTv * Math.PI) * 7;
    const radius = Math.max(0, now('radius') - edge);

    const frame = part('dev').style;
    frame.width = px(w);
    frame.height = px(h);
    frame.left = px(x - w / 2);
    frame.top = px(y - h / 2);
    frame.borderRadius = px(now('radius'));
    frame.transform = `rotate(${turn.toFixed(2)}deg)`;
    const screen = part('devfilm').style;
    screen.left = screen.right = screen.bottom = px(edge);
    screen.top = px(edge + bar);
    screen.borderRadius = px(radius);

    const angle = (turn * Math.PI) / 180;
    const filmW = w - edge * 2;
    const filmH = h - edge * 2 - bar;
    page.slots.set('screens', {
      x: x - (bar / 2) * Math.sin(angle) - filmW / 2,
      y: y + (bar / 2) * Math.cos(angle) - filmH / 2,
      w: filmW,
      h: filmH,
      r: radius,
      rz: turn,
    });

    part('devbar').style.opacity = (1 - progress(toPhone, 0, 0.5)).toFixed(3);
    const stand = part('stand').style;
    stand.width = px(w * 0.7);
    stand.height = px(H * 0.055);
    stand.left = px(x - w * 0.35);
    stand.top = px(y + h / 2 - 1);
    stand.opacity = progress(toTv, 0.8, 1).toFixed(3);
    const text = part('scrtext').style;
    text.top = px(small ? H * 0.04 : H * 0.3);
    text.left = px(small ? 20 : W * 0.665);
    showSteps(texts, u, [0.85, 1.85]);
  };
}
