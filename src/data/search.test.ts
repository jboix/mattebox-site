import { expect, test } from 'bun:test';
import { books } from '../lib/books.ts';
import { searchEntries } from './search.ts';

const keys = books.flatMap((book) => [
  book.id,
  ...book.chapters.map((chapter) => `${book.id}/${chapter.slug}`),
]);

test('every page of the docs has a search entry, and no entry is left over', () => {
  expect(Object.keys(searchEntries).sort()).toEqual(keys.sort());
});

test('a title and a description fit a search result', () => {
  const long = Object.entries(searchEntries).filter(
    ([, entry]) => entry.title.length > 60 || entry.description.length > 160,
  );
  expect(long.map(([key]) => key)).toEqual([]);
});

test('no two pages share a title or a description', () => {
  const entries = Object.values(searchEntries);
  expect(new Set(entries.map((entry) => entry.title)).size).toBe(entries.length);
  expect(new Set(entries.map((entry) => entry.description)).size).toBe(entries.length);
});
