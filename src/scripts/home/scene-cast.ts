/** The slide of the Chromecast: the film goes from the phone to the TV, then the TV is a page. */
import { clamp, ease, mix, progress } from './math.ts';
import type { Page } from './page.ts';
import { all, frameOf, hintRoom, one, place, px, showSteps } from './page.ts';
import { phoneBox } from './scene-reels.ts';

/** When the film leaves the phone. Before it, a finger presses the cast button. */
const takeOff = 0.52;

/** The rim of the phone of the reels, in pixels. */
const reelRim = 8;

/**
 * Makes the slide.
 *
 * @param page - The page.
 * @param scene - The slide's element.
 * @returns The function that draws it at a scroll position.
 */
export function castScene(page: Page, scene: HTMLElement) {
  const { part } = page;
  const texts = all(scene, '[data-step]');
  const button = part('tvcast');
  const icon = one(button, 'svg');
  const finger = one(button, '[data-finger]').style;
  const ripple = one(button, '[data-ripple]').style;
  const waves = all(button, '[data-wave]');

  return (u: number): void => {
    const { W, H, small, pad, room } = frameOf(page, scene);
    const text = part('tvtext');
    text.style.top = px(small ? clamp(page.height * 0.05, 16, 52) : H * 0.2);
    const under = text.offsetTop + Math.max(...texts.map((each) => each.offsetHeight));
    const top = small ? Math.max(under + 14, H * 0.33) : clamp(H * 0.075, 36, 70);
    // On a phone the remote shows down to its seek bar, also under the browser window at the end.
    const smallRemote = Math.min(W * 0.78, 330);
    const remoteTop = smallRemote * 0.45 + 62 + hintRoom;
    const tvW = small
      ? Math.min(W - 16, Math.max(W * 0.62, (H - top - remoteTop) * 1.78))
      : Math.min(room * 0.66, (H - top - 190) * 1.78);
    const tvH = tvW / 1.78;
    const tvX = small ? (W - tvW) / 2 : W - pad - tvW;
    text.style.right = small ? '20px' : px(W - tvX + 36);

    // At the end the TV turns into a browser window.
    const web = ease(progress(u, 3.2, 3.7));
    const edge = mix(small ? 5 : 9, 2, web);
    const bar = 40 * web;
    const on = progress(u, 1.01, 1.14);
    const set = part('tvset');
    place(set, tvX, top, tvW, tvH + bar * 0.6);
    set.style.borderRadius = px(mix(5, 9, web));
    set.style.opacity = progress(u, 0.25, 0.5).toFixed(3);
    const screenW = tvW - edge * 2;
    const screenH = tvH + bar * 0.6 - edge * 2 - bar;
    place(part('tvfilm'), edge, edge + bar, screenW, screenH);
    part('tvbar').style.opacity = web.toFixed(3);
    part('tvidle').style.opacity = (1 - on).toFixed(3);
    const stand = part('tvstand');
    place(
      stand,
      tvX + tvW * (small ? 0.02 : 0.1),
      top + tvH,
      tvW * (small ? 0.96 : 0.8),
      Math.max(30, H * 0.06),
    );
    stand.style.opacity = (progress(u, 0.3, 0.6) * (1 - web)).toFixed(3);
    const glow = part('glow');
    place(glow, tvX - tvW * 0.2, top - tvH * 0.3, tvW * 1.4, tvH * 1.6);
    glow.style.opacity = (on * (1 - web)).toFixed(3);

    // The phone drops under the TV and becomes the remote.
    const start = phoneBox(page, W, small);
    const drop = ease(progress(u, takeOff, 1.05));
    const remoteW = small ? smallRemote : Math.min(tvW * 0.5, 430);
    const phoneW = mix(start.w + reelRim * 2, remoteW, drop);
    const rim = mix(reelRim, remoteW * 0.03, drop);
    const phoneX = mix(start.x - reelRim, tvX + tvW / 2 - remoteW / 2, drop);
    const phoneY = mix(start.y - reelRim, top + tvH + 22, drop) + bar * 0.6;
    const phoneH = mix(start.h + reelRim * 2, remoteW * 2.06, drop);
    const corner = mix(start.w * 0.12, remoteW * mix(0.125, 0.03, web), drop);
    const phone = part('ph');
    place(phone, phoneX, phoneY, phoneW, phoneH);
    phone.style.padding = px(rim);
    phone.style.borderRadius = px(corner + rim);
    part('phs').style.borderRadius = px(corner);
    // Until the film leaves, the phone of the reels is the one on the screen. This one has its
    // exact shape when it takes over, and the notch in front of the film fades as the film lifts.
    phone.style.visibility = u >= takeOff || page.flat ? 'visible' : 'hidden';
    page.phone = {
      x: phoneX + rim,
      y: phoneY + rim,
      w: phoneW - rim * 2,
      h: phoneH - rim * 2,
      r: corner,
      notch: 1 - progress(u, takeOff, takeOff + 0.1),
    };
    part('pi').style.opacity = (1 - web).toFixed(3);
    const remote = part('pb').style;
    remote.opacity = progress(u, 0.6, 0.9).toFixed(3);
    // Without the notch the remote needs less room at its top.
    remote.paddingTop = `${mix(15, 7.5, web).toFixed(2)}cqw`;

    // The film itself leaves the phone and lands on the TV.
    const fly = ease(progress(u, takeOff, 1.08));
    const arc = Math.sin(fly * Math.PI);
    const screenX = tvX + edge;
    const screenY = top + edge + bar;
    page.slots.set('tv', {
      x: mix(start.x, screenX, fly),
      y: mix(start.y, screenY, fly) - arc * H * 0.05,
      w: mix(start.w, screenW, fly),
      h: mix(start.h, screenH, fly),
      ry: arc * -16,
      r: mix(start.w * 0.12, 0, fly),
      op: mix(page.reelFocus, 50, fly),
    });
    place(part('tvtop'), screenX, screenY, screenW, screenH);
    // The finger comes, presses the button, and the button connects: its waves light one by one.
    place(button, start.x, start.y, start.w, start.h);
    button.style.opacity = (1 - progress(u, takeOff, takeOff + 0.08)).toFixed(3);
    const come = ease(progress(u, 0.06, 0.18));
    const press = progress(u, 0.18, 0.22) - progress(u, 0.24, 0.3);
    finger.opacity = (come * (1 - progress(u, 0.28, 0.36))).toFixed(3);
    finger.transform = `translate(${mix(-90, 0, come).toFixed(1)}%, ${mix(260, 0, come).toFixed(1)}%) scale(${mix(1, 0.78, press).toFixed(3)})`;
    icon.style.transform = `scale(${mix(1, 0.8, press).toFixed(3)})`;
    const spread = progress(u, 0.22, 0.36);
    ripple.opacity = (spread > 0 ? (1 - spread) * 0.9 : 0).toFixed(3);
    ripple.transform = `scale(${mix(0.5, 2.1, spread).toFixed(3)})`;
    for (const [index, wave] of waves.entries()) {
      const lit = progress(u, 0.27 + index * 0.06, 0.32 + index * 0.06);
      const rest = index === waves.length - 1 ? 0 : 1 - 0.75 * progress(u, 0.21, 0.23);
      wave.style.opacity = Math.max(rest, lit).toFixed(3);
    }
    part('tvlogo').style.opacity = progress(u, 2.1, 2.25).toFixed(3);
    showSteps(texts, u, [1.75, 3.2]);
  };
}
