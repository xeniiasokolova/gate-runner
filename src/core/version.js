import { settings } from '../settings';
import { versions } from '../versions';

// The build passes the name of the version as the Vite mode, see tools/build.mjs.
const name = import.meta.env.DEV ? settings.version : import.meta.env.MODE;
if (!versions[name]) throw new Error(`Unknown version: ${name}`);

/** Settings of the current version. */
export const version = versions[name];
