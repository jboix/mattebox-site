/** The slide of the playlist, which then turns into a feed of reels on a phone. */
import type { Film } from './film.ts';
import { clamp, ease, mix, progress } from './math.ts';
import type { Page, Slot } from './page.ts';
import {
  all,
  carry,
  child,
  fade,
  hintRoom,
  one,
  phoneWidth,
  px,
  showSteps,
  write,
} from './page.ts';

/** The space between two reels. */
const reelGap = 30;

/** Where the playlist has become a feed. */
export const feedStart = 1.45;

/**
 * Where the phone is at the end of the reels, and at the start of the slide of the Chromecast.
 *
 * @param page - The page.
 * @param W - The slide's width.
 * @param small - The slide has its layout for a phone.
 * @returns The phone's box.
 */
export function phoneBox(page: Page, W: number, small: boolean): Slot {
  const text = page.part('ptext');
  const under = text.offsetTop + child(text, 1).offsetHeight;
  const h = small ? page.tall - under - 104 - hintRoom : page.tall * 0.76;
  const w = (h * 9) / 18.5;
  return {
    x: small ? (W - w) / 2 : W * 0.66 - w / 2,
    y: small ? under + 28 : page.tall * 0.45 - h / 2,
    w,
    h,
  };
}

/**
 * The height of the playlist that ends with a whole row.
 *
 * @param list - The place of the playlist.
 * @param room - The height there is.
 * @returns The height, at most the room.
 */
function wholeRows(list: HTMLElement, room: number): number {
  const element = list.firstElementChild;
  const rows = element?.shadowRoot?.querySelector('[part~="list"]');
  const row = rows?.firstElementChild?.getBoundingClientRect().height ?? 0;
  if (element === null || rows === null || rows === undefined || row === 0) return room;
  const edge = Number.parseFloat(getComputedStyle(rows).paddingTop) || 0;
  const head = rows.getBoundingClientRect().top - element.getBoundingClientRect().top + edge;
  const count = Math.min(rows.childElementCount, Math.max(1, Math.floor((room - head) / row)));
  return Math.min(room, head + count * row + (count === rows.childElementCount ? edge : 0));
}

/**
 * Makes the slide.
 *
 * @param page - The page.
 * @param scene - The slide's element.
 * @param film - The film, which plays the clips here.
 * @returns The function that draws it at a scroll position.
 */
