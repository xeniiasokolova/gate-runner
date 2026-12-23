import { defaults, reportMissingSdk } from './defaults';

/** Facebook. Moloco uses the same call. The store link is set in the ad account. */
export const network = {
  ...defaults,

  openStore() {
    if (window.FbPlayableAd) window.FbPlayableAd.onCTAClick();
    else reportMissingSdk();
  },
};
