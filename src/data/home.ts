/**
 * What the slides of the home page show: the segments of the network example, the lines of the
 * code example, and the clips of the playlist. The components draw it, and the scripts move it.
 */

/** The qualities of the plot, with their height as a part of the plot's. */
export const levels = [
  ['1080p', 1],
  ['720p', 0.74],
  ['480p', 0.5],
  ['240p', 0.28],
] as const;

/**
 * The states of each slide that the button to the next point stops at, in screens from the start
 * of the slide. Each is a moment where the words and the picture of a step are both complete.
 */
export const slidePoints: Readonly<Record<string, readonly number[]>> = {
  box: [0, 1.6, 5.2, 8.3],
  engine: [0.3, 1.1, 2.2, 3.2, 4.4],
  screens: [0.3, 1.35, 2.5],
  controls: [0.2],
  connect: [0.2, 1.4, 3.4],
  play: [0.6, 2.2, 3, 3.7],
  tv: [1.4, 2.6, 4.1],
  look: [1.4, 3],
};

/** One segment of the network example. */
export interface Segment {
  /** The quality, as an index in {@link levels}. */
  readonly level: number;
  /** The speed of the network, in megabits per second. */
  readonly network: number;
  /** The seconds of film in the buffer. */
  readonly buffer: number;
  /** The scroll position it arrives at. */
  readonly at: number;
}

/** The example: a network that slows down and recovers. Its values are made for the drawing. */
export const segments: readonly Segment[] = (
  [
    [1, 3, 4, -0.6],
    [0, 7.4, 10, -0.4],
    [0, 7.9, 16, -0.15],
    [0, 7.1, 22, 0.15],
    [1, 3.1, 21, 0.6],
    [2, 1.4, 18, 0.85],
    [2, 1.2, 14, 1.1],
    [2, 2.9, 11, 1.5],
    [1, 3.6, 15, 2.35],
    [0, 6.9, 19, 2.55],
    [0, 7.5, 21, 2.95],
    [0, 8, 24, 3.45],
    [0, 8.4, 28, 3.6],
    [0, 8.1, 30, 3.75],
  ] as const
).map(([level, network, buffer, at]) => ({ level, network, buffer, at }));

/** The height of the network line at each segment, as a part of the plot's. */
export const networkLine = [
  0.86, 1.13, 1.16, 1.11, 0.84, 0.62, 0.58, 0.82, 0.88, 1.1, 1.13, 1.16, 1.18, 1.16,
] as const;

/** The segment that fails. */
export const lostSegment = 7;

/** The segment the stream lacks a part of. */
export const gapSegment = 10;

/** The notes under the plot. */
export const pins = [
  { segment: 4, what: 'The network slows down', result: 'Lower quality' },
  { segment: lostSegment, what: 'A segment fails', result: 'Another quality' },
  { segment: gapSegment, what: 'The stream has a gap', result: 'Playback moves past it' },
] as const;

/** A piece of a line of code: the text, and its colour (tag, attribute, string or none). */
type Word = readonly [text: string, kind: 't' | 'a' | 's' | 'n'];

/** A line of the code example. */
interface CodeLine {
  /** The spaces before it. */
  readonly indent: number;
  readonly words: readonly Word[];
}

/**
 * A line with an opening or a closing tag.
 *
 * @param indent - The spaces before it.
 * @param name - The element's name.
 * @param close - The tag closes the element.
 * @returns The line.
 */
const tag = (indent: number, name: string, close = false): CodeLine => ({
  indent,
  words: [
    [close ? '</' : '<', 'n'],
    [name, 't'],
    ['>', 'n'],
  ],
});

/**
 * A line with a whole element that holds nothing.
 *
 * @param name - The element's name.
 * @param seconds - The value of its `seconds` attribute, when it has one.
 * @returns The line.
 */
const element = (name: string, seconds?: number): CodeLine => ({
  indent: 4,
  words: [
    ['<', 'n'],
    [name, 't'],
    ...(seconds === undefined
      ? []
      : ([
          [' seconds', 'a'],
          ['=', 'n'],
          [`"${seconds}"`, 's'],
        ] as const)),
    ['></', 'n'],
    [name, 't'],
    ['>', 'n'],
  ],
});

/**
 * A line of CSS declarations.
 *
 * @param pairs - Each property and its value.
 * @returns The line.
 */
const declarations = (...pairs: ReadonlyArray<readonly [string, string]>): CodeLine => ({
  indent: 4,
  words: pairs.flatMap(([property, value], index): Word[] => [
    [property, 'a'],
    [': ', 'n'],
    [value, 's'],
    [index === pairs.length - 1 ? ';' : '; ', 'n'],
  ]),
});

/**
 * A line that opens a CSS rule.
 *
 * @param selector - The selector.
 * @returns The line.
 */
const rule = (selector: string): CodeLine => ({
  indent: 2,
  words: [
    [selector, 't'],
    [' {', 'n'],
  ],
});

/** The line that closes a CSS rule. */
const ruleEnd: CodeLine = { indent: 2, words: [['}', 'n']] };

