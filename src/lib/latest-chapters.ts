/** The chapters of the latest release of every book, as Markdown, in the site's order. */
import { getEntry } from 'astro:content';
import { searchEntry } from '../data/search.ts';
import { chapterMarkdown } from './chapter-markdown.ts';
import { type CollectedBook, collectedBooks, entryId, latestOf } from './docs.ts';
import { absoluteLink } from './url.ts';

/** A chapter with its Markdown. */
interface LatestChapter {
  readonly title: string;
  /** One sentence on what it covers. */
  readonly description: string;
  /** The site path of the Markdown file. */
  readonly path: string;
  readonly markdown: string;
}

/** A book with its latest chapters. */
interface LatestBook {
  readonly book: CollectedBook;
  readonly version: string;
  readonly chapters: readonly LatestChapter[];
}

/**
 * Reads the latest release of every book.
 *
 * @param site - The site's origin, `Astro.site`.
 * @returns The books with their chapters.
 */
export async function latestBooks(site: URL | undefined): Promise<LatestBook[]> {
  return Promise.all(
    collectedBooks().map(async (book) => {
      const latest = latestOf(book);
      const chapters = await Promise.all(
        latest.chapters.map(async ({ slug, title }) => {
          const entry = await getEntry('docs', entryId(book.id, latest.id, slug));
          if (entry?.body === undefined) throw new Error(`No text for ${book.id}/${slug}.`);
          return {
            title,
            description: searchEntry(book.id, slug).description,
            path: `${latest.path}${slug}.md`,
            markdown: chapterMarkdown({
              title: `${book.name}: ${title}`,
              about: `${book.packageName}@${latest.version}`,
              page: absoluteLink(`${latest.path}${slug}/`, site),
              body: entry.body,
            }),
          };
        }),
      );
      return { book, version: latest.version, chapters };
    }),
  );
}

/**
 * A text response.
 *
 * @param text - The text.
 * @param type - Its media type.
 * @returns The response, in UTF-8.
 */
export function textResponse(text: string, type: 'text/plain' | 'text/markdown'): Response {
  return new Response(text, { headers: { 'Content-Type': `${type}; charset=utf-8` } });
}
