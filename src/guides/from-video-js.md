# Migrate from Video.js 8 to Mattebox

This guide replaces Video.js 8 with the Mattebox player. The examples use Video.js 8.24 and @mattebox/player 0.23. To keep Video.js and change its engine, move to Video.js 10 and follow [Use Mattebox in Video.js 10](../video-js-10/).

## 1. Change the packages

```sh
npm uninstall video.js
npm install @mattebox/player mattebox
```

Uninstall the Video.js 8 plugins too. [Step 6](#6-replace-the-plugins) lists what replaces them.

## 2. Replace the markup

Before:

```html
<link rel="stylesheet" href="video-js.css" />

<video id="player" class="video-js" controls muted poster="poster.jpg">
  <source src="https://example.com/master.m3u8" type="application/x-mpegURL" />
</video>

<script type="module">
  import videojs from 'video.js';

  const player = videojs('player', { fluid: true });
</script>
```

After:

```html
<mattebox-player src="https://example.com/master.m3u8" controls="custom" muted poster="poster.jpg">
  <mbx-start-button></mbx-start-button>
  <mbx-error-screen></mbx-error-screen>
  <mbx-spinner></mbx-spinner>
  <mbx-control-bar>
    <mbx-current-time></mbx-current-time>
    <mbx-seek-bar></mbx-seek-bar>
    <mbx-duration></mbx-duration>
    <mbx-live-button></mbx-live-button>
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

The player creates the `<video>` itself. You place the controls you want, in the order you want. [The element](../../docs/player/the-element/) lists them all.

## 3. Move the options

| Video.js 8 option          | Mattebox player                                                             |
| -------------------------- | --------------------------------------------------------------------------- |
| `controls: true`           | `controls="custom"` and the control elements                                |
| `autoplay`, `muted`        | The attributes of the same names                                            |
| `poster`                   | `poster`                                                                    |
| `sources`                  | `src`, or `<source>` children                                               |
| `fluid: true`              | The player takes the full width by itself                                   |
| `playbackRates: [1, 1.5]`  | `<mbx-speed-menu rates="1 1.5">`                                            |
| `language: 'de'`           | `language="de"`, with the [locale](../../docs/player/languages/) registered |
| `html5.vhs.overrideNative` | `native-hls="off"` plays HLS with the engine in Safari                      |

## 4. Replace the calls

Get the element first:

```js
const player = document.querySelector('mattebox-player');
```

| Video.js 8                            | Mattebox player                              |
| ------------------------------------- | -------------------------------------------- |
| `player.play()`                       | `player.media.play()`                        |
| `player.pause()`                      | `player.media.pause()`                       |
| `player.currentTime(60)`              | `player.media.currentTime = 60`              |
| `player.volume(0.5)`                  | `player.media.volume = 0.5`                  |
| `player.src(source)`                  | `player.setAttribute('src', url)`            |
| `player.on('ended', fn)`              | `player.media.addEventListener('ended', fn)` |
| `player.error()`                      | `player.error`                               |
| `player.qualityLevels()`              | `player.engine.quality.selectable`           |
| `player.audioTracks()`                | `player.engine.tracks.audio.available`       |
| `player.liveTracker.seekToLiveEdge()` | `player.engine.live.seekToEdge()`            |
| `player.dispose()`                    | `player.remove()`                            |

- Video.js 8 reads and writes with one function. Here you read and set a property.
- `player.engine` is null before the first load, and when Safari plays HLS natively.
- `player.ready(fn)` has no equivalent. The element works when its script has run.

## 5. Move the DRM

Before, with videojs-contrib-eme:

```js
player.eme();
player.src({
  src: 'https://example.com/manifest.mpd',
  type: 'application/dash+xml',
  keySystems: { 'com.widevine.alpha': 'https://license.example.com/widevine' },
});
```

After:

```html
<mattebox-player
  src="https://example.com/manifest.mpd"
  license-url="https://license.example.com/widevine"></mattebox-player>
```

For FairPlay, add `certificate-url`. For a license server per key system, give each `<source>` its own `license-url`.

## 6. Replace the plugins

| Video.js 8 plugin                                  | Mattebox player                                     |
| -------------------------------------------------- | --------------------------------------------------- |
| `videojs-contrib-eme`                              | Included                                            |
| `videojs-contrib-quality-levels` and quality menus | `<mbx-quality-menu>`                                |
| `videojs-contrib-ads` with VAST or VMAP            | [`@mattebox/player-ads`](../../docs/ads/)           |
| `videojs-playlist`                                 | [`@mattebox/player-playlist`](../../docs/playlist/) |
| A Chromecast plugin                                | [`@mattebox/player-cast`](../../docs/cast-sender/)  |
| `videojs-vr`                                       | [`@mattebox/player-360`](../../docs/360/)           |

`@mattebox/player-ads` reads VAST and VMAP itself. It does not use the Google IMA SDK.

## 7. Move the styles

The `.vjs-` classes do not exist in the Mattebox player. Remove `video-js.css` and the rules that use them.

Style a control by its tag, and its inside with `::part()`. See [Styling](../../docs/player/the-element/#styling).

```css
mbx-control-bar {
  background: #000;
}
mbx-play-button::part(button) {
  border-radius: 50%;
}
```

## 8. Check the result

1. Search your code for `videojs(`, `video.js` and `vjs-`. Nothing should be left.
2. Play a stream on demand and a live stream, and change the quality, the audio and the subtitles.
3. Play your stream in the [player demo](https://demo.mattebox.ch/) too, if something looks different.
