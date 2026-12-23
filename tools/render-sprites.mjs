// Turns 3D models into sprite atlases: npm run sprites
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { downloadModels } from './download-models.mjs';

const ROOT = new URL('../', import.meta.url);
const HOST = 'http://sprites.local';
const TYPES = { html: 'text/html', js: 'text/javascript', gltf: 'application/json', png: 'image/png' };

await downloadModels();
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage();
  page.on('pageerror', (error) => console.error(error.message));
  // Files are served straight from the disk, no web server needed.
  await page.route(`${HOST}/**`, (route) => {
    const path = new URL(route.request().url()).pathname.slice(1);
    const contentType = TYPES[path.split('.').pop()] ?? 'application/octet-stream';
    try {
      return route.fulfill({ body: readFileSync(new URL(path, ROOT)), contentType });
    } catch {
      return route.fulfill({ status: 404 });
    }
  });
  await page.goto(`${HOST}/tools/stage.html`);
  await page.waitForFunction(() => window.atlasNames);

  mkdirSync(new URL('assets/sprites/', ROOT), { recursive: true });
  for (const name of await page.evaluate(() => window.atlasNames)) {
    const { image, json } = await page.evaluate((n) => window.buildAtlas(n), name);
    const bytes = Buffer.from(image, 'base64');
    writeFileSync(new URL(`assets/sprites/${name}.webp`, ROOT), bytes);
    writeFileSync(new URL(`assets/sprites/${name}.json`, ROOT), JSON.stringify(json));
    const { w, h } = json.meta.size;
    console.log(`${name}: ${Object.keys(json.frames).length} frames, ${w}x${h}, ${Math.round(bytes.length / 1024)} KB`);
  }
} finally {
  await browser.close();
}
