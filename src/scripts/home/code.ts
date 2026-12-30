/** The example of the controls: its lines of code move, and the real controls move with them. */
import { codeLines, codeSteps, menus } from '../../data/home.ts';
import type { Page } from './page.ts';
import { all, one, write } from './page.ts';

/** How long a step stays before the next one comes by itself, in milliseconds. */
const stepTime = 2600;

/** The height of a line, in ems. */
const lineHeight = 1.55;

/** From this step on, the menus are inside the settings menu. */
const settingsStep = 3;

/** The example. */
export interface Example {
  /** The step it shows. */
  step: number;
  /** The lines of the step, by their key. */
  lines: () => readonly string[];
  /** The film has come to the example: it starts at the step the scroll is at. */
  arrive: () => void;
  /** The reader uses the controls, so the example stays where it is. */
  hold: () => void;
  /** The scroll goes through the steps too, so a scroll makes it faster. */
  scrollTo: (u: number) => void;
}

/**
 * Makes the example.
 *
 * @param page - The page.
 * @returns The example.
 */
export function createExample(page: Page): Example {
  const { root, part } = page;
  const tabs = all(root, '[data-tab]');
  const pan = part('pan').style;
  const lines = Object.entries(codeLines).map(([key, line]) => ({
    key,
    indent: line.indent,
    element: one(root, `[data-line="${key}"]`),
  }));
  const last = codeSteps.length - 1;
  let auto = true;
  let turned = 0;
  let scrolled: number | undefined;
  let before: readonly string[] = codeSteps[0]?.lines ?? [];

  const show = (index: number) => {
    const next = codeSteps[index];
    if (next === undefined) return;
    example.step = index;
    for (const { key, indent, element } of lines) {
      const place = next.lines.indexOf(key);
      const here = place >= 0;
      const inner = index >= settingsStep && (menus as readonly string[]).includes(key) ? 2 : 0;
      element.classList.toggle('new', here && !before.includes(key));
      element.classList.toggle('fresh', next.fresh.includes(key));
      element.style.opacity = here ? '1' : '0';
      element.style.visibility = here ? 'visible' : 'hidden';
      element.style.clipPath = `inset(0 ${here ? 0 : 100}% 0 0)`;
      if (here) {
        element.style.transform = `translate(${indent + inner}ch, ${(place * lineHeight).toFixed(2)}em)`;
      }
    }
    const newest = next.fresh.at(-1);
    const depth = newest === undefined ? 0 : next.lines.indexOf(newest) / (next.lines.length - 1);
    pan.setProperty('--k', depth.toFixed(2));
    pan.setProperty('--n', String(next.lines.length));
    for (const [place, tab] of tabs.entries()) {
      tab.setAttribute('aria-pressed', String(place === index));
    }
    write(part('stepname'), next.name);
    before = next.lines;
    page.tick();
  };

  const example: Example = {
    step: 0,
    lines: () => codeSteps[example.step]?.lines ?? [],
    arrive() {
      turned = performance.now();
      auto = true;
      show(scrolled ?? 0);
    },
    hold() {
      auto = false;
    },
    scrollTo(u) {
      const now = Math.min(last, Math.max(0, Math.floor(u / 0.18)));
      const was = scrolled;
      scrolled = now;
      if (was === undefined || now === was) return;
      turned = performance.now();
      show(Math.min(last, Math.max(0, example.step + now - was)));
    },
  };

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => {
      auto = false;
      show(index);
    });
  }
  // It stops at the last step: a loop would take the reader back to the start.
  setInterval(() => {
    if (!auto || page.still.matches || page.stop !== 'controls' || example.step >= last) return;
    if (performance.now() - turned < stepTime) return;
    turned = performance.now();
    show(example.step + 1);
  }, 200);
  if (page.still.matches) {
    auto = false;
    show(last);
  }
  return example;
}
