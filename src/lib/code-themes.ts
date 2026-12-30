/**
 * The colours of the site's code blocks. A block is dark in both colour schemes, as on the home
 * page, so both take the same theme.
 */
import type { ThemeRegistration } from 'shiki/types';

const paper = '#f3ede4';
const tag = '#ff9d88';
const text = '#cfe3b4';
const name = '#f0cf9b';
/** 6.6:1 on the ground of the light theme's blocks, 5.6:1 on the dark theme's. */
const quiet = '#aaa396';

/** One theme from the page's own palette. */
const theme: ThemeRegistration = {
  name: 'mattebox',
  type: 'dark',
  fg: paper,
  bg: '#1c1d1e',
  settings: [
    { settings: { foreground: paper, background: '#1c1d1e' } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: quiet } },
    {
      scope: [
        'keyword',
        'storage',
        'entity.name.tag',
        'support.class.component',
        'constant.language',
      ],
      settings: { foreground: tag },
    },
    {
      scope: ['string', 'constant.numeric', 'punctuation.definition.string', 'markup.inserted'],
      settings: { foreground: text },
    },
    {
      scope: [
        'entity.other.attribute-name',
        'entity.name.function',
        'entity.name.type',
        'support.function',
        'support.type.property-name',
        'variable.other.constant',
      ],
      settings: { foreground: name },
    },
    { scope: ['keyword.operator', 'punctuation'], settings: { foreground: paper } },
    { scope: ['markup.deleted'], settings: { foreground: tag } },
  ],
};

/** The themes Shiki draws a block with, one for each colour scheme of the page. */
export const codeThemes = { light: theme, dark: theme };
