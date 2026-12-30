/** The first slide: the film, the two formats around the engine, and the player as a stack. */

import { clamp, ease, easeOut, mix, progress } from './math.ts';
import type { Page, Protocol } from './page.ts';
import { all, child, fade, frameOf, place, px, write } from './page.ts';

/** The scroll distance between two parts of the stack. */
const partStep = 0.46;

/** Where the first part of the stack comes. */
const stackStart = 3.55;

/** On a phone the two formats, the engine and the film stand under the words, one after the other. */
const phoneFormat = 48;
const phoneEngine = 70;
/** The line under the film, with the space around it. */
const phoneCaption = 52;

/**
 * The places of the formats, the engine and the film on a phone, from where the words end. The
 * film takes the height that is left.
 *
 * @param under - The bottom of the words.
 * @param H - The height of the slide.
 * @param room - The width between the margins.
 * @returns The top of the formats, the space between two parts, and the height of the film.
 */
function phoneColumn(under: number, H: number, room: number) {
  const free = H - under - 20 - phoneFormat - phoneEngine - phoneCaption;
  const filmH = clamp(free - 36, 70, room / 1.95);
  const between = clamp((free - filmH) / 2, 18, 36);
  const over = Math.max(0, free - filmH - between * 2);
  return { top: under + 20 + over * 0.4, between, filmH };
}

/**
 * Makes the first slide.
 *
 * @param page - The page.
 * @param choose - Changes the format of the film.
 * @returns The function that draws the slide at a scroll position.
 */
