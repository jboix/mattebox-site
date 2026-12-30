/** The example of the controls: its lines of code move, and the real controls move with them. */
import { codeLines, codeSteps, menus } from '../../data/home.ts';
import type { Page } from './page.ts';
import { all, one, write } from './page.ts';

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
  /** Goes to a step. */
  show: (index: number) => void;
}

/**
 * Makes the example.
 *
 * @param page - The page.
 * @param choose - Takes a press on the button of a step.
 * @returns The example.
 */
export function createExample(page: Page, choose: (index: number) => void): Example {
  const { root, part } = page;
  const tabs = all(root, '[data-tab]');
  const pan = part('pan').style;
  const lines = Object.entries(codeLines).map(([key, line]) => ({
    key,
    indent: line.indent,
    element: one(root, `[data-line="${key}"]`),
  }));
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
    show(index) {
      if (index !== example.step) show(index);
    },
  };
  for (const [index, tab] of tabs.entries()) tab.addEventListener('click', () => choose(index));
  return example;
}
