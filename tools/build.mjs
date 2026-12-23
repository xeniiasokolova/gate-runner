// Builds the playable for every version and ad network.
//   npm run build                    everything
//   npm run build -- unity google    only these networks
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { strToU8, zipSync } from 'fflate';
import { build } from 'vite';
import { versions } from '../src/versions.js';
import { networks } from './networks.mjs';

const PLAYABLE = 'gate_runner';
const MAX_SIZE = 5;
// No network accepts requests, redirects or saved data.
const FORBIDDEN = ['XMLHttpRequest', 'window.location', 'localStorage', 'import.meta'];

const root = fileURLToPath(new URL('..', import.meta.url));

const names = process.argv.slice(2);
const unknown = names.filter((name) => !networks.some((network) => network.name === name));
if (unknown.length) throw new Error(`Unknown network: ${unknown.join(', ')}`);
const selected = networks.filter(({ name }) => !names.length || names.includes(name));

if (!names.length) await rm(`${root}dist`, { recursive: true, force: true });

for (const version of versions) {
  // Networks with the same calls share the bundle, only the page differs.
  const pages = new Map();
  for (const network of selected) {
    if (network.versions && !network.versions.includes(version.name)) continue;
    if (!pages.has(network.api)) pages.set(network.api, await buildPage(version, network.api));
    await savePackage(version, network, addTags(pages.get(network.api), network));
  }
}

/** Returns the page with all code and assets inside of it. */
async function buildPage(version, api) {
  const { output } = await build({
    root,
    mode: version.name,
    logLevel: 'warn',
    resolve: { alias: { '#network': `${root}src/networks/${api}.js` } },
    build: { write: false },
  });
  return moveScriptToEnd(output.find(({ fileName }) => fileName === 'index.html').source);
}

/** Some networks do not run module scripts, and a usual one has to wait for the page. */
function moveScriptToEnd(html) {
  const start = html.indexOf('<script type="module"');
  const codeStart = html.indexOf('>', start) + 1;
  const end = html.indexOf('</script>', start);
  if (start < 0 || end < 0) throw new Error('The page has no script');
  const code = html.slice(codeStart, end);
  const page = html.slice(0, start) + html.slice(end + '</script>'.length);
  const bodyEnd = page.lastIndexOf('</body>');
  return `${page.slice(0, bodyEnd)}<script>${code}</script>\n  ${page.slice(bodyEnd)}`;
}

function addTags(html, { head = [], controls }) {
  const tags = [...head];
  if (controls) {
    const { top, bottom } = controls;
    tags.push(`<style>:root{--controls-top:${top}px;--controls-bottom:${bottom}px}</style>`);
  }
  const headEnd = html.indexOf('</head>');
  return html.slice(0, headEnd) + tags.map((tag) => `  ${tag}\n  `).join('') + html.slice(headEnd);
}

async function savePackage(version, network, html) {
  const { file = 'index.html', zip, extra = {}, maxSize = MAX_SIZE, forbidden = [] } = network;
  const label = `${version.name}/${network.name}`;

  const found = [...FORBIDDEN, ...forbidden].filter((text) => html.includes(text));
  if (found.length) throw new Error(`${label} contains forbidden text: ${found.join(', ')}`);

  const name = `${PLAYABLE}_${version.name}`;
  const page = file.replaceAll('{name}', name);
  let path = page;
  let data = strToU8(html);
  if (zip) {
    const files = { [page]: data };
    for (const [key, text] of Object.entries(extra)) files[key] = strToU8(text);
    path = `${name}.zip`;
    data = zipSync(files, { level: 9 });
  }

  const size = data.length / 1024 / 1024;
  if (size > maxSize) throw new Error(`${label} is ${size.toFixed(2)} MB, limit ${maxSize} MB`);

  const target = `${root}dist/${label}/${path}`;
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, data);
  console.log(`${`dist/${label}/${path}`.padEnd(56)} ${size.toFixed(2)} MB`);
}
