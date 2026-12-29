/**
 * What a search result shows for each page of the docs: a title that names the subject the way
 * people search for it, and a description. A chapter's own title stays on the page, where the
 * book and the trail say the rest.
 *
 * A key is a book's id, for the book's home, or `book/chapter`. A test fails when a page has none.
 */

/** The head of one page of the docs. */
export interface SearchEntry {
  /** Without the site's name, which every title ends with. At most 60 characters. */
  readonly title: string;
  /** At most 160 characters. */
  readonly description: string;
}

export const searchEntries: Readonly<Record<string, SearchEntry>> = {
  engine: {
    title: 'HLS and DASH engine for JavaScript: docs',
    description:
      'The docs of mattebox, an adaptive streaming engine for HLS and DASH over Media Source Extensions: setup, DRM, live, subtitles, quality and every stage.',
  },
  'engine/getting-started': {
    title: 'Play an HLS stream in JavaScript with Mattebox',
    description:
      'Install the mattebox engine, attach it to a video element and load an HLS stream. Start at a position, preload the next source, suspend and detach.',
  },
  'engine/presets-and-stages': {
    title: 'Engine presets: HLS, DASH, MPEG-TS, DRM, low latency',
    description:
      'Choose the preset with the protocols, segment formats and DRM your streams need, or build your own list of stages. With the size of each preset.',
  },
  'engine/hls-and-dash': {
    title: 'Play HLS and DASH with one JavaScript engine',
    description:
      'One engine reads HLS playlists and DASH manifests: protocol adapters, multi-period MPDs, segment formats, WebM in DASH, and the fallback to native playback.',
  },
  'engine/live-streaming': {
    title: 'Low-latency HLS and DASH live streaming in JavaScript',
    description:
      'Play live HLS and DASH with LL-HLS and LL-DASH: the live edge, the hold-back, catch-up by playback rate, program date time and recovery.',
  },
  'engine/quality-and-abr': {
    title: 'Adaptive bitrate (ABR) and a quality menu in JavaScript',
    description:
      'Build a quality menu, pin a rendition, cap the bitrate or the height, and tune adaptive bitrate for HLS and DASH. With HDR and codec switching.',
  },
  'engine/audio-and-text': {
    title: 'Audio tracks, subtitles and captions in HLS and DASH',
    description:
      'Switch audio languages and show WebVTT, TTML and IMSC1 subtitles, forced subtitles, and CEA-608 and CEA-708 captions from HLS and DASH streams.',
  },
  'engine/drm': {
    title: 'Widevine, PlayReady and FairPlay DRM for HLS and DASH',
    description:
      'Play protected HLS and DASH in the browser: license servers, tokens, FairPlay certificates, renewal, retries and ClearKey, through Encrypted Media Extensions.',
  },
  'engine/legacy-transport-streams': {
    title: 'Play HLS with MPEG-TS segments in the browser',
    description:
      'Play HLS streams with MPEG-TS or raw AAC segments: the transmuxer and its Worker, HEVC, AES-128 decryption and muxed audio.',
  },
  'engine/events-and-errors': {
    title: 'Engine events, error codes and playback recovery',
    description:
      'Every event and error code of the mattebox engine, which errors are fatal, and how the recovery stage handles failed segments, stalls and buffer gaps.',
  },
  'engine/thumbnails': {
    title: 'Seek bar thumbnails from HLS and DASH',
    description:
      'Show preview images on a seek bar from HLS image playlists, DASH image adaptation sets or a WebVTT file with sprites.',
  },
  'engine/network-and-cdn': {
    title: 'CMCD, CMSD, content steering and request hooks',
    description:
      'Set retries and timeouts, sign requests with hooks, replace fetch, send CMCD to your CDN, read CMSD, and follow content steering between CDNs.',
  },
  'engine/diagnostics': {
    title: 'Playback stats, QoE metrics and traces',
    description:
      'Read throughput, buffer and quality of experience metrics from the mattebox engine, record a trace of a playback session, and replay it.',
  },
  'engine/builds-and-targets': {
    title: 'Browser and smart TV support, and the engine builds',
    description:
      'The builds mattebox ships, the browsers and the Samsung Tizen and LG webOS TVs each one runs on, and how to reach older devices.',
  },
  'engine/cdn': {
    title: 'Use the HLS and DASH engine from a CDN script tag',
    description:
      'Load the mattebox engine with a script tag: which bundle to choose, version pinning, subresource integrity, ES modules and the MPEG-TS Worker.',
  },
  'engine/chapters': {
    title: 'Video chapters from HLS, DASH or a WebVTT file',
    description:
      'Read chapters from the manifest, a WebVTT chapters track, a metadata track or your own data, and show them in a menu or on a seek bar.',
  },
  'engine/trick-play': {
    title: 'Fast forward and rewind with I-frame playlists',
    description:
      'Scan through an HLS or DASH stream at a multiple of normal speed, scrub, and draw frame previews from the I-frame track of the stream.',
  },
  'engine/stage-reference': {
    title: 'Every engine stage and the presets that have it',
    description:
      'The reference of the mattebox stages: protocols, containers, DRM, text, network and quality, with the presets that include each one.',
  },
  'engine/interstitials': {
    title: 'HLS interstitials and SCTE-35 ad breaks in the engine',
    description:
      'Play ad breaks and promotions inside a stream: HLS interstitials, DASH alternative MPD events, SCTE-35 spans, and breaks your page schedules.',
  },
  'engine/architecture': {
    title: 'Architecture of the engine: a kernel and stages',
    description:
      'How the mattebox engine is built: the kernel, the protocol adapters, the containers and the stages, the rules between the layers, and how a stage plugs in.',
  },
  player: {
    title: 'HTML video player element for HLS and DASH: docs',
    description:
      'The docs of @mattebox/player, a custom element that plays HLS and DASH with its own controls: setup, attributes, events, languages and script tags.',
  },
  'player/getting-started': {
    title: 'Add an HLS and DASH player to a web page',
    description:
      'Install @mattebox/player, write one <mattebox-player> tag and play an HLS or DASH stream. Or use the core alone with an interface of your own.',
  },
  'player/the-element': {
    title: 'The mattebox-player element: attributes and controls',
    description:
      'Every attribute, property and event of <mattebox-player>, and its controls: seek bar, quality, subtitles, audio, data saver, thumbnails and casting.',
  },
  'player/cdn': {
    title: 'HLS and DASH player from a CDN script tag',
    description:
      'Add the Mattebox player to a page with two script tags, without a bundler: the global, subresource integrity, and DRM on a native session.',
  },
  'player/languages': {
    title: 'Translate the video player controls (i18n)',
    description:
      'The controls of the Mattebox player in English and 11 other languages: register the locales you need, change a label, or add a language of your own.',
  },
  'player/blocks-and-markers': {
    title: 'Skip intro, markers and blocked videos in the player',
    description:
      'Give the player data the stream does not carry: skip intro and credits, blocked ranges, and a message in place of a video the viewer cannot watch.',
  },
  'player/fallback-and-versions': {
    title: 'Source fallback and sign language video versions',
    description:
      'Give the player several sources for one programme: it tries the next one when a source fails, and offers versions such as sign language in a menu.',
  },
  'player/trackers': {
    title: 'Add video analytics to the player with trackers',
    description:
      'Write a tracker the player starts and stops with each programme, to send playback data to your analytics. With the session and device identifiers.',
  },
  'player-core': {
    title: 'Headless video player core for HLS and DASH: docs',
    description:
      'The docs of @mattebox/player-core, the player without an interface: source handlers, sessions, and connectors to your content API.',
  },
  'player-core/handlers': {
    title: 'Source handlers: engine or native HLS playback',
    description:
      'How the player decides what plays a source: the engine or the browser, native HLS on Safari, AirPlay, several sources, and what happens on a failure.',
  },
  'player-core/connectors': {
    title: 'Connect the video player to your content API',
    description:
      'A connector turns a programme id from your content API into sources, metadata, chapters and markers. With preloading, errors and abort signals.',
  },
  playlist: {
    title: 'Video playlist for the web player: docs',
    description:
      'The docs of @mattebox/player-playlist: next and previous, repeat, shuffle, preloading of the next item, and an up next card with a countdown.',
  },
  'playlist/playlist': {
    title: 'Add a video playlist with an up next card',
    description:
      'Play a list of HLS or DASH sources in one player, from markup or from a script: next, previous, repeat, shuffle, preload and an up next card.',
  },
  ads: {
    title: 'VAST, VMAP and SCTE-35 ads in the player: docs',
    description:
      'The docs of @mattebox/player-ads: HLS interstitials, DASH alternative MPD, SCTE-35, VAST and VMAP, with the ad controls and the tracking beacons.',
  },
  'ads/ads': {
    title: 'Play VAST, VMAP and SCTE-35 ads in HLS and DASH',
    description:
      'Add ad breaks to the Mattebox player from the stream or from an ad server: HLS interstitials, SCTE-35, VAST and VMAP, with beacons and ad controls.',
  },
  preferences: {
    title: 'Remember viewer settings in the player: docs',
    description:
      "The docs of @mattebox/player-preferences, which keeps the viewer's audio, subtitles, volume, speed and quality from one programme to the next.",
  },
  'preferences/preferences': {
    title: 'Save volume, subtitles and quality between videos',
    description:
      "Keep the viewer's language, subtitle look, volume, speed and quality across programmes and visits, with a choice of storage and a consent check.",
  },
  'live-captions': {
    title: 'Captions from speech recognition: docs',
    description:
      "The docs of @mattebox/player-live-captions, which writes captions from the video's own audio with the browser's speech recognition.",
  },
  'live-captions/live-captions': {
    title: 'Generate live captions from video audio in the browser',
    description:
      'Caption a video that has no subtitles: the browser recognizes the speech and the player draws the text. With the languages and the browser support.',
  },
  transcript: {
    title: 'Searchable video transcript panel: docs',
    description:
      'The docs of @mattebox/player-transcript, a panel that lists the subtitles of a video, searches them, and seeks to the line you choose.',
  },
  'transcript/transcript': {
    title: 'Add a searchable transcript to a video',
    description:
      'Show the subtitles of an HLS or DASH video as a list the viewer can search and use to seek, in a panel over the player or beside it.',
  },
  'subtitle-translation': {
    title: 'Translate subtitles in the browser: docs',
    description:
      "The docs of @mattebox/player-subtitle-translation, which translates a video's subtitles on the viewer's device with the browser's Translator API.",
  },
  'subtitle-translation/subtitle-translation': {
    title: 'Translate video subtitles with the Translator API',
    description:
      "Offer subtitles in a language the stream lacks: the browser translates the cues on the viewer's device. With the languages and the browser support.",
  },
  '360': {
    title: '360° video player for HLS and DASH: docs',
    description:
      'The docs of @mattebox/player-360, which shows 360° and 180° video in the browser with WebGL and in a VR headset with WebXR.',
  },
  '360/360-video': {
    title: 'Play 360° video in the browser with WebGL and WebXR',
    description:
      'Show equirectangular 360° and 180° video from HLS or DASH: turn the view by drag, keyboard, gamepad or motion, or watch it in a VR headset.',
  },
  diagnostics: {
    title: 'Stats panel for the video player: docs',
    description:
      'The docs of @mattebox/player-diagnostics, a panel inside the player with playback stats, charts, the engine state and what the browser supports.',
  },
  'diagnostics/diagnostics': {
    title: 'Add a "stats for nerds" panel to a video player',
    description:
      'Show buffer, bitrate, dropped frames, codecs, DRM and browser support inside the player, and export a report to attach to a bug.',
  },
  tv: {
    title: 'Smart TV player for Tizen and webOS: docs',
    description:
      'The docs of @mattebox/player-spatial-nav: remote control and gamepad navigation for the web player on Samsung Tizen, LG webOS and other TVs.',
  },
  'tv/tv': {
    title: 'Run the web player on Samsung Tizen and LG webOS TVs',
    description:
      'Make the player work with a TV remote: focus navigation, seek previews, the key codes of Tizen and webOS, and game controllers.',
  },
  'cast-sender': {
    title: 'Chromecast sender for the web player: docs',
    description:
      'The docs of @mattebox/player-cast: a Google Cast button for a web page, and the controls that drive the Chromecast while it plays.',
  },
  'cast-sender/casting': {
    title: 'Add a Chromecast sender button to a web video player',
    description:
      'Cast an HLS or DASH video from a web page to a Chromecast: the cast button, your receiver application id, and what the controls do during a cast.',
  },
  'cast-receiver': {
    title: 'Custom Chromecast receiver for HLS and DASH: docs',
    description:
      'The docs of @mattebox/cast-receiver, which connects the Google Cast receiver framework (CAF) to the Mattebox player.',
  },
  'cast-receiver/getting-started': {
    title: 'Build a custom Chromecast receiver page',
    description:
      'Write a web receiver for Google Cast: load the receiver framework, place the player, choose an engine preset, and show the metadata and an idle screen.',
  },
  'cast-receiver/loads': {
    title: 'Handle LOAD messages in a Chromecast receiver',
    description:
      'What a custom receiver does with a Cast LOAD request: customData, Widevine licenses, tokens, tracks, live streams, media status and errors.',
  },
  'cast-receiver/deployment': {
    title: 'Host, register and test a Chromecast receiver',
    description:
      'Serve a receiver page over HTTPS, register it in the Google Cast developer console, connect a sender, and test it in a browser without a device.',
  },
  videojs: {
    title: 'HLS and DASH adapter for Video.js 10: docs',
    description:
      'The docs of @mattebox/videojs, a media element for HTML and a media component for React that play HLS and DASH in Video.js 10.',
  },
  'videojs/html': {
    title: 'Play HLS in Video.js 10 with HTML',
    description:
      'Add the mattebox-video element to the Video.js 10 player: install it, choose a preset, play on demand and live streams, and change the source.',
  },
  'videojs/react': {
    title: 'Play HLS in Video.js 10 with React',
    description:
      'Use the MatteboxVideo component in the Video.js 10 player for React: install it, pass props, reach the engine, and render on a server.',
  },
  'videojs/stages': {
    title: 'Presets for Video.js 10: HLS, DASH, DRM, low latency',
    description:
      'Choose what the Video.js adapter plays: a preset for HLS, DASH, MPEG-TS, DRM or low latency, or a list of engine stages of your own.',
  },
  'videojs/sources-and-drm': {
    title: 'Sources and DRM in Video.js 10',
    description:
      'Set the source, its type and a start position in Video.js 10 with Mattebox, cap the automatic quality, and play Widevine, PlayReady and FairPlay streams.',
  },
  'videojs/what-videojs-receives': {
    title: 'Quality, audio and captions menus in Video.js 10',
    description:
      'What the Video.js 10 menus show from an HLS or DASH stream played by Mattebox: qualities, audio tracks, captions, errors and the live state.',
  },
  'videojs/chapters-and-scrub-images': {
    title: 'Chapters and thumbnails in Video.js 10',
    description:
      'Show chapters and scrub images on the Video.js 10 time slider, from the HLS or DASH manifest, from a file, or from track elements.',
  },
  'videojs/engine-features': {
    title: 'Use the Mattebox engine API inside Video.js 10',
    description:
      'Reach the engine behind the Video.js adapter for what the player interface does not show: wall clock time, statistics, tracks and events.',
  },
  'videojs/limits': {
    title: 'Limits of the Mattebox adapter for Video.js 10',
    description:
      'What the Video.js adapter depends on, where it guesses, and what it does late, so you can check your case before you use it.',
  },
  'videojs/live-seek-bar': {
    title: 'DVR seek bar for live streams in Video.js 10',
    description:
      'Add a seek bar to the live player of Video.js 10 so viewers can go back in a live stream. An example to copy, in HTML and in React.',
  },
  'videojs/audio': {
    title: 'Audio player for HLS and DASH in Video.js 10',
    description:
      'Play an HLS or DASH audio stream in the audio player of Video.js 10, on demand or live, in HTML and in React.',
  },
};

/**
 * The head of a page of the docs.
 *
 * @param book - The book's id.
 * @param slug - The chapter's slug, or nothing for the book's home.
 * @returns The title and the description.
 */
export function searchEntry(book: string, slug?: string): SearchEntry {
  const key = slug === undefined ? book : `${book}/${slug}`;
  const entry = searchEntries[key];
  if (entry === undefined) throw new Error(`No search entry for ${key} in src/data/search.ts.`);
  return entry;
}