/** Every line of the example. A line is one element of the page, so it can move to its next place. */
export const codeLines: Readonly<Record<string, CodeLine>> = {
  open: {
    indent: 0,
    words: [
      ['<', 'n'],
      ['mattebox-player', 't'],
    ],
  },
  src: {
    indent: 2,
    words: [
      ['src', 'a'],
      ['=', 'n'],
      ['"https://example.com/master.m3u8"', 's'],
    ],
  },
  controls: {
    indent: 2,
    words: [
      ['controls', 'a'],
      ['=', 'n'],
      ['"custom"', 's'],
      ['>', 'n'],
    ],
  },
  bar: tag(2, 'mbx-control-bar'),
  seek: element('mbx-seek-bar'),
  play: element('mbx-play-button'),
  spacer: element('mbx-spacer'),
  settings: tag(4, 'mbx-settings-menu'),
  subtitles: element('mbx-subtitles-menu'),
  speed: element('mbx-speed-menu'),
  quality: element('mbx-quality-menu'),
  settingsEnd: tag(4, 'mbx-settings-menu', true),
  barEnd: tag(2, 'mbx-control-bar', true),
  end: tag(0, 'mattebox-player', true),
  css: tag(0, 'style'),
  middle: {
    indent: 2,
    words: [
      ['<', 'n'],
      ['div', 't'],
      [' class', 'a'],
      ['=', 'n'],
      ['"middle"', 's'],
      ['>', 'n'],
    ],
  },
  middleEnd: tag(2, 'div', true),
  back: element('mbx-skip-button', -10),
  forward: element('mbx-skip-button', 10),
  middleRule: rule('.middle'),
  middlePlace: declarations(['position', 'absolute'], ['inset', '40% 0']),
  middleFlex: declarations(['display', 'flex'], ['align-items', 'center']),
  middleGap: declarations(['justify-content', 'center'], ['gap', '1em']),
  middleRuleEnd: ruleEnd,
  playRule: rule('.middle mbx-play-button::part(button)'),
  playColors: declarations(['background', '#f3ede4'], ['color', '#17171a']),
  playShape: declarations(['border-radius', '50%'], ['font-size', '1.8em']),
  playRuleEnd: ruleEnd,
  seekRule: rule('mbx-control-bar::part(seek-row)'),
  seekOrder: declarations(['order', '1']),
  seekRuleEnd: ruleEnd,
  cssEnd: tag(0, 'style', true),
};

/** The menus that move into the settings menu. */
export const menus = ['subtitles', 'speed', 'quality'] as const;

/** The first lines of every step. */
const head = ['open', 'src', 'controls'] as const;

/** The lines of the settings menu with its three menus. */
const settings = ['settings', ...menus, 'settingsEnd'] as const;

/** The lines of the two last steps up to the first rule of CSS. */
const middle = [
  ...head,
  'middle',
  'back',
  'play',
  'forward',
  'middleEnd',
  'bar',
  'seek',
  'spacer',
  ...settings,
  'barEnd',
  'end',
  'css',
  'middleRule',
  'middlePlace',
  'middleFlex',
  'middleGap',
  'middleRuleEnd',
] as const;

/** One step of the code example. */
interface CodeStep {
  readonly name: string;
  /** The lines it shows, in order, by their key in {@link codeLines}. */
  readonly lines: readonly string[];
  /** The lines that are new in it. */
  readonly fresh: readonly string[];
}

/** The steps, in order. */
export const codeSteps: readonly CodeStep[] = [
  { name: 'Picture', lines: [...head, 'end'], fresh: [] },
  {
    name: 'Seek and play',
    lines: [...head, 'bar', 'seek', 'play', 'barEnd', 'end'],
    fresh: ['seek', 'play'],
  },
  {
    name: 'Menus',
    lines: [...head, 'bar', 'seek', 'play', 'spacer', ...menus, 'barEnd', 'end'],
    fresh: menus,
  },
  {
    name: 'One settings menu',
    lines: [...head, 'bar', 'seek', 'play', 'spacer', ...settings, 'barEnd', 'end'],
    fresh: settings,
  },
  {
    name: 'Play in the middle',
    lines: [...middle, 'cssEnd'],
    fresh: ['middle', 'back', 'play', 'forward', 'middleEnd'],
  },
  {
    name: 'Your style',
    lines: [
      ...middle,
      'playRule',
      'playColors',
      'playShape',
      'playRuleEnd',
      'seekRule',
      'seekOrder',
      'seekRuleEnd',
      'cssEnd',
    ],
    fresh: [
      'playRule',
      'playColors',
      'playShape',
      'playRuleEnd',
      'seekRule',
      'seekOrder',
      'seekRuleEnd',
    ],
  },
];

/** A clip of the film, as the playlist and the reels play it. */
interface Clip {
  readonly name: string;
  /** The file's name in the film's folder, without its extension. */
  readonly file: string;
  /** Where the subject is across the picture, in percent, for a portrait crop. */
  readonly focus: number;
  /** Where the clip starts, in seconds. */
  readonly start: number;
}

/** The clips, in the film's order. */
export const clips: readonly Clip[] = [
  { name: 'Candlelight', file: 'clip-0', focus: 54, start: 0 },
  { name: 'The storm', file: 'clip-1', focus: 52, start: 0.5 },
  { name: 'The hills', file: 'clip-2', focus: 44, start: 0 },
  { name: 'The charger', file: 'clip-3', focus: 27, start: 0 },
  { name: 'The guards', file: 'clip-4', focus: 64, start: 0 },
];

/** The length of a clip, in seconds. */
export const clipSeconds = 8;
