/**
 * A chapter as plain Markdown, for a tool that reads text: its title, what it documents, and its
 * body with full addresses. Pure.
 */
import { rewriteAddresses } from './markdown.ts';

/** A chapter to write. */
interface ChapterText {
  readonly title: string;
  /** The package and its version, such as `mattebox@0.22.0`. */
  readonly about: string;
  /** The full address of the chapter's page. */
  readonly page: string;
  /** The Markdown the site renders. */
  readonly body: string;
}

/**
 * Writes a chapter as a Markdown file of its own.
 *
 * @param chapter - The chapter.
 * @returns The Markdown. The screenshots the site adds are left out.
 */
export function chapterMarkdown({ title, about, page, body }: ChapterText): string {
  const text = body.replace(/<figure class="shot">.*?<\/figure>\n*/gs, '').trim();
  const absolute = rewriteAddresses(text, (url) => ({ url: new URL(url, page).href }));
  return `# ${title}\n\nPackage: ${about}. Page: ${page}\n\n${absolute}\n`;
}
