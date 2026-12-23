# Gate Runner

A playable ad: lead a crowd of knights through +/× gates and rescue the princess. Built with PixiJS 8 and TypeScript.

## Development

```bash
npm install
npm run dev             # local server
npm run dev -- --host   # also available to a phone on the same Wi-Fi
npm run build           # single HTML file in dist/
npm run sprites         # render the 3D models into sprite atlases (needs Chrome)
```

## Graphics

The game is 2D, but the characters come from 3D models. `npm run sprites` downloads the models, renders their animations with three.js from the angle of the game camera and packs the frames into two WebP atlases. This keeps the 3D look, while a crowd of a hundred knights stays cheap to draw.

All source assets are CC0, see [assets/CREDITS.md](assets/CREDITS.md).
