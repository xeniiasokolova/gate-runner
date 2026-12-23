# Gate Runner

A playable ad in the crowd runner genre. Lead a squad of knights to the castle, pick the right gates, fight the skeletons and the boss, and rescue the princess.

![Gameplay: gates, a fight with skeletons, the boss and the rescue](docs/screenshots.webp)

## Highlights

- **One HTML file, 1.75 MB.** Code, graphics and sound are embedded, and the game makes no network requests while it runs.
- **About 30 seconds** from the first touch to the packshot with a call to action.
- **Any screen.** Portrait and landscape, touch and mouse, full page or inside an iframe.
- **Easy to reskin.** Balance, colors, texts and volume live in [src/settings.js](src/settings.js).

Built with PixiJS 8, JavaScript, Vite and the Web Audio API.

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
npm run build           # every version, a single HTML file each
```

The atlases are already in the repository. To render them again after changing a model, run `npm run sprites`. It downloads the source models and needs Google Chrome.

## Versions

The same game is built with two endings:

| Version | After the game | File |
|---|---|---|
| `packshot` | The packshot appears by itself | `dist/packshot/index.html` |
| `misclick` | A tap anywhere opens the store, the packshot is shown on return | `dist/misclick/index.html` |

Versions and their settings are listed in [src/versions.js](src/versions.js), and `npm run build` builds all of them. The version for `npm run dev` is chosen in [src/settings.js](src/settings.js).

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
  core/        screen layout, input, sound, sprite loading, store link, version
  scenes/      game and packshot
  entities/    crowd, gates, enemies, castle, effects
  ui/          corner buttons, logo, misclick layer, text labels
  utils/       perspective and formation math
tools/         developer scripts: build of all versions, sprite rendering
```

To adapt the build for an ad network, replace the call in [src/core/store.js](src/core/store.js) with the one the network requires.

## Credits

All third-party models, sounds and music are CC0, the logo font is under the Open Font License. Authors and sources are listed in [assets/CREDITS.md](assets/CREDITS.md).
