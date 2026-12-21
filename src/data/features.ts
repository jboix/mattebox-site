/**
 * What Mattebox supports, as the Features page lists it. Each row gives the deliverable that
 * provides the feature and the chapter that documents it, so a claim on the page is one click
 * from its proof.
 */

/** One supported feature. */
interface Feature {
  readonly name: string;
  /** One line on what it does, when the name does not say it. */
  readonly note?: string;
  /** The ids of the books whose deliverable provides it. */
  readonly by: readonly string[];
  /**
   * The chapter that documents it: a book's id, a chapter's slug, and the heading of the section
   * that covers it, when one does. The build's link check fails when the heading is not there.
   */
  readonly doc: readonly [book: string, chapter: string, section?: string];
}

/** A group of features. */
export interface FeatureGroup {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly features: readonly Feature[];
}

const engine = ['engine'] as const;
const player = ['player'] as const;

export const featureGroups: readonly FeatureGroup[] = [
  {
    id: 'protocols',
    title: 'Protocols and formats',
    summary: 'One engine reads HLS and DASH, in the containers streams are packaged in.',
    features: [
      {
        name: 'HLS with fragmented MP4 (CMAF)',
        by: engine,
        doc: ['engine', 'hls-and-dash', 'Segment formats'],
      },
      {
        name: 'DASH on demand and live',
        by: engine,
        doc: ['engine', 'hls-and-dash', 'Protocol adapters'],
      },
      {
        name: 'WebM in DASH',
        note: 'VP9, AV1, Opus and Vorbis, played by the browser as they are',
        by: engine,
        doc: ['engine', 'hls-and-dash', 'WebM in DASH'],
      },
      {
        name: 'Multi-period DASH',
        note: 'Played as one presentation',
        by: engine,
        doc: ['engine', 'hls-and-dash', 'Multi-period MPDs'],
      },
      {
        name: 'HLS with MPEG-TS segments',
        note: 'Rewrapped as fragmented MP4 in a Worker',
        by: engine,
        doc: ['engine', 'legacy-transport-streams', 'Container stages'],
      },
      {
        name: 'HEVC in MPEG-TS segments',
        note: 'Rewrapped as an hvc1 track',
        by: engine,
        doc: ['engine', 'legacy-transport-streams', 'HEVC'],
      },
      {
        name: 'Packed audio (AAC with ID3)',
        by: engine,
        doc: ['engine', 'legacy-transport-streams', 'Container stages'],
      },
      {
        name: 'AES-128 encrypted segments',
        by: engine,
        doc: ['engine', 'legacy-transport-streams', 'The aes-128 stage'],
      },
      {
        name: 'Codec detection from the init segment',
        note: 'For a playlist that declares none',
        by: engine,
        doc: ['engine', 'legacy-transport-streams', 'The codec-probe stage'],
      },
      {
        name: 'Native HLS in Safari',
        note: 'The player hands HLS to the browser where that is better',
        by: player,
        doc: ['player', 'the-element', 'Native HLS in Safari'],
      },
      {
        name: 'Progressive MP4 and MP3',
        note: "Through the browser's own playback",
        by: ['player-core', 'player'],
        doc: ['player-core', 'handlers', 'matteboxHandler and nativeHandler'],
      },
      {
        name: 'Safari on iPhone and iPad',
        note: 'Through ManagedMediaSource, from iOS 17.1',
        by: engine,
        doc: ['engine', 'getting-started', 'Requirements'],
      },
    ],
  },
  {
    id: 'live',
    title: 'Live',
    summary: 'Sliding windows, the live edge, and wall-clock time.',
    features: [
      {
        name: 'Live HLS and live DASH',
        by: engine,
        doc: ['engine', 'live-streaming', 'Live adapters'],
      },
      { name: 'DVR window', by: engine, doc: ['engine', 'live-streaming', 'engine.live'] },
      {
        name: 'Low-latency HLS',
        note: 'Parts, preload hints, blocking reloads and delta updates',
        by: engine,
        doc: ['engine', 'live-streaming', 'Low-latency HLS'],
      },
      {
        name: 'Low-latency DASH',
        note: 'Early requests, and chunked segments appended as they arrive',
        by: engine,
        doc: ['engine', 'live-streaming', 'Low-latency DASH'],
      },
      {
        name: 'Live catch-up',
        note: 'Playback speeds up or slows down to hold a target latency',
        by: engine,
        doc: ['engine', 'live-streaming', 'Live catch-up'],
      },
      {
        name: 'Jump to live',
        by: [...engine, ...player],
        doc: ['engine', 'live-streaming', 'engine.live'],
      },
      {
        name: 'Live latency measurement',
        by: engine,
        doc: ['engine', 'live-streaming', 'engine.live'],
      },
      { name: 'Program date time', by: engine, doc: ['engine', 'live-streaming', 'The pdt stage'] },
      {
        name: 'CMAF timing',
        note: "Lands a segment at its playlist time, whatever the packager's clock",
        by: engine,
        doc: ['engine', 'live-streaming', 'The cmaf-timing stage'],
      },
    ],
  },
  {
    id: 'quality',
    title: 'Quality',
    summary: 'Adaptive bitrate you can constrain, pin, and read.',
    features: [
      {
        name: 'Adaptive bitrate',
        note: 'From throughput and buffer, with an emergency floor',
        by: engine,
        doc: ['engine', 'quality-and-abr', 'The abr stage'],
      },
      {
        name: "Quality capped to the player's size",
        by: engine,
        doc: ['engine', 'quality-and-abr', 'The abr stage'],
      },
      {
        name: 'Quality constraints and pins',
        by: engine,
        doc: ['engine', 'quality-and-abr', 'Constraints'],
      },
      {
        name: 'Codec switching',
        by: engine,
        doc: ['engine', 'quality-and-abr', 'The codec-switch stage'],
      },
      {
        name: 'Video tracks',
        note: 'Versions of the picture, such as a sign-language version, apart from the qualities',
        by: engine,
        doc: ['engine', 'audio-and-text', 'Video tracks'],
      },
      {
        name: 'Quality switch timing',
        note: 'At the next segment, soon, or now',
        by: engine,
        doc: ['engine', 'quality-and-abr', 'How selection works'],
      },
      {
        name: 'HDR by capability',
        note: 'PQ and HLG only where the screen and decoder show them',
        by: engine,
        doc: ['engine', 'quality-and-abr', 'The hdr stage'],
      },
      { name: 'Quality menu', by: player, doc: ['player', 'the-element', 'Control elements'] },
      {
        name: 'Rendition marks in the quality menu',
        note: 'HD, 4K, 8K, the frame rate, HDR and Dolby Vision beside each rendition, read from the stream',
        by: player,
        doc: ['player', 'the-element', 'Quality names'],
      },
      {
        name: 'Data saver',
        note: 'Three levels in the quality menu. Each is a cap on the bitrate that you set, and shows the data an hour takes',
        by: player,
        doc: ['player', 'the-element', 'Data saver: the saver attribute'],
      },
      {
        name: 'Video menu',
        note: 'The versions in the manifest, and versions at their own URLs',
        by: player,
        doc: ['player', 'the-element', 'Video versions'],
      },
    ],
  },
  {
    id: 'drm',
    title: 'DRM',
    summary: 'Every major key system, in the engine or on a native session.',
    features: [
      { name: 'Widevine', by: engine, doc: ['engine', 'drm', 'EME stages'] },
      { name: 'PlayReady', by: engine, doc: ['engine', 'drm', 'EME stages'] },
      { name: 'FairPlay', by: engine, doc: ['engine', 'drm', 'FairPlay'] },
      {
        name: 'WisePlay',
        note: 'On Huawei devices',
        by: engine,
        doc: ['engine', 'drm', 'WisePlay'],
      },
      { name: 'ClearKey', by: engine, doc: ['engine', 'drm', 'ClearKey'] },
      { name: 'License renewal', by: engine, doc: ['engine', 'drm', 'License renewal'] },
      {
        name: 'Custom license requests',
        note: 'An async function in place of the built-in request',
        by: engine,
        doc: ['engine', 'drm', 'Your own license request'],
      },
      {
        name: 'License request retries',
        note: 'With the timeouts, delays and backoff you set',
        by: engine,
        doc: ['engine', 'drm', 'Retries'],
      },
      {
        name: 'Concurrent stream limits',
        note: 'Key sessions are released on suspend, for a rights server that counts streams',
        by: engine,
        doc: ['engine', 'drm', 'Release on suspend'],
      },
      {
        name: 'License servers per key system and source',
        by: engine,
        doc: ['engine', 'drm', 'License servers'],
      },
      {
        name: 'DRM for native HLS',
        note: 'For a native HLS session in Safari',
        by: [...engine, ...player],
        doc: ['engine', 'drm', 'DRM without the engine'],
      },
      {
        name: 'DRM badge in the controls',
        by: player,
        doc: ['player', 'the-element', 'Control elements'],
      },
    ],
  },
  {
    id: 'text',
    title: 'Subtitles and captions',
    summary: 'The formats broadcast and streaming both use.',
    features: [
      { name: 'WebVTT', by: engine, doc: ['engine', 'audio-and-text', 'WebVTT subtitles'] },
      {
        name: 'Segmented WebVTT',
        by: engine,
        doc: ['engine', 'audio-and-text', 'WebVTT subtitles'],
      },
      { name: 'TTML', by: engine, doc: ['engine', 'audio-and-text', 'TTML subtitles'] },
      {
        name: 'IMSC1 image subtitles',
        note: 'PNG subtitles, drawn over the video',
        by: engine,
        doc: ['engine', 'audio-and-text', 'Image subtitles'],
      },
      {
        name: 'CEA-608 captions',
        by: engine,
        doc: ['engine', 'audio-and-text', 'CEA-608 captions'],
      },
      {
        name: 'CEA-708 captions',
        by: engine,
        doc: ['engine', 'audio-and-text', 'CEA-708 captions'],
      },
      {
        name: 'Forced subtitles',
        by: engine,
        doc: ['engine', 'audio-and-text', 'Forced subtitles'],
      },
      {
        name: 'Native text tracks',
        note: "In step with the browser's caption menu",
        by: engine,
        doc: ['engine', 'audio-and-text', 'engine.tracks'],
      },
      {
        name: 'Live captions from speech',
        note: "Written on the device from the video's own sound, in Chrome",
        by: ['live-captions'],
        doc: ['live-captions', 'live-captions', 'Elements'],
      },
      {
        name: 'Subtitle translation',
        note: "The subtitles that show, in a language the stream lacks. The browser's Translator API translates them on the device, in Chrome and Edge on a desktop",
        by: ['subtitle-translation'],
        doc: ['subtitle-translation', 'subtitle-translation', 'Subtitles menu row'],
      },
      {
        name: 'Transcript with a search',
        note: 'The subtitles as a list of lines. A press on a line seeks to it, and the matches of a search are marked on the seek bar',
        by: ['transcript', ...engine],
        doc: ['transcript', 'transcript', 'The mbx-transcript panel'],
      },
      {
        name: 'Transcript search of your own',
        note: 'A function of your page answers the search, from your server',
        by: ['transcript'],
        doc: ['transcript', 'transcript', 'Custom search: the search property'],
      },
      {
        name: 'Text of your own over the picture',
        note: 'An element of your page gives the lines. The player draws them in the size and the background the viewer chose for the subtitles',
        by: player,
        doc: ['player', 'the-element', 'Text over the picture: player.captions'],
      },
      {
        name: 'Subtitle size and background',
        note: 'Set by the viewer in the subtitles menu',
        by: player,
        doc: ['player', 'the-element', 'Control elements'],
      },
    ],
  },
  {
    id: 'audio',
    title: 'Audio',
    summary: 'Alternate soundtracks, named for a menu.',
    features: [
      {
        name: 'Alternate audio',
        by: engine,
        doc: ['engine', 'audio-and-text', 'The alt-audio stage'],
      },
      {
        name: 'Localized track names',
        note: 'From the HLS localization dictionary',
        by: engine,
        doc: ['engine', 'audio-and-text', 'Track names'],
      },
      {
        name: 'Audio description and SDH labels',
        by: [...engine, ...player],
        doc: ['engine', 'audio-and-text', 'Track names'],
      },
      {
        name: 'Channel layout of each track',
        note: 'For a label such as "English (5.1)"',
        by: engine,
        doc: ['engine', 'audio-and-text', 'engine.tracks'],
      },
      { name: 'Audio menu', by: player, doc: ['player', 'the-element', 'Control elements'] },
      { name: 'Audio-only sources', by: player, doc: ['player', 'the-element', 'Attributes'] },
    ],
  },
  {
    id: 'navigation',
    title: 'Navigation in the content',
    summary: 'What a viewer scrubs, skips and jumps with.',
    features: [
      {
        name: 'Thumbnails',
        note: 'From the manifest or a WebVTT sprite track',
        by: [...engine, ...player],
        doc: ['engine', 'thumbnails', 'Sources'],
      },
      {
        name: 'Chapters',
        note: 'From the manifest, a file, or your own data',
        by: [...engine, ...player],
        doc: ['engine', 'chapters', 'engine.chapters'],
      },
      {
        name: 'Trick play',
        note: 'Fast forward and rewind on the I-frame track',
        by: [...engine, ...player],
        doc: ['engine', 'trick-play', 'engine.trick'],
      },
      {
        name: 'Scrubbing',
        note: 'The picture shows the key frame under the pointer during a drag',
        by: [...engine, ...player],
        doc: ['engine', 'trick-play', 'Scrubbing'],
      },
      {
        name: 'Frame previews from the stream',
        note: 'A key frame decoded from the I-frame track, for a stream with no thumbnails',
        by: [...engine, ...player],
        doc: ['engine', 'trick-play', 'Frame previews'],
      },
      {
        name: 'Timed metadata',
        note: 'Date ranges, DASH events, ID3, emsg, with an SCTE-35 summary',
        by: engine,
        doc: ['engine', 'audio-and-text', 'Timed metadata'],
      },
      {
        name: 'Skip intro and credits',
        note: 'Markers on the seek bar and a button',
        by: player,
        doc: ['player', 'blocks-and-markers', 'Markers: player.markers'],
      },
      {
        name: 'Blocked ranges',
        note: 'Playback moves past them, and the seek bar says why',
        by: player,
        doc: ['player', 'blocks-and-markers', 'Blocks: player.block()'],
      },
      { name: 'Chapters menu', by: player, doc: ['player', 'the-element', 'Control elements'] },
      {
        name: 'Skip back and forward buttons',
        note: 'By the seconds you set',
        by: player,
        doc: ['player', 'the-element', 'Control elements'],
      },
      {
        name: 'Seek preview over the bar',
        by: player,
        doc: ['player', 'the-element', 'Seek preview pictures: the preview attribute'],
      },
    ],
  },
  {
    id: 'network',
    title: 'Network',
    summary: 'Hooks on every request, and the CDN standards.',
    features: [
      {
        name: 'Request and response hooks',
        by: engine,
        doc: ['engine', 'network-and-cdn', 'Transport options'],
      },
      {
        name: 'Retries and recovery',
        by: engine,
        doc: ['engine', 'events-and-errors', 'The recovery stage'],
      },
      {
        name: 'Stall recovery and gap jumping',
        note: 'Nudges the playhead, flushes and refetches, or jumps a small gap',
        by: engine,
        doc: ['engine', 'events-and-errors', 'The recovery stage'],
      },
      {
        name: 'Suspend and resume',
        note: 'Stops every request while the source stays loaded',
        by: engine,
        doc: ['engine', 'getting-started', 'Suspend and resume'],
      },
      {
        name: 'CMCD',
        note: 'As a query argument or as headers',
        by: engine,
        doc: ['engine', 'network-and-cdn', 'The cmcd stage'],
      },
      { name: 'CMSD', by: engine, doc: ['engine', 'network-and-cdn', 'The cmsd stage'] },
      {
        name: 'Content steering',
        by: engine,
        doc: ['engine', 'network-and-cdn', 'The content-steering stage'],
      },
      {
        name: 'Preloading of the next source',
        note: 'The manifest, or its first segments too',
        by: engine,
        doc: ['engine', 'getting-started', 'Preload the next source'],
      },
      {
        name: 'Source fallback',
        by: ['player-core', 'player'],
        doc: ['player', 'fallback-and-versions', 'Source fallback'],
      },
      {
        name: 'Source switch in place',
        note: 'Another URL of the same programme, with the last frame and the controls held',
        by: player,
        doc: ['player', 'fallback-and-versions', 'Video versions: mbx-video-track'],
      },
    ],
  },
  {
    id: 'controls',
    title: 'The player',
    summary: 'A custom element and the controls you place inside it.',
    features: [
      {
        name: 'Framework-free custom element',
        by: player,
        doc: ['player', 'getting-started', 'The element'],
      },
      {
        name: 'Composable controls',
        note: 'Play, seek, volume, menus, time, title, spinner, error screen',
        by: player,
        doc: ['player', 'the-element', 'Per-control imports'],
      },
      {
        name: 'Styling with parts and tokens',
        by: player,
        doc: ['player', 'the-element', 'Styling'],
      },
      { name: 'Labels in any language', by: player, doc: ['player', 'the-element', 'Labels'] },
      {
        name: 'Controls in 12 languages',
        note: "Each loaded only when a player shows it, following the page's lang",
        by: player,
        doc: ['player', 'languages', 'addLocale'],
      },
      {
        name: 'Blocked content messages',
        note: "A geoblock or an age rule, in the viewer's language, over the picture",
        by: player,
        doc: ['player', 'blocks-and-markers', 'Blocks: player.block()'],
      },
      {
        name: 'Persistent viewer preferences',
        note: 'Tracks, volume, rate, quality and subtitle look',
        by: ['preferences'],
        doc: ['preferences', 'preferences', 'The store: preferences()'],
      },
      {
        name: 'Keyboard and media keys',
        by: player,
        doc: ['player', 'the-element', 'Keyboard shortcuts'],
      },
      {
        name: 'Touch controls',
        note: 'A tap shows or hides the bar, and a click still plays or pauses',
        by: player,
        doc: ['player', 'the-element', 'Click and tap on the video'],
      },
      {
        name: 'Screen reader support',
        note: 'Every control has a name, and the sliders announce their value in words',
        by: player,
        doc: ['player', 'the-element', 'Labels'],
      },
      {
        name: 'Responsive control bar',
        note: 'On a narrow player the bar hides the least important first',
        by: player,
        doc: ['player', 'the-element', 'Responsive collapse: the priority attribute'],
      },
      {
        name: 'Custom icons and controls',
        by: player,
        doc: ['player', 'the-element', 'Write your own control'],
      },
      {
        name: 'Menu items of your own',
        note: 'An element inside a menu adds items, lists and links to it',
        by: player,
        doc: ['player', 'the-element', 'Add items to a menu: menuAddition()'],
      },
      {
        name: 'Settings menu',
        note: 'One button for several menus. Each menu inside is a row that opens its page',
        by: player,
        doc: ['player', 'the-element', 'Settings menu: mbx-settings-menu'],
      },
      {
        name: 'Controls outside the player',
        note: 'A button, a seek bar, a menu or a panel anywhere in the page names its player with a for attribute',
        by: player,
        doc: ['player', 'the-element', 'Controls outside the player: the for attribute'],
      },
      {
        name: 'Layouts by player width',
        note: "A compact, a regular and a wide layout, from the player's own width",
        by: player,
        doc: ['player', 'the-element', 'Layout tiers: compact, regular, wide'],
      },
      {
        name: 'Fullscreen and picture in picture',
        by: player,
        doc: ['player', 'the-element', 'Control elements'],
      },
      {
        name: 'AirPlay',
        by: player,
        doc: ['player', 'the-element', 'Casting'],
      },
      {
        name: 'Playback speed menu',
        by: player,
        doc: ['player', 'the-element', 'Control elements'],
      },
      {
        name: '360° video',
        note: 'Equirectangular and 180°, turned by a drag, the W, A, S and D keys, a game controller or the device',
        by: ['360', ...engine],
        doc: ['360', '360-video', 'The mbx-360 element'],
      },
      {
        name: 'Stereoscopic 360° video',
        note: 'A frame that holds a picture for each eye, top and bottom or side by side. Each eye gets its own in a headset and on the split screen',
        by: ['360', ...engine],
        doc: ['360', '360-video', 'Frame packing'],
      },
      {
        name: '360° video in a WebXR headset',
        note: 'A button shows the view in the headset, and the viewer looks around with their head',
        by: ['360'],
        doc: ['360', '360-video', 'WebXR'],
      },
      {
        name: '360° video split in two for a phone in a viewer',
        note: 'One half of the screen for each eye, where the page turns it on. Not on an iPhone',
        by: ['360'],
        doc: ['360', '360-video', 'Split screen (stereo)'],
      },
      {
        name: 'Headless core',
        note: 'For a page that writes its own interface',
        by: ['player-core'],
        doc: ['player-core', 'handlers', 'The handler chain'],
      },
      {
        name: 'CDN script tags',
        by: [...engine, ...player],
        doc: ['player', 'cdn', 'Script tags'],
      },
    ],
  },
  {
    id: 'connectors',
    title: 'Your content and your analytics',
    summary:
      'You load a programme by its id or its data, and you add the trackers your page needs.',
    features: [
      {
        name: 'Content API connectors',
        note: 'A programme id in src, which your connector resolves to what plays',
        by: ['player-core', 'player'],
        doc: ['player-core', 'connectors', 'The Connector interface'],
      },
      {
        name: 'Preloaded programme data',
        note: 'Resolved without a fetch, from your cache, your server or a fixture',
        by: ['player-core', 'player'],
        doc: ['player-core', 'connectors', 'Load with data: skip fetch'],
      },
      {
        name: 'Next programme resolved ahead',
        note: 'A preload or the playlist resolves it, so its start asks your API nothing',
        by: ['player-core', 'playlist'],
        doc: ['player-core', 'connectors', 'Preload a programme: player.preload()'],
      },
      {
        name: 'Metadata from your API',
        note: 'Title, poster, chapters and markers',
        by: player,
        doc: ['player-core', 'connectors', 'The Connector interface'],
      },
      {
        name: 'Analytics trackers',
        note: 'The player starts and stops them at each programme; your page decides when',
        by: player,
        doc: ['player', 'trackers', 'The Tracker interface'],
      },
      {
        name: 'Session and device IDs',
        note: 'Shown in the diagnostics panel and its report',
        by: ['player', 'diagnostics'],
        doc: ['player', 'trackers', 'sessionId() and deviceId()'],
      },
    ],
  },
  {
    id: 'ads',
    title: 'Ads',
    summary: 'The breaks your stream signals, and the ads your ad server returns.',
    features: [
      {
        name: 'HLS interstitials',
        note: 'Pre-, mid- and post-rolls, asset lists, and the skip and jump rules',
        by: [...engine, 'ads'],
        doc: ['engine', 'interstitials', 'What the stage reads'],
      },
      {
        name: 'DASH alternative MPD',
        note: 'Insert and replace, and List MPDs with their callback beacons',
        by: [...engine, 'ads'],
        doc: ['engine', 'interstitials', 'What the stage reads'],
      },
      {
        name: 'SCTE-35 breaks',
        note: 'From HLS tags, DASH events and emsg boxes',
        by: [...engine, 'ads'],
        doc: ['engine', 'interstitials', 'What a SCTE-35 span is'],
      },
      {
        name: 'Promos, credits and chapters from SCTE-35',
        note: 'Promos show as promos, credits give Skip intro and Skip credits',
        by: [...engine, 'ads'],
        doc: ['ads', 'ads', 'Stitched breaks and SCTE-35 segmentation types'],
      },
      {
        name: 'SVTA2053 ad creatives',
        note: 'The beacons, skip and click of ads stitched into the stream',
        by: [...engine, 'ads'],
        doc: ['engine', 'interstitials', 'What the stage reads'],
      },
      {
        name: 'VAST 2 to 4.3',
        note: "Wrappers, pods and skip offsets; HLS, DASH and MP4 ads on the player's own video",
        by: ['ads'],
        doc: ['ads', 'ads', 'Ad sources: HLS interstitials, DASH, VMAP, VAST, SCTE-35'],
      },
      {
        name: 'VMAP 1.0.1',
        note: 'Pre-, mid- and post-rolls from one schedule',
        by: ['ads'],
        doc: ['ads', 'ads', 'Ad sources: HLS interstitials, DASH, VMAP, VAST, SCTE-35'],
      },
      {
        name: 'Scheduled ad breaks',
        note: 'From your own ad decisions, with a VAST or a stream for each',
        by: ['ads'],
        doc: ['ads', 'ads', 'Ad sources: HLS interstitials, DASH, VMAP, VAST, SCTE-35'],
      },
      {
        name: 'Ad decisions for live cue-outs',
        note: 'A VAST for each SCTE-35 break',
        by: ['ads'],
        doc: ['ads', 'ads', 'Stitched breaks and SCTE-35 segmentation types'],
      },
      {
        name: 'Ad beacons',
        note: 'Impressions, quartiles, clicks, errors and viewability, with the VAST macros',
        by: ['ads'],
        doc: ['ads', 'ads', 'VAST and VMAP beacons and macros'],
      },
      {
        name: 'Ad controls in 12 languages',
        note: "The label, the skip button, the progress and the advertiser's link",
        by: ['ads'],
        doc: ['ads', 'ads', 'Localization and announcements'],
      },
      {
        name: 'Ad breaks on the seek bar',
        by: [...player, 'ads'],
        doc: ['ads', 'ads', 'Player state and controls during an ad'],
      },
    ],
  },
  {
    id: 'playlist',
    title: 'Playlist',
    summary: 'A list of items, from markup or from a script.',
    features: [
      {
        name: 'Next, previous, repeat and shuffle',
        by: ['playlist'],
        doc: ['playlist', 'playlist', 'Advance, repeat, shuffle and preload'],
      },
      { name: 'Playlist panel', by: ['playlist'], doc: ['playlist', 'playlist', 'The list panel'] },
      {
        name: 'Up next card with a countdown',
        by: ['playlist'],
        doc: ['playlist', 'playlist', 'mbx-up-next'],
      },
      {
        name: 'Next item preload',
        by: ['playlist'],
        doc: ['playlist', 'playlist', 'Advance, repeat, shuffle and preload'],
      },
      {
        name: 'Lock screen and media keys',
        note: 'Next and previous through the Media Session API',
        by: ['playlist'],
        doc: ['playlist', 'playlist', 'Script: createPlaylist'],
      },
      {
        name: 'Failed items skipped',
        by: ['playlist'],
        doc: ['playlist', 'playlist', 'Advance, repeat, shuffle and preload'],
      },
    ],
  },
  {
    id: 'tv',
    title: 'TV and casting',
    summary: 'The living room: remotes, Chromecast, and 2021 TVs.',
    features: [
      {
        name: 'Samsung Tizen and LG webOS, from 2021 models',
        note: 'The floor is Chromium 76',
        by: [...engine, 'tv'],
        doc: ['tv', 'tv', 'Supported TVs'],
      },
      {
        name: 'Remote control navigation',
        by: ['tv'],
        doc: ['tv', 'tv', 'Focus navigation: mbx-spatial-nav'],
      },
      {
        name: 'Remote seeking',
        note: 'The keys move a target, and Enter seeks to it',
        by: ['tv'],
        doc: ['tv', 'tv', 'Seek preview: the key-mode attribute'],
      },
      {
        name: 'Game controllers',
        note: 'PlayStation, Xbox and Nintendo pads, with buttons you remap',
        by: ['tv'],
        doc: ['tv', 'tv', 'Gamepad: mbx-gamepad'],
      },
      { name: 'Chromecast sender', by: ['cast-sender'], doc: ['cast-sender', 'casting'] },
      {
        name: 'DRM and signed URLs on the Chromecast',
        note: 'The sender passes the license servers and headers, and a new token on a 401',
        by: ['cast-sender', 'cast-receiver'],
        doc: ['cast-sender', 'casting'],
      },
      {
        name: "The player's own controls during a cast",
        note: 'Play, the seek bar, the volume, the chapters and the skips drive the device',
        by: [...player, 'cast-sender'],
        doc: ['cast-sender', 'casting'],
      },
      {
        name: 'The programme on the receiver',
        note: 'Title, poster, markers and chapters, or a load through your own connector',
        by: ['cast-sender', 'cast-receiver'],
        doc: ['cast-receiver', 'loads', 'Connectors and the programme'],
      },
      {
        name: 'Chromecast receiver',
        note: "A bridge to Google's receiver framework, with hooks",
        by: ['cast-receiver'],
        doc: ['cast-receiver', 'getting-started', 'The Receiver object'],
      },
    ],
  },
  {
    id: 'videojs',
    title: 'In Video.js',
    summary: 'The engine as the media of a Video.js 10 player. You keep your player and its skin.',
    features: [
      {
        name: 'Media element for Video.js 10',
        note: '<mattebox-video> goes where Video.js takes a <video>, and the controls of the skin drive the engine',
        by: ['videojs', ...engine],
        doc: ['videojs', 'html', 'Add the player'],
      },
      {
        name: 'Media component for React',
        note: 'MatteboxVideo in the player of @videojs/react, under StrictMode and with server rendering',
        by: ['videojs'],
        doc: ['videojs', 'react', 'Render the component'],
      },
      {
        name: 'An engine preset per import',
        note: 'The import names the preset, and your bundle gets its stages and no others',
        by: ['videojs', ...engine],
        doc: ['videojs', 'stages', 'Presets'],
      },
      {
        name: 'Quality, audio and captions menus of the Video.js skin',
        note: 'They list what the stream has, and a pick selects it in the engine',
        by: ['videojs'],
        doc: ['videojs', 'what-videojs-receives'],
      },
      {
        name: 'Live streams in the live player of Video.js',
        note: 'The live button seeks to the edge the engine plays at',
        by: ['videojs'],
        doc: ['videojs', 'what-videojs-receives', 'The live player of Video.js'],
      },
      {
        name: 'DRM license servers in the shape Video.js uses',
        note: 'One per key system, on the source',
        by: ['videojs', ...engine],
        doc: ['videojs', 'sources-and-drm', 'DRM'],
      },
      {
        name: 'Chapters and scrub images in the Video.js time slider',
        note: 'From the manifest or from a file you name',
        by: ['videojs', ...engine],
        doc: ['videojs', 'chapters-and-scrub-images', 'From the manifest'],
      },
      {
        name: 'Audio player of Video.js',
        note: '<mattebox-audio> and MatteboxAudio, for a stream without video',
        by: ['videojs'],
        doc: ['videojs', 'audio', 'In HTML'],
      },
    ],
  },
  {
    id: 'diagnostics',
    title: 'Diagnostics',
    summary: 'See what the player did, and send it to someone who can read it.',
    features: [
      { name: 'Stats and the engine trace', by: engine, doc: ['engine', 'diagnostics', 'Stats'] },
      { name: 'Trace replay', by: engine, doc: ['engine', 'diagnostics', 'Replay'] },
      {
        name: 'Quality of experience metrics',
        note: 'Startup, rebuffering and switches, measured locally',
        by: engine,
        doc: ['engine', 'diagnostics', 'QoE metrics'],
      },
      {
        name: 'A diagnostics panel in the player',
        note: 'Charts, engine state, browser support, and a report to copy',
        by: ['diagnostics'],
        doc: ['diagnostics', 'diagnostics', 'Button in the control bar'],
      },
      {
        name: 'Typed events and error codes',
        by: engine,
        doc: ['engine', 'events-and-errors', 'Errors'],
      },
    ],
  },
];

/** How many features the table lists. */
export const featureCount = featureGroups.reduce((sum, group) => sum + group.features.length, 0);
