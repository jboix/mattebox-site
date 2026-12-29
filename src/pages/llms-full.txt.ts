/** `llms-full.txt`: every chapter of the latest releases in one file. `llms.txt` is the index. */
import type { APIRoute } from 'astro';
import { latestBooks, textResponse } from '../lib/latest-chapters.ts';

export const GET: APIRoute = async ({ site }) => {
  const chapters = (await latestBooks(site)).flatMap((each) => each.chapters);
  return textResponse(chapters.map((each) => each.markdown).join('\n---\n\n'), 'text/plain');
};
