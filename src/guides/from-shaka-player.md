# Migrate from Shaka Player to Mattebox

This guide replaces Shaka Player with the `mattebox` engine. If your page uses the interface of Shaka Player, the last part replaces it with `@mattebox/player`. The examples use Shaka Player 5.4, mattebox 0.23 and @mattebox/player 0.23.

## 1. Check what you use

Mattebox reads DASH and HLS manifests. It does not read Microsoft Smooth Streaming, and it does not store a stream for offline playback. A page that uses `shaka.offline.Storage` has no replacement for it.

## 2. Choose a preset

A preset is an engine with a fixed set of features. You import one, and your bundle holds that one.

| Your streams                                     | Preset        |
| ------------------------------------------------ | ------------- |
| DASH and HLS with fMP4 segments                  | `dual`        |
| The same, with DRM                               | `dual-drm`    |
| The same, with DRM and MPEG-TS segments in HLS   | `dual-ts-drm` |
| Low-latency DASH and HLS                         | `dual-ll`     |
| All of these, with TTML subtitles and thumbnails | `full`        |

[Presets and stages](../../docs/engine/presets-and-stages/) lists them all.

## 3. Install the engine

```sh
npm uninstall shaka-player
npm install mattebox
```

## 4. Replace the setup

Before:

```js
import shaka from 'shaka-player';

shaka.polyfill.installAll();

const video = document.querySelector('video');
const player = new shaka.Player();
await player.attach(video);
player.configure({
  drm: { servers: { 'com.widevine.alpha': 'https://license.example.com/widevine' } },
});
await player.load('https://example.com/manifest.mpd');
```

After:

```js
import dual from 'mattebox/presets/dual-drm';

const video = document.querySelector('video');
const engine = dual();
await engine.attach(video);
engine.drm.setLicenseUrls({
  'com.widevine.alpha': 'https://license.example.com/widevine',
});
engine.load('https://example.com/manifest.mpd');
```

- `engine.load()` returns nothing. A load that fails sends an `error` event.
- Remove `shaka.polyfill.installAll()`. Mattebox has no polyfills to install.
- To play another stream, call `load` again on the same engine.

## 5. Move the configuration

| Shaka Player configuration        | Mattebox                                                           |
| --------------------------------- | ------------------------------------------------------------------ |
| `drm.servers`                     | `engine.drm.setLicenseUrls(servers)`                               |
| `streaming.bufferingGoal: 40`     | `dual({ config: { bufferGoalSeconds: 40 } })`                      |
| `abr.restrictToElementSize`       | On in every preset. `dual({ without: ['abr-cap-size'] })` stops it |
| `abr.restrictions.maxHeight: 720` | `engine.quality.constrain('app', { maxHeight: 720 })`              |
| `abr.enabled: false`              | `engine.quality.pin(id)`                                           |

A request filter becomes a request hook:

```js
// Before
player.getNetworkingEngine().registerRequestFilter((type, request) => {
  request.headers.Authorization = `Bearer ${token}`;
});

// After
const engine = dual({
  transport: {
    requestHooks: [
      (request) => {
        request.headers.Authorization = `Bearer ${token}`;
      },
    ],
  },
});
```

A hook sees every request, the license requests too. To change the license request alone, use the `requestFilter` option of the `eme-core` stage. See the [DRM chapter](../../docs/engine/drm/).

## 6. Replace the calls

| To                      | Shaka Player                            | Mattebox                           |
| ----------------------- | --------------------------------------- | ---------------------------------- |
| Load a stream           | `await player.load(url)`                | `engine.load(url)`                 |
| Start at a position     | `await player.load(url, 600)`           | `engine.load(url, { start: 600 })` |
| Preload the next source | `await player.preload(url)`             | `await engine.preload(url)`        |
| List the qualities      | `player.getVideoTracks()`               | `engine.quality.selectable`        |
| Choose a quality        | `player.selectVideoTrack(track)`        | `engine.quality.pin(id)`           |
| Go back to automatic    | `player.configure('abr.enabled', true)` | `engine.quality.auto()`            |
| List the audio tracks   | `player.getAudioTracks()`               | `engine.tracks.audio.available`    |
| Choose an audio track   | `player.selectAudioTrack(track)`        | `engine.tracks.audio.select(id)`   |
| Choose subtitles        | `player.selectTextTrack(track)`         | `engine.tracks.text.select(id)`    |
| Turn the subtitles off  | `player.selectTextTrack(null)`          | `engine.tracks.text.off()`         |
| Go to the live edge     | `player.goToLive()`                     | `engine.live.seekToEdge()`         |
| Stop the stream         | `await player.unload()`                 | `engine.unload()`                  |
| Free the video          | `await player.destroy()`                | `await engine.detach()`            |

- `engine.quality.pin()` turns automatic quality off by itself. You do not configure it first.
- `engine.tracks` has a group for `video`, `audio` and `text`. Each has `available`, `active` and `select(id)`.
- After `await engine.preload(url)`, call `engine.load(url)` with the same URL.

## 7. Replace the events

| Shaka Player event | Mattebox                          |
| ------------------ | --------------------------------- |
| `trackschanged`    | `engine.on('tracks:changed', fn)` |
| `error`            | `engine.on('error', fn)`          |

Before:

```js
player.addEventListener('error', (event) => {
  console.error(event.detail.category, event.detail.code);
});
```

After:

```js
engine.on('error', (error) => {
  if (!error.fatal) return;
  console.error(error.category, error.code);
});
```

The category and the code are words in Mattebox, such as `network` and `NETWORK_TIMEOUT`. Shaka Player uses numbers. [Events and errors](../../docs/engine/events-and-errors/) lists them all.

## 8. Replace the interface

Do this step if your page uses the interface of Shaka Player.

```sh
npm install @mattebox/player mattebox
```

Before:

```html
<div data-shaka-player-container style="max-width: 40em">
  <video data-shaka-player src="https://example.com/manifest.mpd"></video>
</div>
```

After:

```html
<mattebox-player src="https://example.com/manifest.mpd" controls="custom">
  <mbx-start-button></mbx-start-button>
  <mbx-error-screen></mbx-error-screen>
  <mbx-spinner></mbx-spinner>
  <mbx-control-bar>
    <mbx-current-time></mbx-current-time>
    <mbx-seek-bar></mbx-seek-bar>
    <mbx-duration></mbx-duration>
    <mbx-play-button></mbx-play-button>
    <mbx-volume></mbx-volume>
    <mbx-spacer></mbx-spacer>
    <mbx-subtitles-menu></mbx-subtitles-menu>
    <mbx-audio-menu></mbx-audio-menu>
    <mbx-quality-menu></mbx-quality-menu>
    <mbx-fullscreen-button></mbx-fullscreen-button>
  </mbx-control-bar>
</mattebox-player>

<script type="module">
  import '@mattebox/player';
</script>
```

The player creates its video and its engine. Do not create an engine for it: read `player.engine`. [The element](../../docs/player/the-element/) lists every attribute and every control.

## 9. Check the result

1. Search your code for `shaka`. Nothing should be left.
2. Play a stream on demand and a live stream, and change the quality, the audio and the subtitles.
3. Compare with the [engine playground](https://engine.mattebox.ch/) or the [player demo](https://demo.mattebox.ch/), which play any stream you give them.
