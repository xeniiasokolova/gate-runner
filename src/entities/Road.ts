import { Graphics } from 'pixi.js';
import { config } from '../config';
import { screenX, screenY } from '../utils/perspective';
import type { GameSprites } from '../utils/sprites';
import { Actor, type Layers } from './Actor';

// Wide and close enough to cover the screen in any orientation.
const GRASS_HALF_WIDTH = 6000;
const NEAR_Z = -600;

/** Ground with moving stripes, which create the feeling of speed. */
export class Road {
  readonly view = new Graphics();

  update(travelled: number): void {
    const { colors, camera, road } = config;
    const step = road.stripeLength;
    const start = NEAR_Z - (travelled % (step * 2));

    this.view.clear();
    // The horizon is infinitely far, so the grass goes all the way up to it.
    this.view
      .rect(-GRASS_HALF_WIDTH, camera.horizonY, GRASS_HALF_WIDTH * 2, GRASS_HALF_WIDTH)
      .fill(colors.grass);
    this.stripes(start, GRASS_HALF_WIDTH, colors.grassStripe);

    // The road leads to the castle and ends there.
    const castleZ = config.boss.z + config.castleOffset - travelled;
    const end = Math.min(castleZ, camera.drawDistance + 100);
    this.band(NEAR_Z, end, road.halfWidth + 16, colors.roadEdge);
    this.band(NEAR_Z, end, road.halfWidth, colors.road);
    this.stripes(start, road.halfWidth, colors.roadStripe, end);
  }

  private stripes(start: number, halfWidth: number, color: string, end = config.camera.drawDistance): void {
    const step = config.road.stripeLength;
    for (let z = start; z < end; z += step * 2) {
      if (z + step > NEAR_Z) this.band(Math.max(z, NEAR_Z), Math.min(z + step, end), halfWidth, color);
    }
  }

  private band(near: number, far: number, halfWidth: number, color: string): void {
    this.view
      .poly([
        screenX(-halfWidth, near), screenY(near),
        screenX(halfWidth, near), screenY(near),
        screenX(halfWidth, far), screenY(far),
        screenX(-halfWidth, far), screenY(far),
      ])
      .fill(color);
  }
}

/** Trees along the road. They are reused: a passed tree reappears far ahead. */
export class Trees {
  private readonly items: { actor: Actor; x: number; z: number; scale: number }[] = [];

  constructor(sprites: GameSprites, layers: Layers) {
    const { treeCount, halfWidth } = config.road;
    for (let i = 0; i < treeCount; i++) {
      const texture = sprites.trees[Math.floor(Math.random() * sprites.trees.length)];
      const actor = new Actor(texture, sprites.shadow, layers, 1.3);
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (halfWidth + 110 + Math.random() ** 2 * 1300);
      const z = (i / treeCount) * config.camera.drawDistance;
      this.items.push({ actor, x, z, scale: 0.9 + Math.random() * 0.5 });
    }
  }

  update(distance: number): void {
    for (const tree of this.items) {
      tree.z -= distance;
      if (tree.z < NEAR_Z) tree.z += config.camera.drawDistance - NEAR_Z;
      tree.actor.place(tree.x, tree.z, { scale: tree.scale });
    }
  }
}
