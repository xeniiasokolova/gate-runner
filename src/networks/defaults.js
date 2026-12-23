/**
 * What the game expects from an ad network. Each file in this folder replaces
 * only the parts that work differently, and a build contains a single network.
 */
export const defaults = {
  /** Calls start once the ad may begin. */
  whenReady(start) {
    start();
  },

  /** Some networks can cover the ad without hiding the page. */
  isVisible: () => true,
  onVisibilityChange() {},

  // Progress of the game. Most networks do not ask for it.
  gameReady() {},
  gameEnd() {},
  gameRetry() {},

  openStore() {},
};

/** The network adds its SDK itself, so it is missing in a plain browser. */
export function reportMissingSdk() {
  console.info('Store click. The SDK exists only inside the ad network.');
}
