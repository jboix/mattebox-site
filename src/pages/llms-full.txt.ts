/** `llms-full.txt`: every guide, and every chapter of the latest releases, in one file. `llms.txt` is the index. */
import type { APIRoute } from 'astro';
import { guides } from '../data/guides.ts';
import { guideMarkdown } from '../lib/guides.ts';
import { latestBooks, textResponse } from '../lib/latest-chapters.ts';

export const GET: APIRoute = async ({ site }) => {
  const chapters = (await latestBooks(site)).flatMap((each) => each.chapters);
  const written = await Promise.all(guides.map(({ slug }) => guideMarkdown(slug, site)));
  const all = [...written, ...chapters.map((each) => each.markdown)];
  return textResponse(all.join('\n---\n\n'), 'text/plain');
};
