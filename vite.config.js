import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// PixiJS mentions these addresses but never needs them here,
// and some ad networks reject a file because of the text alone.
const pixiAddresses = {
  name: 'remove-pixi-addresses',
  apply: 'build',
  transform(code, id) {
    if (!id.includes('pixi.js')) return null;
    return code
      .replaceAll('document.baseURI ?? window.location.href', 'document.baseURI')
      .replaceAll('http://www.pixijs.com/', '');
  },
};

export default defineConfig({
  // Relative paths let the page run from any URL, including an iframe.
  base: './',
  resolve: {
    // The calls of the ad network. tools/build.mjs replaces the file for each one.
    alias: { '#network': fileURLToPath(new URL('src/networks/web.js', import.meta.url)) },
  },
  build: {
    // Phones show ads in older browsers than the one on a computer.
    target: ['chrome80', 'safari14'],
    modulePreload: false,
    rolldownOptions: {
      output: { format: 'iife' },
      // import.meta is used only by module scripts and is safe to drop here.
      checks: { emptyImportMeta: false },
    },
  },
  plugins: [pixiAddresses, viteSingleFile()],
});
