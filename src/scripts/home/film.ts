/** The one player of the page: what it plays, its controls in each slide, and its last frame. */
import type { MatteboxPlayerElement } from '@mattebox/player';
import { type Playlist, playlistOf } from '@mattebox/player-playlist';
import { clipSeconds, clips, menus } from '../../data/home.ts';
import type { Example } from './code.ts';
import type { Page, Protocol } from './page.ts';
import { all } from './page.ts';

/** The order of a clip in the film. */
type Clip = (typeof clips)[number];

/** The controls a slide shows, and the name that tells one set from another. */
interface Dress {
  readonly key: string;
  readonly lines: readonly string[];
}

/** How a control goes to its next place. */
const moveTiming: KeyframeAnimationOptions = {
  duration: 700,
  easing: 'cubic-bezier(.3,.9,.25,1)',
  fill: 'backwards',
};

/** The name each line of the code example has among the controls. */
const controlOf: Readonly<Record<string, string>> = {
  settings: 'set',
  subtitles: 'subs',
  quality: 'qual',
  middle: 'mid',
  forward: 'fwd',
};

/** The controls that go in the middle of the picture in the last steps of the example. */
const middleControls = ['back', 'play', 'fwd'];

/** The film. */
export interface Film {
  /** The video element, once the player has made it. */
  video: () => HTMLVideoElement | null;
  /** Loads and starts the film, and starts it again if it stopped. */
  keep: () => void;
  /** Plays the same film from the other format, at the same place. */
  choose: (protocol: Protocol) => void;
  /** Plays the film, or its clips as a playlist. */
  play: (mode: 'film' | 'clips') => void;
  /** Shows the controls the slide asks for. */
  dress: (settled: boolean) => void;
  /** Follows the scroll through the playlist and the feed. */
  follow: (u: number, reel: number) => void;
  /** The clip of a reel, or the one the playlist is at. */
  clipOf: (reel?: number) => Clip;
  /** The address of a clip's picture. */
  pictureOf: (clip: Clip) => string;
  /** Puts a clip's picture behind the video, and hides the controls of the playlist in a feed. */
  poster: (clip: Clip | undefined, reel: boolean) => void;
  /** A new slide: a pause made in the last one ends. */
  leave: () => void;
}

/**
 * Takes control of the player.
 *
 * @param page - The page.
 * @param example - The code example, which decides the controls of its slide.
 * @param hold - The reader uses the controls, so the example stays where it is.
 * @param feedStart - The scroll position where the playlist is a feed.
 * @returns The film.
 */
