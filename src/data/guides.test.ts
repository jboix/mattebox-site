import { describe, expect, test } from 'bun:test';
import { readdirSync } from 'node:fs';
import { guides } from './guides.ts';

const files = readdirSync(new URL('../guides/', import.meta.url)).map((name) =>
  name.replace(/\.md$/, ''),
);

describe('the guides', () => {
  test('each has a file, and each file is listed', () => {
    expect(guides.map((each) => each.slug).sort()).toEqual(files.sort());
  });

  test('titles and descriptions fit a search result', () => {
    for (const { title, description } of guides) {
      expect(title.length).toBeLessThanOrEqual(60);
      expect(description.length).toBeLessThanOrEqual(160);
    }
  });
});
