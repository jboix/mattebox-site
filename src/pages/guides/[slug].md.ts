/** Each guide as a Markdown file, at the guide's address with `.md`. */
import type { APIRoute, GetStaticPaths } from 'astro';
import { guides } from '../../data/guides.ts';
import { guideMarkdown } from '../../lib/guides.ts';
import { textResponse } from '../../lib/latest-chapters.ts';

export const getStaticPaths = (() =>
  guides.map(({ slug }) => ({ params: { slug } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params, site }) =>
  textResponse(await guideMarkdown(String(params.slug), site), 'text/markdown');
