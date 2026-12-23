import { defaults, reportMissingSdk } from './defaults';

/** Liftoff. The store link is set in the ad account, so the calls have no arguments. */
export const network = {
  ...defaults,

  openStore() {
    if (window.Liftoff) window.Liftoff.open();
    else if (window.mraid) window.mraid.open();
    else reportMissingSdk();
  },
};
