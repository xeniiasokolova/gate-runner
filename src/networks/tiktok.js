import { defaults, reportMissingSdk } from './defaults';

/** TikTok and Pangle. The SDK script is added to the page by tools/networks.mjs. */
export const network = {
  ...defaults,

  openStore() {
    if (window.openAppStore) window.openAppStore();
    else reportMissingSdk();
  },
};
