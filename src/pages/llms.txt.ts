/**
 * `llms.txt`: what a coding assistant needs to add Mattebox to a page. Which package, working
 * code, the presets, the mistakes to avoid, and every chapter as Markdown.
 */
import type { APIRoute } from 'astro';
import { guides } from '../data/guides.ts';
import { guideMarkdownPath } from '../lib/guides.ts';
import { latestBooks, textResponse } from '../lib/latest-chapters.ts';
import { hosted, repositories, siteDescription } from '../lib/site.ts';
import { readSizes } from '../lib/sizes.ts';
import { absoluteLink } from '../lib/url.ts';

/** What each preset plays, in the order to consider them. */
const presets: Readonly<Record<string, string>> = {
  hls: 'HLS with fMP4 segments',
  'hls-ts': 'HLS with fMP4 or MPEG-TS segments',
  'hls-drm': 'HLS with fMP4 segments and DRM',
  'hls-ts-drm': 'HLS with fMP4 or MPEG-TS segments and DRM',
  dash: 'DASH',
  'dash-drm': 'DASH with DRM',
  dual: 'HLS and DASH',
  'dual-ts': 'HLS and DASH, with MPEG-TS segments in HLS',
  'dual-drm': 'HLS and DASH with DRM',
  'dual-ts-drm': 'HLS and DASH with MPEG-TS segments and DRM',
  'hls-ll': 'Low-latency HLS',
  'dash-ll': 'Low-latency DASH',
  'dual-ll': 'Low-latency HLS and DASH',
  full: 'All of it, with thumbnails, chapters, trick play, TTML, CEA-708 and HDR selection',
};

const start = `## Choose a package

- A player with controls, in HTML or any framework: \`@mattebox/player\`. Start here.
- An engine for a video element and an interface you already have: \`mattebox\`.
- Video.js 10: \`@mattebox/videojs\`.
- A player without an interface, with source handling: \`@mattebox/player-core\`.
- Ads, playlists, Chromecast, transcripts, 360° video, TV remotes: a package each, listed under Docs.

\`mattebox\` is a peer dependency of every other package. Install it beside them. Every package is ESM.

## Player

\`\`\`sh
npm install @mattebox/player mattebox
\`\`\`

\`\`\`html
<mattebox-player src="https://example.com/master.m3u8"></mattebox-player>

<script type="module">
  import '@mattebox/player';
</script>
\`\`\`

The element has the native controls of the browser. For the player's own controls, set
\`controls="custom"\`. For play, pause, seek and volume use \`player.media\`. For quality and tracks use
\`player.engine\`, which is null when the browser plays the source itself.

## Engine

\`\`\`sh
npm install mattebox
\`\`\`

\`\`\`ts
import dual from 'mattebox/presets/dual';

const video = document.querySelector('video');
const engine = dual();

engine.on('error', (error) => {
  if (error.fatal) console.error(error.category, error.code);
});

await engine.attach(video);
engine.load('https://example.com/master.m3u8');

// Quality: list, pin, cap, automatic.
engine.quality.selectable;
engine.quality.pin(id);
engine.quality.constrain('app', { maxHeight: 720 });
engine.quality.auto();

// Audio and text tracks.
engine.tracks.audio.available;
engine.tracks.audio.select(trackId);
engine.tracks.text.available;
engine.tracks.text.select(trackId);
engine.tracks.text.off();

// When the video leaves the page.
await engine.detach();
\`\`\`

## DRM

\`\`\`ts
import dualDrm from 'mattebox/presets/dual-drm';

const engine = dualDrm();
await engine.attach(video);
engine.drm.setLicenseUrls({
  'com.widevine.alpha': 'https://license.example.com/widevine',
  'com.microsoft.playready': 'https://license.example.com/playready',
  'com.apple.fps': 'https://license.example.com/fairplay',
});
engine.drm.setCertificateUrl('https://license.example.com/fairplay.cer');
engine.load('https://example.com/protected/manifest.mpd');
\`\`\`

For tokens and request filters, see the engine's DRM chapter.

## Video.js 10

\`\`\`sh
npm install @mattebox/videojs mattebox @videojs/html@~10.9.0
\`\`\`

\`\`\`html
<script type="module">
  import '@videojs/html/video/player';
  import '@videojs/html/video/skin';
  import '@mattebox/videojs/html/dual';
</script>

<video-player>
  <video-skin>
    <mattebox-video src="https://example.com/master.m3u8" playsinline></mattebox-video>
  </video-skin>
</video-player>
\`\`\`

For React, install \`@videojs/react@~10.9.0\` and import \`MatteboxVideo\` from
\`@mattebox/videojs/react/dual\`.
`;

