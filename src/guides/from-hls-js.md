# Migrate from hls.js to Mattebox

This guide replaces hls.js with the `mattebox` engine on a page that has its own video element and its own controls. The examples use hls.js 1.7 and mattebox 0.23.

## 1. Choose a preset

A preset is an engine with a fixed set of features. You import one, and your bundle holds that one.

| Your streams                              | Preset       |
| ----------------------------------------- | ------------ |
| HLS with fMP4 segments                    | `hls`        |
| HLS with MPEG-TS (`.ts`) segments         | `hls-ts`     |
| HLS with DRM                              | `hls-drm`    |
| HLS with MPEG-TS segments and DRM         | `hls-ts-drm` |
| Low-latency HLS                           | `hls-ll`     |
| Low-latency HLS, MPEG-TS segments and DRM | `full`       |

If you do not know the segment format, open a media playlist. Segments that end in `.ts` need a `-ts` preset. To play DASH too, take the `dual` preset of the same row, such as `dual-ts`. [Presets and stages](../../docs/engine/presets-and-stages/) lists them all.

## 2. Install the engine

```sh
npm uninstall hls.js
npm install mattebox
```

## 3. Replace the setup

Before:

```js
import Hls from 'hls.js';

const video = document.querySelector('video');
const hls = new Hls();
hls.loadSource('https://example.com/master.m3u8');
hls.attachMedia(video);
```

After:

```js
import hls from 'mattebox/presets/hls-ts';

const video = document.querySelector('video');
const engine = hls();
await engine.attach(video);
engine.load('https://example.com/master.m3u8');
```

- Wait for `attach` before you call `load`.
- Do not set `src` on a video the engine is attached to.
- To play another stream, call `load` again on the same engine.

## 4. Replace the native fallback

Pages with hls.js often test `Hls.isSupported()` and give the URL to Safari when it is false. Ask the engine with `accepts`:

```js
const type = 'application/vnd.apple.mpegurl';

if (engine.accepts(type)) {
  await engine.attach(video);
  engine.load(url, { mimeType: type });
} else if (video.canPlayType(type) !== '') {
  video.src = url;
}
```

The engine needs Media Source Extensions. Safari on iPhone has them from iOS 17.1.

## 5. Move the configuration

| hls.js option            | Mattebox                                                            |
| ------------------------ | ------------------------------------------------------------------- |
| `startPosition: 600`     | `engine.load(url, { start: 600 })`                                  |
| `maxBufferLength: 40`    | `hls({ config: { bufferGoalSeconds: 40 } })`                        |
| `capLevelToPlayerSize`   | On in every preset. `hls({ without: ['abr-cap-size'] })` stops it   |
| `xhrSetup`, `fetchSetup` | `hls({ transport: { requestHooks: [hook] } })`                      |
| `drmSystems`             | `engine.drm.setLicenseUrls(servers)`. See [step 8](#8-move-the-drm) |

A request hook receives every request, and can change its URL and its headers:

```js
const engine = hls({
  transport: {
    requestHooks: [
      (request) => {
        request.headers.Authorization = `Bearer ${token}`;
      },
    ],
  },
});
```

## 6. Replace the calls

| To                       | hls.js                                     | Mattebox                                              |
| ------------------------ | ------------------------------------------ | ----------------------------------------------------- |
| Load a stream            | `hls.loadSource(url)`                      | `engine.load(url)`                                    |
| List the qualities       | `hls.levels`                               | `engine.quality.selectable`                           |
| Read the playing quality | `hls.levels[hls.currentLevel]`             | `engine.quality.playing`                              |
| Choose a quality         | `hls.nextLevel = index`                    | `engine.quality.pin(id)`                              |
| Go back to automatic     | `hls.nextLevel = -1`                       | `engine.quality.auto()`                               |
| Cap the quality          | `hls.autoLevelCapping = index`             | `engine.quality.constrain('app', { maxHeight: 720 })` |
| Remove the cap           | `hls.autoLevelCapping = -1`                | `engine.quality.release('app')`                       |
| List the audio tracks    | `hls.audioTracks`                          | `engine.tracks.audio.available`                       |
| Choose an audio track    | `hls.audioTrack = index`                   | `engine.tracks.audio.select(id)`                      |
| Choose subtitles         | `hls.subtitleTrack = index`                | `engine.tracks.text.select(id)`                       |
| Turn the subtitles off   | `hls.subtitleTrack = -1`                   | `engine.tracks.text.off()`                            |
| Go to the live edge      | `video.currentTime = hls.liveSyncPosition` | `engine.live.seekToEdge()`                            |
| Free the video           | `hls.destroy()`                            | `await engine.detach()`                               |

- A quality and a track have an `id`. hls.js uses their index in the list.
- `engine.tracks` has a group for `video`, `audio` and `text`. Each has `available`, `active` and `select(id)`.
- Play, pause, seek and volume stay calls on the video element.

## 7. Replace the events

| hls.js event                 | Mattebox                          |
| ---------------------------- | --------------------------------- |
| `Hls.Events.MANIFEST_PARSED` | `engine.on('tracks:changed', fn)` |
| `Hls.Events.ERROR`           | `engine.on('error', fn)`          |

Before:

```js
hls.on(Hls.Events.ERROR, (event, data) => {
  if (!data.fatal) return;
  if (data.type === Hls.ErrorTypes.NETWORK_ERROR) hls.startLoad();
  else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) hls.recoverMediaError();
  else hls.destroy();
});
```

After:

```js
engine.on('error', (error) => {
  if (!error.fatal) return;
  console.error(error.category, error.code);
  showRetryButton(() => engine.load(url));
});
```

Remove your calls to `startLoad()` and `recoverMediaError()`. The preset retries requests, jumps gaps, nudges a stalled video and leaves out a rendition that fails. After a fatal error, call `load` again. [Events and errors](../../docs/engine/events-and-errors/) lists every event and every code.

## 8. Move the DRM

Before:

```js
const hls = new Hls({
  emeEnabled: true,
  drmSystems: {
    'com.widevine.alpha': { licenseUrl: 'https://license.example.com/widevine' },
    'com.apple.fps': {
      licenseUrl: 'https://license.example.com/fairplay',
      serverCertificateUrl: 'https://license.example.com/fairplay.cer',
    },
  },
});
```

After:

```js
import hls from 'mattebox/presets/hls-ts-drm';

const engine = hls();
await engine.attach(video);
engine.drm.setLicenseUrls({
  'com.widevine.alpha': 'https://license.example.com/widevine',
  'com.apple.fps': 'https://license.example.com/fairplay',
});
engine.drm.setCertificateUrl('https://license.example.com/fairplay.cer');
engine.load('https://example.com/protected/master.m3u8');
```

`licenseXhrSetup` becomes the `requestFilter` option of the `eme-core` stage. The [DRM chapter](../../docs/engine/drm/) covers tokens and your own license request.

## 9. Check the result

1. Search your code for `Hls`, `hls.` and `hls.js`. Nothing should be left.
2. Play a stream on demand and a live stream, and change the quality, the audio and the subtitles.
3. Compare with the [engine playground](https://engine.mattebox.ch/), which plays any stream you give it and shows its events.
