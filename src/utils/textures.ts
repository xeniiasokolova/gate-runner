import { Graphics, type Renderer, type Texture } from 'pixi.js';
import { config } from '../config';

export type GameTextures = { knight: Texture; tree: Texture };

/** Placeholder art. Will be replaced by a sprite atlas. */
export function createTextures(renderer: Renderer): GameTextures {
  const { colors } = config;

  const knight = new Graphics()
    .roundRect(-13, -14, 10, 16, 4)
    .roundRect(3, -14, 10, 16, 4)
    .fill(colors.textOutline)
    .roundRect(-19, -48, 38, 38, 12)
    .fill(colors.knightArmor)
    .circle(0, -58, 16)
    .fill(colors.knightHelmet)
    .roundRect(-4, -84, 8, 22, 4)
    .fill(colors.knightPlume);

  const tree = new Graphics()
    .rect(-10, -50, 20, 50)
    .fill(colors.treeTrunk)
    .poly([-65, -40, 0, -210, 65, -40])
    .fill(colors.treeTop);

  const textures = {
    knight: renderer.generateTexture({ target: knight, resolution: 2, antialias: true }),
    tree: renderer.generateTexture({ target: tree, resolution: 2, antialias: true }),
  };
  knight.destroy();
  tree.destroy();
  return textures;
}
