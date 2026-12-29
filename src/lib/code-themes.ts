/** The colours of the site's code blocks, light and dark, in the docs and on the other pages. */
import { bundledThemes } from 'shiki/themes';

// GitHub's code colours sit on white. On the site's code background some fall under the 4.5:1
// of WCAG AA, so each of those is the nearest shade of its hue that reaches 4.6:1.
const githubLight = {
  ...(await bundledThemes['github-light']()).default,
  name: 'github-light',
  colorReplacements: {
    '#d73a49': '#b9323f',
    '#22863a': '#1d7432',
    '#e36209': '#a74807',
    '#6a737d': '#5e666f',
  },
};
const githubDark = {
  ...(await bundledThemes['github-dark']()).default,
  name: 'github-dark',
  colorReplacements: { '#6a737d': '#8e959c' },
};

/** The themes Shiki draws a block with. The page's colour scheme picks one. */
export const codeThemes = { light: githubLight, dark: githubDark };
