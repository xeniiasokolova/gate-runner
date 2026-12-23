import { settings } from '../settings';
import { versions } from '../versions';

// During development the version is chosen by id in settings.js.
// The build passes the name of the version as the Vite mode, see tools/build.mjs.
const current = import.meta.env.DEV
  ? versions.find(({ id }) => id === settings.version)
  : versions.find(({ name }) => name === import.meta.env.MODE);
if (!current) throw new Error(`Unknown version: ${settings.version}`);

/** Settings of the current version. */
export const version = current;