const typescript = `## TypeScript

A preset does not load the types of the namespaces its stages add. Import the types of the stage, and use \`?.\`:

\`\`\`ts
import type { MatteboxError } from 'mattebox';
import dualDrm from 'mattebox/presets/dual-drm';
import type {} from 'mattebox/protocols/hls-live'; // engine.live
import type {} from 'mattebox/stages/eme-core'; // engine.drm

const engine = dualDrm();
engine.on('error', (error) => console.error((error as MatteboxError).code));
await engine.attach(video);
engine.drm?.setLicenseUrls({ 'com.widevine.alpha': 'https://license.example.com/widevine' });
engine.live?.seekToEdge();
\`\`\`
`;

const mistakes = `## Mistakes to avoid

- \`mattebox()\` without stages cannot read a manifest. Use a preset, or pass a protocol stage.
- An engine without the \`abr\` stage stays on the lowest quality. Every preset but \`kernel\` has it.
- Await \`engine.attach(video)\` before \`engine.load(url)\`. \`load\` returns nothing: listen to \`error\`.
- Do not set \`video.src\` on a video the engine is attached to.
- The engine has no play, pause, seek or volume. Call the video element.
- A quality and a track are named by \`id\`, not by index.
- An engine namespace such as \`engine.live\` or \`engine.drm\` exists when its stage is loaded. Test with \`'live' in engine\`.
- HLS with \`.ts\` segments needs a \`-ts\` preset or \`full\`. FairPlay in MPEG-TS plays through native HLS alone.
- To change the stream, call \`load\` again. Do not create a second engine.
- On an iPhone the engine needs iOS 17.1 or later.
- These packages are before version 1.0. A minor release can change the API, so read the docs of the version you install.
`;

export const GET: APIRoute = async ({ site }) => {
  const sizes = new Map(readSizes().presets.rows.map((row) => [row.label, row.kilobytes]));
  const table = Object.entries(presets).map(([name, what]) => {
    const size = sizes.get(name);
    if (size === undefined) throw new Error(`The preset chart has no row "${name}".`);
    return `| \`${name}\` | ${what} | ${size.toFixed(1)} KB |`;
  });
  const books = (await latestBooks(site)).map(({ book, version, chapters }) =>
    [
      `### ${book.name}: ${book.packageName}@${version}`,
      '',
      ...chapters.map(
        (each) => `- [${each.title}](${absoluteLink(each.path, site)}): ${each.description}`,
      ),
    ].join('\n'),
  );
  const text = [
    '# Mattebox',
    `> ${siteDescription}`,
    `Every guide and chapter below is Markdown. [All of them in one file](${absoluteLink('llms-full.txt', site)}).`,
    start.trim(),
    [
      '## Engine presets',
      '',
      'Import one from `mattebox/presets/<name>`. The size is min+gzip.',
      '',
      '| Preset | Plays | Size |',
      '| --- | --- | --- |',
      ...table,
    ].join('\n'),
    typescript.trim(),
    mistakes.trim(),
    [
      '## Guides',
      '',
      ...guides.map(
        (each) =>
          `- [${each.name}](${absoluteLink(guideMarkdownPath(each.slug), site)}): ${each.description}`,
      ),
    ].join('\n'),
    '## Docs',
    ...books,
    [
      '## Optional',
      '',
      `- [Player demo](${hosted.demo}): the player with every control.`,
      `- [Engine playground](${hosted.playground}): the engine with its event log.`,
      `- [Engine source](${repositories.engine})`,
      `- [Player source](${repositories.player})`,
      `- [Video.js adapter source](${repositories.videojs})`,
    ].join('\n'),
  ].join('\n\n');
  return textResponse(`${text}\n`, 'text/plain');
};
