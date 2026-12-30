/** Where a guide is on the site, and its text as Markdown. */
import { getEntry } from 'astro:content';
import { rewriteAddresses } from './markdown.ts';
import { absoluteLink } from './url.ts';

/**
 * The site path of a guide's page.
 *
 * @param slug - The guide.
 * @returns The path.
 */
export function guidePath(slug: string): string {
  return `guides/${slug}/`;
}

/**
 * The site path of a guide's Markdown.
 *
 * @param slug - The guide.
 * @returns The path.
 */
export function guideMarkdownPath(slug: string): string {
  return `guides/${slug}.md`;
}

/**
 * A guide as it is written, with full addresses.
 *
 * @param slug - The guide.
 * @param site - The site's origin, `Astro.site`.
 * @returns The Markdown.
 */
export async function guideMarkdown(slug: string, site: URL | undefined): Promise<string> {
  const entry = await getEntry('guides', slug);
  if (entry?.body === undefined) throw new Error(`No text for the guide ${slug}.`);
  const page = absoluteLink(guidePath(slug), site);
  return `${rewriteAddresses(entry.body.trim(), (url) => ({ url: new URL(url, page).href }))}\n`;
}
