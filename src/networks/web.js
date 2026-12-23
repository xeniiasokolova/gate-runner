import { storeUrls } from '../settings';
import { defaults } from './defaults';

/** A usual web page: the portfolio and "npm run dev". */
export const network = {
  ...defaults,

  openStore() {
    window.open(storeUrls.web, '_blank', 'noopener');
  },
};
