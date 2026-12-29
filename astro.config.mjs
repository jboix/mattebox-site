import sitemap from '@astrojs/sitemap';
import { defineConfig, passthroughImageService } from 'astro/config';
import { codeThemes } from './src/lib/code-themes.ts';

// The site is served from the root of mattebox.ch. The workflow passes both.
const site = process.env.SITE_URL || 'https://mattebox.ch';
const base = process.env.SITE_BASE || '/';

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  image: { service: passthroughImageService() },
  devToolbar: { enabled: false },
  integrations: [
    // An older version and `next` stand behind the latest release's page, their canonical.
    sitemap({ filter: (page) => !/\/404\/?$|\/docs\/[a-z0-9-]+\/(next|v\d+\.\d+)\//.test(page) }),
  ],
  markdown: {
    syntaxHighlight: { type: 'shiki' },
    shikiConfig: { themes: codeThemes, defaultColor: false },
  },
  vite: {
    // The engine's transmux Worker is an ES module of its own.
    worker: { format: 'es' },
  },
});
