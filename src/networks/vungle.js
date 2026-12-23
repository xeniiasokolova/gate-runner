import { defaults } from './defaults';

/** Vungle, now a part of Liftoff. The ad talks to the page around it with messages. */
export const network = {
  ...defaults,

  gameEnd() {
    window.parent.postMessage('complete', '*');
  },

  openStore() {
    window.parent.postMessage('download', '*');
  },
};
