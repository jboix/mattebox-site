/** Each chapter of the latest releases as a Markdown file, at the chapter's address with `.md`. */
import type { APIRoute, GetStaticPaths } from 'astro';
import { latestBooks, textResponse } from '../../lib/latest-chapters.ts';

const site = new URL(import.meta.env.SITE);

export const getStaticPaths = (async () =>
  (await latestBooks(site)).flatMap(({ chapters }) =>
    chapters.map(({ path, markdown }) => ({
      params: { path: path.replace(/^docs\//, '').replace(/\.md$/, '') },
      props: { markdown },
    })),
  )) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => textResponse(String(props.markdown), 'text/markdown');
