import { defaults, reportMissingSdk } from './defaults';

let visible = true;
let notify = () => {};

function setVisible(value) {
  visible = value;
  notify();
}

// Mintegral calls these two itself when it shows and closes the ad.
window.gameStart = () => setVisible(true);
window.gameClose = () => setVisible(false);

export const network = {
  ...defaults,

  isVisible: () => visible,
  onVisibilityChange(listener) {
    notify = listener;
  },

  gameReady: () => window.gameReady?.(),
  gameEnd: () => window.gameEnd?.(),
  gameRetry: () => window.gameRetry?.(),

  openStore() {
    if (window.install) window.install();
    else reportMissingSdk();
  },
};
