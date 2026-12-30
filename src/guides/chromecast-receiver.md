# Build a Chromecast sender and receiver

A sender is the page with the cast button. A receiver is the page the Chromecast opens to play the stream. This guide builds both.

## 1. Decide if you need a receiver

- The cast button uses Google's Default Media Receiver when you name no receiver. You then build the sender alone.
- Build a receiver to choose the engine, send tokens with the requests, use your content API, or show your own screens.

## 2. Build the sender

```sh
npm install @mattebox/player @mattebox/player-cast mattebox
```

```html
<mattebox-player src="https://example.com/master.m3u8" controls="custom">
  <mbx-casting></mbx-casting>
  <mbx-control-bar>
    <mbx-play-button></mbx-play-button>
    <mbx-seek-bar></mbx-seek-bar>
    <mbx-cast-button receiver="APPLICATION_ID"></mbx-cast-button>
  </mbx-control-bar>
</mattebox-player>

<script type="module">
  import '@mattebox/player';
  import '@mattebox/player-cast';
</script>
```

The button loads Google's sender SDK, and starts and ends the session. During a cast, play, pause, the seek bar and the volume drive the Chromecast. Leave `receiver` out to use the Default Media Receiver. See [Casting](../../docs/cast-sender/casting/).

## 3. Build the receiver page

```sh
npm install @mattebox/cast-receiver @mattebox/player @mattebox/player-core mattebox
```

The page loads Google's receiver framework, and holds a player. It needs no buttons, because nobody can click on a television.

```html
<script src="https://www.gstatic.com/cast/sdk/libs/caf_receiver/v3/cast_receiver_framework.js"></script>

<mattebox-player controls="custom">
  <mbx-title></mbx-title>
  <mbx-spinner></mbx-spinner>
  <mbx-control-bar>
    <mbx-current-time></mbx-current-time>
    <mbx-seek-bar></mbx-seek-bar>
    <mbx-duration></mbx-duration>
  </mbx-control-bar>
</mattebox-player>
```

```js
import { createReceiver } from '@mattebox/cast-receiver';
import { MatteboxPlayerElement } from '@mattebox/player';
import full from 'mattebox/presets/full';

const receiver = createReceiver({ preset: full });
MatteboxPlayerElement.define({
  handlers: receiver.handlers(),
  connectors: receiver.connectors(),
});
receiver.start(document.querySelector('mattebox-player'));
```

The `full` preset plays HLS and DASH, fMP4 and MPEG-TS segments, and DRM. A receiver needs them all, because the sender chooses the stream.

## 4. Test it on your computer

```sh
npx @mattebox/cast-playground http://localhost:5173/
```

The playground opens your receiver page beside the controls of a sender, in a desktop browser. It needs no device and no registration. [Test a Chromecast receiver without a device](../chromecast-playground/) explains how to use it.

## 5. Add DRM and tokens

A Chromecast plays Widevine, and not FairPlay. The cast button sends the license server of the source to the receiver. [Loads](../../docs/cast-receiver/loads/) shows how to add headers to the license request and how to change what a sender asked for.

## 6. Register it

1. Host the page over HTTPS.
2. Add a Custom Receiver in the [Google Cast developer console](https://cast.google.com/publish), with the address of the page.
3. Add your test device by its serial number, and restart it.
4. Put the application id in the `receiver` attribute of the cast button.

[Deployment](../../docs/cast-receiver/deployment/) has the details. You can open the [example receiver](https://cast.mattebox.ch/) in a browser.