export function reelsScene(page: Page, scene: HTMLElement, film: Film) {
  const { part } = page;
  const texts = all(scene, '[data-step]');
  const reels = all(scene, '[data-reel]');
  const labels = all(scene, '[data-lab]');
  const first = one(scene, '[data-step="0"]');
  const second = one(scene, '[data-step="1"]');
  const text = part('ptext');
  const next = part('pnext');
  const parts = [...child(next, 0).children] as HTMLElement[];

  return (u: number): void => {
    const W = scene.clientWidth;
    const H = page.tall;
    const small = W < phoneWidth;
    const pad = text.offsetLeft;
    const toPhone = ease(progress(u, feedStart, 2));

    // The video beside its list, then the phone.
    const listW = small ? W - 2 * pad : clamp(W * 0.24, 260, 380);
    const top = text.offsetTop + first.offsetHeight + (small ? 18 : 30);
    const columnW = clamp(W * 0.25, 260, 380);
    const roomW = W - 2 * pad - listW - 14;
    const beside = !small && H < 264 + roomW / 2.05;
    first.classList.toggle('beside', beside);
    let x = small ? 0 : pad;
    let y = top;
    let w = small ? W : roomW;
    let h = small
      ? Math.min(W * 0.5625, Math.max(150, H - top - 256))
      : Math.min(H - top - 34, roomW / 1.95);
    if (beside) {
      w = Math.min(W - 2 * pad - columnW - 28, (H - 56) * 1.95);
      h = w / 1.95;
      y = (H - h) / 2;
      x = pad;
    }
    const column = x + w + 28;
    first.style.left = beside ? px(column - pad) : '0';
    first.style.width = beside ? px(W - pad - column) : '100%';
    first.style.top = beside ? px(y - text.offsetTop) : '0';

    const phone = phoneBox(page, W, small);
    const radius = mix(small ? 0 : 4, phone.w * 0.12, toPhone);
    const reel = u < 2.45 ? 0 : u < 3.25 ? 1 : 2;
    const swiped = ease(progress(u, 2.4, 2.75)) + ease(progress(u, 3.2, 3.55));
    film.follow(u, reel);
    const clip = film.clipOf(u >= feedStart ? reel : undefined);
    const focus = mix(50, clip.focus, toPhone);
    page.reelFocus = clip.focus;
    page.slots.set('play', {
      x: mix(x, phone.x, toPhone),
      y: mix(y, phone.y, toPhone) + (toPhone >= 1 ? (reel - swiped) * (phone.h + reelGap) : 0),
      w: mix(w, phone.w, toPhone),
      h: mix(h, phone.h, toPhone),
      r: radius,
      op: focus,
    });
    film.poster(page.stop === 'play' ? clip : undefined, toPhone > 0.02);

    // The feed: the reel before and the reels after, dimmed outside the phone.
    for (const [index, back] of reels.entries()) {
      const label = labels[index];
      if (label === undefined) continue;
      const offset = index - swiped;
      const away = Math.min(Math.abs(offset), 1);
      const shown = progress(toPhone, 0.6, 1) * (small && offset < 0 ? 1 - away : 1);
      const content = film.clipOf(index);
      const place = phone.y + offset * (phone.h + reelGap);
      carry(back, phone.x, place, phone.w, phone.h);
      carry(label, phone.x, place, phone.w, phone.h);
      back.style.borderRadius = label.style.borderRadius = px(radius);
      back.style.backgroundImage = `url(${film.pictureOf(content)})`;
      back.style.backgroundPosition = `${content.focus}% 50%`;
      child(back, 0).style.opacity = (away * 0.55).toFixed(3);
      fade(back, shown);
      fade(label, shown * (1 - away));
      write(one(label, 'strong'), content.name);
    }
    const ring = part('pring');
    carry(ring, phone.x, phone.y, phone.w, phone.h);
    ring.style.borderRadius = px(phone.w * 0.12);
    fade(ring, progress(toPhone, 0.75, 1));

    // What the engine already has of the next reel.
    const loaded =
      reel === 0
        ? progress(u, 2, 2.36)
        : reel === 1
          ? progress(u, 2.78, 3.14)
          : progress(u, 3.58, 3.86);
    carry(
      next,
      phone.x + phone.w * 0.09,
      phone.y + (reel + 1 - swiped) * (phone.h + reelGap) + 18,
      phone.w * 0.82,
      40,
    );
    fade(next, progress(toPhone, 0.8, 1) * (1 - Math.min(1, Math.abs(reel - swiped) * 5)));
    for (const [index, segment] of parts.entries()) {
      const done = progress(loaded, index / parts.length, (index + 1) / parts.length);
      segment.style.setProperty('--p', done.toFixed(3));
    }
    write(child(next, 1), loaded >= 1 ? 'Ready' : 'Preloading');

    const list = part('plist');
    const listY = small ? y + h + 12 : y;
    const under = beside ? first.offsetHeight + 18 : 0;
    carry(
      list,
      small ? pad : (beside ? column : x + w + 14) + toPhone * 120,
      listY + under + (small ? toPhone * 80 : 0),
      beside ? W - pad - column : listW,
      small ? wholeRows(list, H - listY - 8 - hintRoom) : h - under,
    );
    fade(list, 1 - progress(toPhone, 0, 0.45));
    showSteps(texts, u - 0.75, [0.9]);
    // The text of the reels waits until the film has left its place.
    if (u < 2.15) fade(second, progress(u, 1.85, 2.03));
  };
}