export function boxScene(page: Page, choose: (protocol: Protocol) => void) {
  const { root, part } = page;
  const stage = part('stage');
  const plates = all(root, '[data-plate]');
  const wires = [...root.querySelectorAll<SVGPathElement>('[data-w]')];
  const count = plates.length;
  const stackEnd = stackStart + 0.45 + (count - 1) * partStep;
  let side: boolean | undefined;

  return (u: number): void => {
    const { W, H, small, pad, room } = frameOf(page, stage);
    const toJoin = ease(progress(u, 0.6, 1.3));
    const toStack = ease(progress(u, 2.9, 3.6));
    const whole = ease(progress(u, stackEnd + 0.23, stackEnd + 1.08));
    const live = 1 - progress(u, 0.5, 0.75);
    fade(part('live'), live);
    part('filmshade').style.opacity = live.toFixed(3);
    // Scrolling through the middle of this part changes the format once. The buttons do the same.
    const late = u > 2.05;
    if (side !== undefined && late !== side) choose(late ? 'dash' : 'hls');
    side = late;

    const head = part('joinhead');
    head.style.top = small ? '20px' : 'clamp(20px, 7vh, 72px)';
    const column = phoneColumn(head.offsetTop + head.offsetHeight, H, room);
    const top = small ? column.top : H * 0.45;
    const tall = small ? phoneFormat : H * 0.44;
    const engineTop = small ? top + tall + column.between : top;
    const joinW = small ? column.filmH * 1.95 : Math.min(room * 0.4, H * 0.86);
    const joinH = joinW / 1.95;
    const joinX = small ? W / 2 : W - pad - joinW / 2;
    const joinY = small ? engineTop + phoneEngine + column.between + joinH / 2 : top + tall / 2;
    // On a phone the stack has the height over its words.
    const build = part('build');
    const overWords = H - 14 - build.offsetHeight - 12;
    const stackW = small
      ? Math.min(W * 0.57, H * 0.36, overWords / 1.42)
      : Math.min(W * 0.35, H * 0.7);
    // At the end the player leaves the stack, turns to the reader and comes to the front.
    const wholeW = small ? room : Math.min(W * 0.66, (H - 230) * 1.95);
    const wholeH = wholeW / 1.95;
    const plateW = mix(stackW, wholeW, whole);
    const plateH = plateW / 1.95;
    const w = mix(mix(W, joinW, toJoin), plateW, toStack);
    const h = mix(mix(H, joinH, toJoin), plateH, toStack);

    const gap = stackW * mix(small ? 0.15 : 0.165, 0.012, whole);
    const shown = clamp((u - stackStart - 0.05) / partStep, 0, count);
    const turn = toStack * (1 - whole);
    const deep = (stackW - 222) / 108;
    const reach = 1.117 - 0.19 * deep;
    const up = stackW * (1.09 - 0.175 * deep);
    const stackX = mix(small ? W / 2 - ((reach - 0.47) * stackW) / 2 : W * 0.64, W * 0.5, whole);
    const stackY = mix(
      small ? up + Math.max(4, (overWords - up - 0.31 * stackW) / 2) : H * 0.71,
      small ? H * 0.4 : 36 + wholeH / 2,
      whole,
    );
    const x = mix(mix(W / 2, joinX, toJoin), stackX, toStack) - W / 2;
    const y = mix(mix(H / 2, joinY, toJoin), stackY, toStack) - H / 2;
    // Each layer carries the whole transform: no nested 3D, which some browsers flatten.
    const pose = `perspective(1500px) translate3d(${px(x)},${px(y)},0) rotateX(${(-33 * turn).toFixed(2)}deg) rotateY(${(-20 * turn).toFixed(2)}deg)`;
    page.slots.set('box', {
      x: W / 2 + x - w / 2,
      y: H / 2 + y - h / 2,
      w,
      h,
      rx: -33 * turn,
      ry: -20 * turn,
    });

    for (const [index, plate] of plates.entries()) {
      const come = progress(u, stackStart + index * partStep, stackStart + 0.45 + index * partStep);
      const { style } = plate;
      style.visibility = come <= 0 ? 'hidden' : 'visible';
      if (come <= 0) continue;
      const last = index === count - 1;
      const lit = clamp(shown - index, 0, 1);
      const depth = -gap * (index + 1) * (1 + index * 0.05 * (1 - whole));
      style.width = px(plateW);
      style.height = px(plateH);
      style.margin = `${px(-plateH / 2)} 0 0 ${px(-plateW / 2)}`;
      style.opacity = (1 - progress(whole, 0.8, 1)).toFixed(3);
      style.zIndex = String(count - index);
      style.transform = `${pose} translate3d(0,${px(-(1 - easeOut(come)) * H * 1.2)},${px(depth)})`;
      child(plate, 0).style.opacity = Math.max(
        last ? lit : lit * (1 - clamp(shown - index - 1, 0, 1)),
        whole,
      ).toFixed(3);
      const label = child(plate, 1).style;
      label.height = px(gap * 0.6);
      label.fontSize = px(Math.min(28, gap * 0.6 * 0.72));
      label.opacity = (1 - progress(whole, 0, 0.3)).toFixed(3);
      label.color =
        shown - index > 0.5 && (shown - index < 1.5 || last)
          ? 'var(--color-on-vermilion)'
          : 'var(--color-paper)';
    }

    const join = progress(u, 1.1, 1.4) * (1 - progress(u, 2.75, 3));
    fade(part('join'), join);
    part('wires').style.opacity = join.toFixed(3);
    if (join > 0) {
      const docW = small ? (room - 10) / 2 : room * 0.25;
      const docH = small ? tall : (tall - 18) / 2;
      const engineW = small ? room : room * 0.17;
      const engineX = small ? pad : pad + docW + (room - docW - joinW - engineW) / 2;
      const engineY = engineTop;
      const engineH = small ? phoneEngine : tall;
      place(part('dh'), pad, top, docW, docH);
      place(part('dd'), small ? pad + docW + 10 : pad, small ? top : top + docH + 18, docW, docH);
      place(part('eng'), engineX, engineY, engineW, engineH);
      const list = part('engl').style;
      list.flexDirection = small ? 'row' : 'column';
      list.gap = small ? '14px' : '';
      place(
        part('cap'),
        small ? pad : joinX - joinW / 2,
        joinY + joinH / 2 + 8,
        small ? room : joinW,
      );
      const lines = small
        ? [
            `M${pad + docW / 2} ${top + docH}V${engineY}`,
            `M${pad + docW * 1.5 + 10} ${top + docH}V${engineY}`,
            `M${W / 2} ${engineY + engineH}V${joinY - joinH / 2}`,
          ]
        : [
            `M${pad + docW} ${top + docH / 2}H${engineX}`,
            `M${pad + docW} ${top + docH * 1.5 + 18}H${engineX}`,
            `M${engineX + engineW} ${joinY}H${joinX - joinW / 2}`,
          ];
      for (const [index, wire] of wires.entries()) {
        const used = index === 2 || index === (page.protocol === 'hls' ? 0 : 1);
        wire.setAttribute('d', lines[index] ?? '');
        wire.style.stroke = used ? 'var(--color-vermilion)' : '#5a5a63';
        wire.style.strokeDasharray = used ? 'none' : '4 8';
      }
    }

    fade(build, progress(u, 3.3, 3.6) * (1 - progress(u, stackEnd + 0.13, stackEnd + 0.33)));
    build.style.top = small ? 'auto' : '50%';
    build.style.bottom = small ? '14px' : 'auto';
    build.style.transform = small ? 'none' : 'translateY(-50%)';
    const reached = shown - 0.3;
    const current = clamp(Math.floor(reached), 0, count - 1);
    const { name, what, size } = plates[current]?.dataset ?? {};
    const before = Number(plates[current - 1]?.dataset.size ?? size);
    write(
      part('kb'),
      mix(before, Number(size), easeOut(progress(reached - current, 0, 0.35))).toFixed(1),
    );
    write(part('partname'), name ?? '');
    write(part('partwhat'), what ?? '');
    fade(part('whole'), progress(u, stackEnd + 0.83, stackEnd + 1.13));
  };
}
