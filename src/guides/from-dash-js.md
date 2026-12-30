# Migrate from dash.js to Mattebox

This guide replaces dash.js with the `mattebox` engine on a page that has its own video element and its own controls. The examples use dash.js 5.3 and mattebox 0.23.

## 1. Check your streams

Mattebox reads DASH and HLS manifests. It does not read Microsoft Smooth Streaming, which dash.js reads with its `mss` build.

## 2. Choose a preset

A preset is an engine with a fixed set of features. You import one, and your bundle holds that one.

| Your streams                                    | Preset     |
| ----------------------------------------------- | ---------- |
| DASH                                            | `dash`     |
| DASH with DRM                                   | `dash-drm` |
| Low-latency DASH                                | `dash-ll`  |
| DASH and HLS                                    | `dual`     |
| DASH and HLS with DRM                           | `dual-drm` |
| Low latency, DRM, TTML subtitles and thumbnails | `full`     |

TTML and IMSC1 subtitles are in `full` only. You can add them to another preset with the `text-ttml` stage:

```js
import dash from 'mattebox/presets/dash';
import textTtml from 'mattebox/stages/text-ttml';

const engine = dash({ stages: [textTtml()] });
```

## 3. Install the engine

```sh
npm uninstall dashjs
npm install mattebox
```

## 4. Replace the setup

Before:

```js
import { MediaPlayer } from 'dashjs';

const video = document.querySelector('video');
const player = MediaPlayer().create();
player.initialize(video, 'https://example.com/manifest.mpd', true);
```

After:

```js
import dash from 'mattebox/presets/dash';

const video = document.querySelector('video');
const engine = dash();
await engine.attach(video);
engine.load('https://example.com/manifest.mpd');
await video.play();
```

- Wait for `attach` before you call `load`.
- The third argument of `initialize` starts playback. With Mattebox, call `video.play()` or set `autoplay` on the video.
- To play another stream, call `load` again on the same engine.

## 5. Move the settings

dash.js takes its settings in `updateSettings()`. Mattebox takes them when you create the engine, or as a constraint on the quality.

| dash.js setting, under `streaming`   | Mattebox                                                           |
| ------------------------------------ | ------------------------------------------------------------------ |
| `buffer.bufferTimeDefault: 40`       | `dash({ config: { bufferGoalSeconds: 40 } })`                      |
| `abr.limitBitrateByPortal`           | On in every preset. `dash({ without: ['abr-cap-size'] })` stops it |
| `abr.maxBitrate.video: 3000`         | `engine.quality.constrain('app', { maxBitrate: 3_000_000 })`       |
| `abr.autoSwitchBitrate.video: false` | `engine.quality.pin(id)`                                           |

`maxBitrate` is in kilobits per second in dash.js, and in bits per second in Mattebox.

A request interceptor becomes a request hook:

```js
// Before
player.addRequestInterceptor((request) => {
  request.headers = { ...request.headers, Authorization: `Bearer ${token}` };
  return Promise.resolve(request);
});

// After
const engine = dash({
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

| To                       | dash.js                                            | Mattebox                           |
| ------------------------ | -------------------------------------------------- | ---------------------------------- |
| Load a stream            | `player.attachSource(url)`                         | `engine.load(url)`                 |
| Start at a position      | `player.attachSource(url, 600)`                    | `engine.load(url, { start: 600 })` |
| List the qualities       | `player.getRepresentationsByType('video')`         | `engine.quality.selectable`        |
| Read the current quality | `player.getCurrentRepresentationForType('video')`  | `engine.quality.playing`           |
| Choose a quality         | `player.setRepresentationForTypeById('video', id)` | `engine.quality.pin(id)`           |
| Go back to automatic     | `autoSwitchBitrate.video: true`                    | `engine.quality.auto()`            |
| List the audio tracks    | `player.getTracksFor('audio')`                     | `engine.tracks.audio.available`    |
| Choose an audio track    | `player.setCurrentTrack(track)`                    | `engine.tracks.audio.select(id)`   |
| Choose subtitles         | `player.setTextTrack(index)`                       | `engine.tracks.text.select(id)`    |
| Turn the subtitles off   | `player.setTextTrack(-1)`                          | `engine.tracks.text.off()`         |
| Go to the live edge      | `player.seekToOriginalLive()`                      | `engine.live.seekToEdge()`         |
| Read the live latency    | `player.getCurrentLiveLatency()`                   | `engine.live.latency`              |
| Free the video           | `player.destroy()`                                 | `await engine.detach()`            |

- `engine.quality.pin()` turns automatic quality off by itself.
- `engine.tracks` has a group for `video`, `audio` and `text`. Each has `available`, `active` and `select(id)`.
- Play, pause, seek and volume are calls on the video element. `player.seek(60)` becomes `video.currentTime = 60`.

## 7. Replace the events

| dash.js event                              | Mattebox                                   |
| ------------------------------------------ | ------------------------------------------ |
| `MediaPlayer.events.STREAM_INITIALIZED`    | `engine.on('tracks:changed', fn)`          |
| `MediaPlayer.events.ERROR`                 | `engine.on('error', fn)`                   |
| `MediaPlayer.events.PLAYBACK_PLAYING`      | `video.addEventListener('playing', fn)`    |
| `MediaPlayer.events.PLAYBACK_TIME_UPDATED` | `video.addEventListener('timeupdate', fn)` |
| `MediaPlayer.events.PLAYBACK_ENDED`        | `video.addEventListener('ended', fn)`      |

```js
engine.on('error', (error) => {
  if (!error.fatal) return;
  console.error(error.category, error.code);
});
```

After a fatal error, call `load` again. [Events and errors](../../docs/engine/events-and-errors/) lists every event and every code.

## 8. Move the DRM

Before:

```js
player.setProtectionData({
  'com.widevine.alpha': { serverURL: 'https://license.example.com/widevine' },
  'com.microsoft.playready': { serverURL: 'https://license.example.com/playready' },
});
```

After:

```js
import dash from 'mattebox/presets/dash-drm';

const engine = dash();
await engine.attach(video);
engine.drm.setLicenseUrls({
  'com.widevine.alpha': 'https://license.example.com/widevine',
  'com.microsoft.playready': 'https://license.example.com/playready',
});
engine.load('https://example.com/protected/manifest.mpd');
```

`httpRequestHeaders` and `registerLicenseRequestFilter()` become the `requestFilter` option of the `eme-core` stage:

```js
import dash from 'mattebox/presets/dash-drm';
import emeCore from 'mattebox/stages/eme-core';

const engine = dash({
  stages: [
    emeCore({
      licenseUrls: { 'com.widevine.alpha': 'https://license.example.com/widevine' },
      requestFilter: (body, keySystem, request) => {
        request.headers.Authorization = `Bearer ${token}`;
        return body;
      },
    }),
  ],
});
```

The [DRM chapter](../../docs/engine/drm/) covers token renewal and your own license request.

## 9. Check the live delay

Without `suggestedPresentationDelay` in the manifest, Mattebox plays 10 seconds behind the live edge. With it, Mattebox uses that value. For low latency, use a `-ll` preset: it reads the target from the `ServiceDescription` of the manifest. [Live streaming](../../docs/engine/live-streaming/) has the rules.

## 10. Check the result

1. Search your code for `dashjs` and `MediaPlayer`. Nothing should be left.
2. Play a stream on demand and a live stream, and change the quality, the audio and the subtitles.
3. Compare with the [engine playground](https://engine.mattebox.ch/), which plays any stream you give it and shows its events.
