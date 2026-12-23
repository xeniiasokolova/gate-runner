# Gate Runner

A playable ad in the crowd runner genre. Lead a squad of knights to the castle, pick the right gates, fight the skeletons and the boss, and rescue the princess.

**[▶ Play in the browser](https://xeniiasokolova.github.io/gate-runner/)**, on a phone or a computer. There is also a [version with the misclick layer](https://xeniiasokolova.github.io/gate-runner/misclick/).

<img src="docs/preview.gif" width="270" alt="Gameplay from the first gate to the packshot">

## Highlights

- **One HTML file, 1.7 MB.** Code, graphics and sound are embedded, and the game makes no network requests while it runs.
- **Builds for nine ad networks** with one command, from AppLovin and Unity to Google and TikTok.
- **About 30 seconds** from the first touch to the packshot with a call to action.
- **Any screen.** Portrait and landscape, touch and mouse, full page or inside an iframe.
- **Easy to reskin.** Balance, colors, texts and volume live in [src/settings.js](src/settings.js).

Built with PixiJS 8, JavaScript, Vite and the Web Audio API.

![Gates, a fight with skeletons, the boss and the rescue](docs/screenshots.webp)

## How it works

**3D look in a 2D game.** The characters start as 3D models. A [build tool](tools/stage.js) renders their animations with three.js from the angle of the game camera and packs the frames into two WebP atlases. The game itself draws only sprites, so a crowd of a hundred knights stays cheap.

**Perspective without a 3D engine.** Every object has a position on the road, and [a few lines of math](src/utils/perspective.js) turn it into a screen position and scale.

**Crowd.** Knights stand in a sunflower pattern, which fills a circle evenly for any number of units. When someone falls, only the outermost knight moves into the gap, so the formation stays calm.

## Run it locally

Requires Node.js 22.12 or newer.

```bash
npm install
npm run dev             # local server
npm run dev -- --host   # also opens on a phone in the same Wi-Fi network
npm run build           # every version for every ad network
npm run build -- unity  # only the listed networks
```

The atlases are already in the repository. To render them again after changing a model, run `npm run sprites`. It downloads the source models and needs Google Chrome.

## Versions

The same game is built with two endings:

| Id | Version | After the game |
|---|---|---|
| 1 | `packshot` | The packshot appears by itself |
| 2 | `misclick` | A tap anywhere opens the store, the packshot is shown on return |

Versions and their settings are listed in [src/versions.js](src/versions.js), and `npm run build` builds all of them. The version for `npm run dev` is chosen by id in [src/settings.js](src/settings.js).

## Ad networks

The result is saved to `dist/<version>/<network>/`.

| Network | Package | Store call |
|---|---|---|
| `web` | `index.html` | A new tab, for the portfolio page |
| `applovin` | `index.html` | `mraid.open(url)` |
| `unity` | `index.html` | `mraid.open(url)` |
| `facebook` | `index.html`, up to 2 MB | `FbPlayableAd.onCTAClick()` |
| `moloco` | `index.html` | `FbPlayableAd.onCTAClick()` |
| `google` | ZIP | `ExitApi.exit()` |
| `liftoff` | `index.html` | `Liftoff.open()` or `mraid.open()` |
| `vungle` | `ad.html` | `download` message to the parent page |
| `mintegral` | ZIP, the folder and the file share its name | `install()` |
| `tiktok` | ZIP with `config.json` | `openAppStore()` |

- The calls of each network live in [src/networks](src/networks), and a build contains only the ones it needs.
- Package formats, size limits and page tags are listed in [tools/networks.mjs](tools/networks.mjs). The build stops if a file is too large or contains something the network rejects.
- The game waits until the ad is visible, pauses with the sound when it is covered, and never opens the store on the first tap.
- Unity gets only the `packshot` version, because it allows the store to open only from a visible button.
- Store links for AppLovin and Unity are set in `storeUrls` in [src/settings.js](src/settings.js). The other networks take the link from the ad account.

## Project structure

```
assets/
  sprites/     atlases with all characters, their animation frames and scenery
  images/      logo
  sounds/      music and sound effects
  CREDITS.md   authors and licenses
src/
  main.js      entry point
  settings.js  current version, balance, colors, texts, volume
  versions.js  versions of the playable and their settings
  core/        screen layout, input, sound, sprite loading, version
  networks/    calls of each ad network
  scenes/      game and packshot
  entities/    crowd, gates, enemies, castle, effects
  ui/          logo, buttons, misclick layer, text labels
  utils/       perspective and formation math
docs/          cover, preview and screenshots
tools/         developer scripts: builds for ad networks, sprite rendering
```

## Publishing

Every push to `main` builds the game and publishes it to GitHub Pages, see [.github/workflows/pages.yml](.github/workflows/pages.yml). The site also serves [portfolio.json](portfolio.json) with the description, cover and video preview for the portfolio page.

## Credits

All third-party models, sounds and music are CC0, the logo font is under the Open Font License. Authors and sources are listed in [assets/CREDITS.md](assets/CREDITS.md).
