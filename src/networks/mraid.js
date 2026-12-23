import { storeUrls } from '../settings';
import { defaults, reportMissingSdk } from './defaults';

/** MRAID is the common standard for ads inside apps: AppLovin and Unity. */
export const network = {
  ...defaults,

  whenReady(start) {
    onPageLoad(() => {
      const { mraid } = window;
      // Without MRAID the file is opened in a plain browser.
      if (!mraid) start();
      else if (mraid.getState() === 'loading') {
        mraid.addEventListener('ready', () => whenViewable(mraid, start));
      } else whenViewable(mraid, start);
    });
  },

  isVisible: () => window.mraid?.isViewable() ?? true,

  onVisibilityChange(listener) {
    window.mraid?.addEventListener('viewableChange', listener);
  },

  openStore() {
    const isAndroid = /android/i.test(navigator.userAgent);
    if (window.mraid) window.mraid.open(isAndroid ? storeUrls.android : storeUrls.ios);
    else reportMissingSdk();
  },
};

function onPageLoad(callback) {
  if (document.readyState === 'complete') callback();
  else window.addEventListener('load', callback, { once: true });
}

/** The ad is often loaded in advance and shown to the player later. */
function whenViewable(mraid, start) {
  if (mraid.isViewable()) {
    start();
    return;
  }
  const check = () => {
    if (!mraid.isViewable()) return;
    mraid.removeEventListener('viewableChange', check);
    start();
  };
  mraid.addEventListener('viewableChange', check);
}
