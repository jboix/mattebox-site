# Use Mattebox in Video.js 10

`@mattebox/videojs` makes Mattebox the engine of a Video.js 10 player. You keep the player, its skin and its API, and it plays HLS and DASH through one media element. This guide adds it to a page, in HTML or in React. The examples use Video.js 10.9.

If your page uses Video.js 8, move it to Video.js 10 first. Video.js 10 has a new API, and [its migration guide](https://github.com/videojs/video.js/blob/main/site/src/content/docs/guides/migrate-from-video-js-8.mdx) covers the move.

## 1. Add it in HTML

```sh
npm install @mattebox/videojs mattebox @videojs/html@~10.9.0
```

```html
<script type="module">
  import '@videojs/html/video/player';
  import '@videojs/html/video/skin';
  import '@mattebox/videojs/html/dual';
</script>

<video-player>
  <video-skin style="display: block; width: 100%; aspect-ratio: 16 / 9">
    <mattebox-video src="https://example.com/manifest.mpd" playsinline></mattebox-video>
  </video-skin>
</video-player>
```

Import the player before the last import. `<mattebox-video>` looks for its player when that import defines it.

## 2. Or add it in React

```sh
npm install @mattebox/videojs mattebox @videojs/react@~10.9.0
```

```tsx
import '@videojs/react/video/skin.css';
import { MatteboxVideo } from '@mattebox/videojs/react/dual';
import { VideoPlayer, VideoSkin } from '@videojs/react/video';

export const Player = () => (
  <VideoPlayer>
    <VideoSkin style={{ width: '100%', aspectRatio: '16 / 9' }}>
      <MatteboxVideo src="https://example.com/manifest.mpd" playsInline />
    </VideoSkin>
  </VideoPlayer>
);
```

The quality, audio and captions menus of the skin list what the stream has. See [what Video.js receives](../../docs/videojs/what-videojs-receives/).

## 3. Choose what it plays

The last part of the import is a preset. It decides what your bundle holds.

| Preset     | Plays                                               |
| ---------- | --------------------------------------------------- |
| `hls`      | HLS                                                 |
| `dash`     | DASH                                                |
| `dual`     | HLS and DASH                                        |
| `dual-ts`  | HLS and DASH, with MPEG-TS segments in HLS          |
| `dual-drm` | HLS and DASH, with Widevine, PlayReady and FairPlay |
| `dual-ll`  | Low-latency HLS and low-latency DASH                |
| `full`     | All of the above, with thumbnails and chapters      |

[Declaring stages](../../docs/videojs/stages/) lists every preset and shows how to choose the parts yourself.

## 4. Add DRM

Import a `-drm` preset and give the source a license server per key system.

```js
import '@mattebox/videojs/html/dual-drm';

const media = document.querySelector('mattebox-video');
media.source = {
  src: 'https://example.com/protected/manifest.mpd',
  drm: {
    'com.widevine.alpha': { licenseUrl: 'https://license.example.com/widevine' },
    'com.microsoft.playready': { licenseUrl: 'https://license.example.com/playready' },
  },
};
```

For FairPlay, name `com.apple.fps` with a `licenseUrl` and a `serverCertificateUrl`. [Sources and DRM](../../docs/videojs/sources-and-drm/) covers tokens and retries.

## 5. Control it from a script

`<mattebox-video>` has the properties, the methods and the events of a `<video>`. It adds these:

| To do this                   | Use                                                      |
| ---------------------------- | -------------------------------------------------------- |
| Change the stream            | `media.src = url`                                        |
| Start at a position          | `media.source = { src: url, start: 600 }`                |
| Limit the automatic quality  | `media.source = { src: url, maxAutoResolution: '720p' }` |
| List the renditions          | `media.engine.quality.selectable`                        |
| List the audio and subtitles | `media.engine.tracks.available`                          |
| Go to the live edge          | `media.engine.live.seekToEdge()`                         |
| Read the last error          | `media.error`                                            |

## 6. Know the limits

- AirPlay does not hand the stream to an Apple TV.
- Cast does not hand the stream to a Chromecast.
- The adapter works with Video.js 10.9. It is not a plugin for Video.js 8.

You can try your own stream in the [demo](https://videojs.mattebox.ch/).
