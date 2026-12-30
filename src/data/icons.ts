/** The icons of the areas of the player, as paths in a box of 32 by 32. Each is one filled shape. */

export const icons = {
  protocols: 'M3 7h8l6 7.75h7v-4l6 5.25l-6 5.25v-4h-7L11 25H3v-2.5h6.8L15.2 16L9.8 9.5H3z',
  live: 'M16 12.5a3.5 3.5 0 1 1 0 7a3.5 3.5 0 1 1 0-7zM10.7 9.2l1.8 1.8a7 7 0 0 0 0 10l-1.8 1.8a9.5 9.5 0 0 1 0-13.6zM21.3 9.2a9.5 9.5 0 0 1 0 13.6l-1.8-1.8a7 7 0 0 0 0-10zM6.5 5l1.8 1.8a13 13 0 0 0 0 18.4L6.5 27a15.5 15.5 0 0 1 0-22zM25.5 5a15.5 15.5 0 0 1 0 22l-1.8-1.8a13 13 0 0 0 0-18.4z',
  quality:
    'M5 22L10 18.1L10 27L5 27zM13.5 15.4L18.5 11.6L18.5 27L13.5 27zM22 8.9L27 5L27 27L22 27z',
  drm: 'M7 14h18v13H7zM14.75 18.5v4.5h2.5v-4.5zM9.75 14V11A6.25 6.25 0 0 1 22.25 11V14H19.75V11A3.75 3.75 0 0 0 12.25 11V14z',
  text: 'M14.24 20.24A6 6 0 1 1 14.24 11.76L12.47 13.53A3.5 3.5 0 1 0 12.47 18.47zM26.24 20.24A6 6 0 1 1 26.24 11.76L24.47 13.53A3.5 3.5 0 1 0 24.47 18.47z',
  audio:
    'M4.75 13h2.5v6h-2.5zM9.75 9h2.5v14h-2.5zM14.75 5h2.5v22h-2.5zM19.75 10.5h2.5v11h-2.5zM24.75 13.5h2.5v5h-2.5z',
  navigation: 'M4 7L15 16L4 25zM16 7L27 16L16 25z',
  network: 'M10 4l7 8h-5.5v16h-3V12H3zM22 28l-7-8h5.5V4h3v16H29z',
  controls: 'M3 5h26v22H3zM5.5 7.5v17h21v-17zM13 10l7 4.25l-7 4.25zM8 20.5h16v2H8z',
  connectors:
    'M16 3c6.6 0 11 1.9 11 4.5v17c0 2.6-4.4 4.5-11 4.5s-11-1.9-11-4.5v-17C5 4.9 9.4 3 16 3zM7.5 11.2v4.3c0 .9 3.3 2.3 8.5 2.3s8.5-1.4 8.5-2.3v-4.3c-2 .9-5 1.4-8.5 1.4s-6.5-.5-8.5-1.4zM7.5 19v5.5c0 .7 3.3 2 8.5 2s8.5-1.3 8.5-2V19c-2 .9-5 1.4-8.5 1.4s-6.5-.5-8.5-1.4z',
  ads: 'M27 5v20l-10-4.5V9.5zM4 10.5h11v9h-2.5l1.5 7.5h-4L8.5 19.5H4z',
  playlist: 'M4 6h24v3H4zM4 13h13v3H4zM4 20h13v3H4zM20 13l9 5.5l-9 5.5z',
  tv: 'M4 6H28V26H17.5V23.5H25.5V8.5H6.5V12H4zM4 22.5A3.5 3.5 0 0 1 7.5 26H4zM4 16A10 10 0 0 1 14 26H11.5A7.5 7.5 0 0 0 4 18.5z',
  videojs: 'M10 3h2.5v7h7V3H22v7h3v5a9 9 0 0 1-7.75 8.9V29h-2.5v-5.1A9 9 0 0 1 7 15v-5h3z',
  diagnostics: 'M3 15h6l3-9l6 20l4-11h7v2.5h-5.2L18 30L12 12.5L10.8 17.5H3z',
} as const;

/** The name of an icon. */
export type IconName = keyof typeof icons;

/** The name of an example: one for each area, and one for each demo that has no area. */
export type DemoName = IconName | 'editor' | 'reels' | 'sphere' | 'receiver';
