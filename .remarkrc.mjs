// Markdown formatting and link checks: `bun run docs:check`, `bun run docs:format`.
import remarkGfm from 'remark-gfm';
import remarkValidateLinks from 'remark-validate-links';

export default {
  settings: {
    bullet: '-',
    emphasis: '_',
    strong: '*',
    fence: '`',
    rule: '-',
    listItemIndent: 'one',
  },
  plugins: [
    remarkGfm,
    [
      remarkValidateLinks,
      {
        repository: 'jboix/mattebox-site',
        // A guide links to pages of the built site, which the build's own link check reads.
        skipPathPatterns: [
          /\/docs\/[a-z0-9-]+(\/[a-z0-9-]+)?\/?(#[a-z0-9-]+)?$/,
          /\/src\/(from|chromecast|video-js)-[a-z0-9-]+$/,
        ],
      },
    ],
  ],
};
