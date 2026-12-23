import { defaults, reportMissingSdk } from './defaults';

/** Google Ads. The SDK script is added to the page by tools/networks.mjs. */
export const network = {
  ...defaults,

  openStore() {
    if (window.ExitApi) window.ExitApi.exit();
    else reportMissingSdk();
  },
};
