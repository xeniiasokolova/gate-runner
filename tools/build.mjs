// Builds every version from src/versions.js into its own folder: npm run build
import { build } from 'vite';
import { versions } from '../src/versions.js';

for (const name of Object.keys(versions)) {
  await build({ mode: name });
}
