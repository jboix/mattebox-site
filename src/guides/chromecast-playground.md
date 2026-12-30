# Test a Chromecast receiver without a device

`@mattebox/cast-playground` opens a Cast receiver page in a desktop browser, beside the controls of a sender. The page runs with Google's real receiver framework. You need no Chromecast, no registration and no change to the page. It works with any receiver built on that framework, not only with Mattebox.

## Why a receiver page does nothing in a browser

On a device, Google's framework talks to the platform over a WebSocket at `ws://localhost:8008/v2/ipc`. A desktop browser has nothing at that address. The receiver never becomes ready, and no `LOAD` arrives.

The playground serves your page through a local proxy and replaces that one socket. It then answers as the platform does, and connects one sender. Your page, your library and Google's framework are the code a device runs.

## 1. Start your receiver page

Run your own dev server. The page can also be hosted already.

```sh
npm run dev
```

## 2. Start the playground

Give it the address of the receiver page:

```sh
npx @mattebox/cast-playground http://localhost:5173/
```

The command prints an address, `http://localhost:8010/` by default. Open it. The receiver is in a frame of 1280 by 720 pixels, the size of a Chromecast screen. The hot reload of a dev server works in the frame.

To see it with a receiver that exists, run it over the example of Mattebox:

```sh
npx @mattebox/cast-playground https://cast.mattebox.ch/
```

## 3. Load a stream

Under "Load content", pick a listed stream or type a URL. With a URL you can also give:

- a license URL
- the subtitles of the sender
- `customData` as JSON, for a receiver with conventions of its own

"Load" sets autoplay and a start time for the next load. The playground then sends a `LOAD` message, as a sender app does.

## 4. Control it as a sender does

| Part      | What it sends                                                                          |
| --------- | -------------------------------------------------------------------------------------- |
| Transport | `PLAY`, `PAUSE`, `STOP`, `SEEK`, `SET_PLAYBACK_RATE`. "Go live" seeks to the live edge |
| Tracks    | `EDIT_TRACKS_INFO`, with the tracks of the last status                                 |
| Receiver  | Nothing. It adds a query to the page's address, and restarts the receiver              |
| Messages  | Nothing. It lists every message                                                        |

## 5. Read the messages

"Messages" shows each message sent and each answer, with its JSON. Use it to check:

- what your receiver answers to a `LOAD` that fails
- that `MEDIA_STATUS` lists the audio and text tracks
- that a live stream reports its `liveSeekableRange`

## 6. Open it on a phone or a tablet

```sh
npx @mattebox/cast-playground http://localhost:5173/ --lan
```

The command prints one address per network of your computer. Play protected streams from `localhost`: a browser offers DRM only in a secure context, and a plain `http` address on the network is not one.

## 7. Start it from a script

```js
import { startPlayground } from '@mattebox/cast-playground';

const playground = await startPlayground({
  receiver: 'http://localhost:5173/',
});
console.log(playground.url);
await playground.close();
```

A browser test can open `playground.url` and use the page.

## Options

| Option   | What it sets                                                              |
| -------- | ------------------------------------------------------------------------- |
| `--port` | The port of the playground, 8010 by default. The proxy uses the next port |
| `--host` | The address it listens on, `localhost` by default                         |
| `--lan`  | Listens on every network interface, as `--host 0.0.0.0` does              |

## What still needs a device

The stream plays in your desktop browser, with the codecs, the DRM and the speed of your computer. Test on a Chromecast before you publish the receiver. [Deployment](../../docs/cast-receiver/deployment/) explains how to register one.

To write a receiver, see [Build a Chromecast sender and receiver](../chromecast-receiver/).
