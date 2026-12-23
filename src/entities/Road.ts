import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { config } from '../config';
import { scaleAt, screenX, screenY } from '../utils/perspective';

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

    this.band(NEAR_Z, 1e6, road.halfWidth + 16, colors.roadEdge);
    this.band(NEAR_Z, 1e6, road.halfWidth, colors.road);
    this.stripes(start, road.halfWidth, colors.roadStripe);
  }

  private stripes(start: number, halfWidth: number, color: string): void {
    const step = config.road.stripeLength;
    for (let z = start; z < config.camera.drawDistance; z += step * 2) {
      if (z + step > NEAR_Z) this.band(Math.max(z, NEAR_Z), z + step, halfWidth, color);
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
  private readonly items: { sprite: Sprite; x: number; z: number }[] = [];

  constructor(texture: Texture, layer: Container) {
    const { treeCount, halfWidth } = config.road;
    for (let i = 0; i < treeCount; i++) {
      const sprite = new Sprite({ texture, anchor: { x: 0.5, y: 1 } });
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (halfWidth + 110 + Math.random() ** 2 * 1300);
      this.items.push({ sprite, x, z: (i / treeCount) * config.camera.drawDistance });
      layer.addChild(sprite);
    }
  }

  update(distance: number): void {
    for (const tree of this.items) {
      tree.z -= distance;
      if (tree.z < NEAR_Z) tree.z += config.camera.drawDistance - NEAR_Z;
      tree.sprite.position.set(screenX(tree.x, tree.z), screenY(tree.z));
      tree.sprite.scale.set(scaleAt(tree.z));
      tree.sprite.zIndex = -tree.z;
    }
  }
}
