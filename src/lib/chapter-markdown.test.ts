import { expect, test } from 'bun:test';
import { chapterMarkdown } from './chapter-markdown.ts';

const write = (body: string) =>
  chapterMarkdown({
    title: 'DRM',
    about: 'mattebox@1.0.0',
    page: 'https://example.com/docs/engine/drm/',
    body,
  });

test('a chapter starts with its title, its package and its page', () => {
  expect(write('Text.')).toBe(
    '# DRM\n\nPackage: mattebox@1.0.0. Page: https://example.com/docs/engine/drm/\n\nText.\n',
  );
});

test('links and anchors get their full address, and code stays as written', () => {
  const text = write(
    '[a](/docs/x/) [b](#keys) [c](https://other.example/)\n\n```md\n[d](/e/)\n```',
  );
  expect(text).toContain('[a](https://example.com/docs/x/)');
  expect(text).toContain('[b](https://example.com/docs/engine/drm/#keys)');
  expect(text).toContain('[c](https://other.example/)');
  expect(text).toContain('[d](/e/)');
});

test("the site's screenshots are left out", () => {
  expect(write('<figure class="shot"><img src="/a.jpg" alt="" /></figure>\n\nText.')).not.toContain(
    'figure',
  );
});