export function createFilm(
  page: Page,
  example: Example,
  hold: () => void,
  feedStart: number,
): Film {
  const { part, root } = page;
  const player = part('cp') as MatteboxPlayerElement;
  const box = part('one');
  const cover = part('freeze') as HTMLCanvasElement;
  const folder = root.dataset.film ?? '';
  const controls = new Map(
    all(player, '[data-c]').map((control) => [control.dataset.c ?? '', control]),
  );
  const list = document.createElement('mbx-playlist');

  let mode: 'film' | 'clips' = 'film';
  let loaded: Protocol | undefined;
  let ready = false;
  let refused = false;
  let touched = Number.NEGATIVE_INFINITY;
  let pausedByHand = false;
  let dressed: string | undefined;
  let switching: ReturnType<typeof setTimeout> | undefined;
  let covered = 0;
  // The feed: the clip it starts at, the clip shown, and the one it preloads after.
  let base = 0;
  let now = 0;
  let shownReel = 0;
  let inFeed = false;
  let clean = true;
  let asked = -1;
  let uncover: ReturnType<typeof setTimeout> | undefined;

  const video = () => player.querySelector('video');
  const clipAt = (index: number) => {
    const clip = clips[index % clips.length];
    if (clip === undefined) throw new Error('The film has no clips.');
    return clip;
  };
  const addressOf = (protocol: Protocol) =>
    `${folder}${protocol === 'dash' ? 'manifest.mpd' : 'master.m3u8'}`;
  const note = () => {
    part('go').style.display = refused && video()?.paused ? 'flex' : 'none';
  };

  // Some phones refuse a video that starts by itself, for example to save power. One touch is
  // then enough.
  const start = async (element: HTMLVideoElement) => {
    try {
      await element.play();
      refused = false;
    } catch (error) {
      if (!(error instanceof DOMException) || error.name !== 'NotAllowedError') return;
      refused = true;
    }
    note();
  };

  // Keeps the last frame over the player until the next stream shows the same place, so its
  // first frame does not flash between the two.
  const holdFrame = (element: HTMLVideoElement, at = element.currentTime) => {
    if (element.videoWidth === 0 || element.readyState < 2) return;
    const id = ++covered;
    const from = performance.now();
    if (cover.style.opacity !== '1') {
      cover.width = element.videoWidth;
      cover.height = element.videoHeight;
      cover.getContext('2d')?.drawImage(element, 0, 0);
      cover.style.opacity = '1';
    }
    let emptied = false;
    let good = 0;
    element.addEventListener(
      'emptied',
      () => {
        emptied = true;
      },
      { once: true },
    );
    const look = () => {
      if (id !== covered) return;
      const there =
        emptied && element.readyState > 2 && !element.seeking && element.currentTime >= at - 0.3;
      good = there ? good + 1 : 0;
      if (good > 6 || performance.now() - from > 4000) cover.style.opacity = '0';
      else requestAnimationFrame(look);
    };
    look();
  };

  const turnTo = () => {
    const element = video();
    if (element === null || mode !== 'film' || loaded === page.protocol) return;
    // A switch during another one would lose the place, so this one waits.
    if (element.readyState < 2 || element.seeking) {
      switching = setTimeout(turnTo, 140);
      return;
    }
    loaded = page.protocol;
    holdFrame(element);
    player.switchSource({ url: addressOf(page.protocol) });
  };

  const seekOnce = (element: HTMLVideoElement, at: number) => {
    element.addEventListener(
      'loadedmetadata',
      () => {
        element.currentTime = at;
        void start(element);
      },
      { once: true },
    );
  };

  const setUp = (element: HTMLVideoElement) => {
    ready = true;
    element.muted = true;
    box.addEventListener('pointerdown', () => {
      touched = performance.now();
      if (page.stop === 'controls') hold();
    });
    // A pause the reader made with the controls stays, until the film goes to another slide.
    element.addEventListener('pause', () => {
      if (!element.ended && performance.now() - touched < 700) pausedByHand = true;
    });
    element.addEventListener('play', () => {
      pausedByHand = false;
    });
    element.addEventListener('ended', () => {
      if (mode !== 'film') return;
      element.currentTime = 0;
      void start(element);
    });
    element.addEventListener('canplay', () => page.tick());
    // The phone of the slide of the Chromecast is the remote of the film on the TV.
    const remote = part('remote');
    remote.addEventListener('click', () => {
      if (element.paused) {
        void start(element);
        return;
      }
      pausedByHand = true;
      element.pause();
    });
    const showState = () => {
      if (player.hasAttribute('scrubbing')) return;
      remote.classList.toggle('paused', element.paused);
      remote.ariaLabel = `${element.paused ? 'Play' : 'Pause'} the film on the TV`;
    };
    for (const type of ['play', 'pause']) element.addEventListener(type, showState);
    showState();
    for (const type of ['touchend', 'click']) {
      document.addEventListener(
        type,
        () => {
          if (refused && element.paused) void start(element);
        },
        { passive: true, capture: true },
      );
    }
    for (const type of ['emptied', 'loadstart']) {
      element.addEventListener(type, () => {
        clean = true;
      });
    }
    for (const type of ['playing', 'timeupdate', 'seeked']) {
      element.addEventListener(type, () => {
        if (clean && element.readyState >= 2 && !element.seeking) player.style.opacity = '1';
      });
    }
    const bars = all(root, '[data-lab] i');
    element.addEventListener('timeupdate', () => {
      if (mode !== 'clips') return;
      // A clip lasts eight seconds, so the card of the next one waits: it would cover all of it.
      box.classList.toggle('late', element.currentTime > 3 && box.clientHeight > 170);
      const played = element.duration > 0 ? element.currentTime / element.duration : 0;
      for (const [index, bar] of bars.entries()) {
        bar.style.transform = `scaleX(${(index === shownReel ? played : 0).toFixed(3)})`;
      }
    });
  };

  const playlist = (): Playlist | null => playlistOf(player);
  const fillList = () => {
    if (list.isConnected) return;
    list.setAttribute('for', player.id);
    list.setAttribute('repeat', 'all');
    for (const clip of clips) {
      const item = document.createElement('mbx-playlist-item');
      item.setAttribute('src', `${folder}${clip.file}.m3u8`);
      item.setAttribute('heading', clip.name);
      item.setAttribute('subheading', 'Charge');
      item.setAttribute('artwork', `${folder}${clip.file}.jpg`);
      item.setAttribute('duration', String(clipSeconds));
      if (clip.start > 0) item.setAttribute('start-time', String(clip.start));
      list.append(item);
    }
    part('plist').append(list);
    playlist()?.addEventListener('change', () => {
      now = Math.max(0, playlist()?.index ?? 0);
      page.tick();
    });
  };

  const wanted = (settled: boolean): Dress => {
    const u = page.at.get(page.stop) ?? 0;
    // On its way the film has no controls.
    if (!settled) return { key: '', lines: [] };
    switch (page.stop) {
      case 'controls':
        return {
          key: `c${example.step}`,
          lines: example.lines().map((line) => controlOf[line] ?? line),
        };
      case 'play':
        return { key: 'play', lines: ['bar', 'seek', 'prev', 'play', 'next'] };
      case 'tv':
        if (u > 2.15) return { key: 'tv2', lines: ['bar', 'cur', 'seek', 'dur'] };
        if (u > 1.1) return { key: 'tv', lines: ['bar', 'seek', 'play', 'spacer'] };
        return { key: '', lines: [] };
      case 'end':
        return {
          key: 'end',
          lines: [
            'bar',
            'seek',
            'play',
            'back',
            'fwd',
            'spacer',
            'set',
            'subs',
            'speed',
            'qual',
            'pip',
            'fs',
          ],
        };
      default:
        return { key: '', lines: [] };
    }
  };

  // Puts the real controls where the code of the step has them, and moves each from its old place.
  const arrange = (lines: readonly string[], look: () => void, moves: boolean) => {
    const was = new Map<string, DOMRect>();
    for (const [name, control] of controls) {
      const rect = control.getBoundingClientRect();
      if (rect.width > 0) was.set(name, rect);
    }
    look();
    for (const [name, control] of controls) control.classList.toggle('off', !lines.includes(name));
    const settings = lines.includes('set');
    const middle = lines.includes('mid');
    const inSettings = menus.map((menu) => controlOf[menu] ?? menu);
    for (const name of lines) {
      const control = controls.get(name);
      if (control === undefined || name === 'bar' || name === 'mid') continue;
      const home =
        settings && inSettings.includes(name)
          ? 'set'
          : middle && middleControls.includes(name)
            ? 'mid'
            : 'bar';
      controls.get(home)?.append(control);
    }
    if (page.still.matches || !moves) return;
    requestAnimationFrame(() => {
      for (const [name, control] of controls) {
        const rect = control.getBoundingClientRect();
        if (rect.width === 0 || name === 'bar' || name === 'mid') continue;
        const old = was.get(name);
        if (old === undefined) {
          control.animate(
            [
              { opacity: 0, transform: 'translateY(1.5em)' },
              { opacity: 1, transform: 'none' },
            ],
            { ...moveTiming, delay: 350 },
          );
          continue;
        }
        const x = old.left + old.width / 2 - rect.left - rect.width / 2;
        const y = old.top + old.height / 2 - rect.top - rect.height / 2;
        // A button that grows starts at its old size. The seek bar only changes its place.
        const scale = name === 'seek' ? 1 : old.height / rect.height;
        control.animate(
          [{ transform: `translate(${x}px,${y}px) scale(${scale})` }, { transform: 'none' }],
          moveTiming,
        );
      }
    });
  };

  part('go').addEventListener('click', () => {
    const element = video();
    if (element !== null) void start(element);
  });

  return {
    video,
    keep() {
      if (loaded === undefined) {
        loaded = page.protocol;
        player.setAttribute('src', addressOf(page.protocol));
      }
      const element = video();
      if (element === null) return;
      if (!ready) setUp(element);
      // A seek bar pauses the film while a finger holds it, and starts it again.
      if (player.hasAttribute('scrubbing')) return;
      if (!page.still.matches && element.paused && !pausedByHand) void start(element);
    },
    choose(protocol) {
      if (page.protocol === protocol) return;
      page.protocol = protocol;
      for (const button of all(root, '[data-protocol]')) {
        button.setAttribute('aria-pressed', String(button.dataset.protocol === protocol));
      }
      clearTimeout(switching);
      switching = setTimeout(turnTo, 140);
      page.jump = true;
      page.tick();
    },
    play(next) {
      const element = video();
      if (next === mode || element === null || !(element.duration > 0)) return;
      if (next === 'clips') {
        const index = Math.min(clips.length - 1, Math.floor(element.currentTime / clipSeconds));
        const at = Math.max(element.currentTime - index * clipSeconds, clipAt(index).start);
        fillList();
        if (playlist() === null) return;
        holdFrame(element, at);
        mode = next;
        now = index;
        list.setAttribute('repeat', 'all');
        playlist()?.select(index);
        seekOnce(element, at);
        return;
      }
      const at = Math.max(0, playlist()?.index ?? 0) * clipSeconds + element.currentTime;
      mode = next;
      holdFrame(element, at);
      // Repeat one: the playlist starts the film again at its end, and offers nothing after it.
      list.setAttribute('repeat', 'one');
      clearTimeout(uncover);
      inFeed = false;
      asked = -1;
      box.classList.remove('late');
      player.style.opacity = '1';
      loaded = page.protocol;
      player.setAttribute('src', addressOf(page.protocol));
      seekOnce(element, at);
    },
    dress(settled) {
      const { key, lines } = wanted(settled);
      if (key === dressed) return;
      const example = key.startsWith('c') && (dressed?.startsWith('c') ?? false);
      dressed = key;
      arrange(
        lines,
        () => {
          box.classList.toggle('styled', key === 'c5');
          box.classList.toggle('low', key === 'c4' || key === 'c5');
          box.classList.toggle('branded', key === 'tv2');
          box.style.pointerEvents = key === '' ? 'none' : 'auto';
        },
        example,
      );
    },
    follow(u, reel) {
      const items = playlist();
      if (mode !== 'clips' || items === null) return;
      now = Math.max(0, items.index);
      shownReel = reel;
      const feed = u > feedStart;
      if (feed && !inFeed && u < 2.4) base = now;
      inFeed = feed;
      const repeat = feed ? 'one' : 'all';
      if (list.getAttribute('repeat') !== repeat) list.setAttribute('repeat', repeat);
      if (!feed) {
        player.style.opacity = '1';
        asked = -1;
        return;
      }
      const index = (base + reel) % clips.length;
      if (items.index !== index) {
        // The picture of the reel shows until its first frame is there.
        clean = false;
        player.style.opacity = '0';
        clearTimeout(uncover);
        uncover = setTimeout(() => {
          player.style.opacity = '1';
        }, 2500);
        items.select(index);
        now = index;
      }
      if (asked === index || player.player === null) return;
      asked = index;
      void player.player.preload(
        { url: `${folder}${clipAt(index + 1).file}.m3u8` },
        { segments: 2, keepSeconds: 60 },
      );
    },
    clipOf: (reel) => clipAt(reel === undefined ? now : base + reel),
    pictureOf: (clip) => `${folder}${clip.file}.jpg`,
    poster(clip, reel) {
      const image = clip !== undefined && mode === 'clips' ? `${folder}${clip.file}.jpg` : '';
      box.style.backgroundImage = image === '' ? '' : `url(${image})`;
      box.classList.toggle('reel', clip !== undefined && reel);
    },
    leave() {
      pausedByHand = false;
      if (page.stop === 'play') return;
      box.style.backgroundImage = '';
      box.classList.remove('reel');
    },
  };
}
