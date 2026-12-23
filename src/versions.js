/**
 * Versions of the playable and their settings.
 * "npm run build" builds all of them, so a new version only has to be added here.
 * The version for "npm run dev" is chosen by id in settings.js.
 */
export const versions = [
  // The packshot appears by itself after the game.
  {
    id: 1,
    name: 'packshot',
    misclickLayer: false,
    // The "play now" button under the logo during the game.
    playButton: true,
    // Seconds between the end of the game and the packshot or the misclick layer.
    delayWin: 2.2,
    delayLose: 1,
  },

  // After the game a tap anywhere opens the store, the packshot is shown on return.
  {
    id: 2,
    name: 'misclick',
    misclickLayer: true,
    playButton: true,
    delayWin: 2.2,
    delayLose: 1,
  },
];
