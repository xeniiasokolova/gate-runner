/**
 * Ad networks and the package each of them accepts.
 *
 * api       file in src/networks with the calls of the network
 * file      name of the HTML file, {name} is replaced with the name of the playable
 * zip       pack the result into a ZIP archive
 * maxSize   limit in megabytes
 * head      tags added to <head>
 * extra     more files for the archive
 * forbidden text that must not appear in the file, the build stops if it does
 * controls  free space in pixels for the buttons that the network draws on top
 * versions  allowed versions of the playable, all of them by default
 */
const NO_MRAID = ['mraid', 'window.open('];

export const networks = [
  // The portfolio page.
  { name: 'web', api: 'web' },

  {
    name: 'applovin',
    api: 'mraid',
    // The app replaces this address with its own script.
    head: ['<script src="mraid.js"></script>'],
  },
  {
    name: 'unity',
    api: 'mraid',
    controls: { top: 60, bottom: 60 },
    // Unity opens the store only from a visible button, a tap anywhere is not allowed.
    versions: ['packshot'],
  },
  { name: 'facebook', api: 'facebook', maxSize: 2, forbidden: NO_MRAID },
  { name: 'moloco', api: 'facebook', forbidden: NO_MRAID },
  {
    name: 'google',
    api: 'google',
    zip: true,
    head: [
      '<meta name="ad.orientation" content="portrait,landscape">',
      '<script src="https://tpc.googlesyndication.com/pagead/gadgets/html5/api/exitapi.js"></script>',
    ],
    forbidden: NO_MRAID,
  },
  { name: 'liftoff', api: 'liftoff', controls: { top: 50, bottom: 0 } },
  { name: 'vungle', api: 'vungle', file: 'ad.html', controls: { top: 50, bottom: 0 } },
  {
    name: 'mintegral',
    api: 'mintegral',
    zip: true,
    // The archive, the folder and the file must have the same name.
    file: '{name}/{name}.html',
    forbidden: NO_MRAID,
  },
  {
    name: 'tiktok',
    api: 'tiktok',
    zip: true,
    head: [
      '<script src="https://sf16-muse-va.ibytedtos.com/obj/union-fe-nc-i18n/playable/sdk/playable-sdk.js"></script>',
    ],
    // 0 means both portrait and landscape.
    extra: { 'config.json': JSON.stringify({ playable_orientation: 0 }) },
    forbidden: NO_MRAID,
  },
];
