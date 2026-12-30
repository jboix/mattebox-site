/**
 * The features built on recent browser APIs, as the home page shows them. Each names what it
 * needs, because not every browser has it, and the chapter that documents it.
 */

/** One of them. */
interface BrowserFeature {
  readonly name: string;
  readonly what: string;
  /** What it runs on. */
  readonly needs: string;
  /** The chapter: a book's id and a chapter's slug. */
  readonly doc: readonly [book: string, chapter: string];
}

export const browserFeatures: readonly BrowserFeature[] = [
  {
    name: 'Live captions',
    what: 'Captions written from the speech in the video, for a stream that has none. The recognition runs on the device.',
    needs: 'Web Speech API',
    doc: ['live-captions', 'live-captions'],
  },
  {
    name: 'Subtitle translation',
    what: 'The subtitles of the stream in another language, translated on the device. The page sends no text to a server.',
    needs: 'Translator API',
    doc: ['subtitle-translation', 'subtitle-translation'],
  },
  {
    name: '360° video and VR headsets',
    what: 'Flat screens, stereoscopic video, and a headset session. The viewer turns the view by drag, keyboard, gamepad or device motion.',
    needs: 'WebGL, WebXR',
    doc: ['360', '360-video'],
  },
  {
    name: 'Transcript',
    what: 'Every line of the subtitles in a panel beside the video, with a search. A press on a line seeks to it.',
    needs: 'Segmented subtitles, on demand',
    doc: ['transcript', 'transcript'],
  },
  {
    name: 'Trick play',
    what: 'Fast forward, rewind and scrubbing with real pictures, from the I-frame track of the stream.',
    needs: 'An I-frame track',
    doc: ['engine', 'trick-play'],
  },
  {
    name: 'TV remotes and game controllers',
    what: 'Directional navigation through every control, and seeking with the keys of a remote.',
    needs: 'Tizen, webOS, Gamepad API',
    doc: ['tv', 'tv'],
  },
];
