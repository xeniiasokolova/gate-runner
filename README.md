# Gate Runner

A playable ad in the crowd runner genre. Lead a squad of knights to the castle, pick the right gates, fight the skeletons and the boss, and rescue the princess.

![Gameplay: gates, a fight with skeletons, the boss and the rescue](docs/screenshots.webp)

## Highlights

- **One HTML file, 1.7 MB.** Code, graphics and sound are embedded, and the game makes no network requests while it runs.
- **About 30 seconds** from the first touch to the end card with a call to action.
- **Any screen.** Portrait and landscape, touch and mouse, full page or inside an iframe.
- **Easy to reskin.** Balance, colors, texts and volume live in [src/config.ts](src/config.ts).

Built with PixiJS 8, TypeScript, Vite and the Web Audio API.

## How it works

**3D look in a 2D game.** The characters start as 3D models. A [build tool](tools/stage.js) renders their animations with three.js from the angle of the game camera and packs the frames into two WebP atlases. The game itself draws only sprites, so a crowd of a hundred knights stays cheap.

**Perspective without a 3D engine.** Every object has a position on the road, and [a few lines of math](src/utils/perspective.ts) turn it into a screen position and scale.

**Crowd.** Knights stand in a sunflower pattern, which fills a circle evenly for any number of units. When someone falls, only the outermost knight moves into the gap, so the formation stays calm.

## Run it locally

Requires Node.js 22.12 or newer.

```bash
npm install
npm run dev             # local server
npm run dev -- --host   # also opens on a phone in the same Wi-Fi network
npm run build           # single HTML file in dist/
```

The atlases are already in the repository. To render them again after changing a model, run `npm run sprites`. It downloads the source models and needs Google Chrome.

## Project structure

```
src/
  config.ts    balance, colors, texts, volume
  main.ts      entry point
  scenes/      game and end card
  entities/    crowd, gates, enemies, castle, effects
  utils/       perspective, input, sound, sprite loading
assets/        sprite atlases, sounds, credits
tools/         rendering of 3D models into sprites
```

To adapt the build for an ad network, replace the call in [src/utils/store.ts](src/utils/store.ts) with the one the network requires.

## Credits

All third-party models, sounds and music are CC0. Authors and sources are listed in [assets/CREDITS.md](assets/CREDITS.md).
