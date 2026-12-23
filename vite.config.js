import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => ({
  // Relative paths let the build run from any URL, including an iframe.
  base: './',
  // Every version of the playable gets its own folder: dist/packshot, dist/misclick.
  build: { outDir: `dist/${mode}` },
  plugins: [viteSingleFile()],
}));
