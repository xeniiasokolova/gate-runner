import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  // Relative paths let the build run from any URL, including an iframe.
  base: './',
  plugins: [viteSingleFile()],
});
