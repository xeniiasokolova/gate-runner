import { Graphics } from 'pixi.js';
import { settings } from '../settings';
import { screenX, screenY } from '../utils/perspective';

// Wide and close enough to cover the screen in any orientation.
const GRASS_HALF_WIDTH = 6000;
const NEAR_Z = -600;

/** Ground with moving stripes, which create the feeling of speed. */
export class Road {
  view = new Graphics();

  update(travelled) {
    const { colors, camera, road } = settings;
    const step = road.stripeLength;
    const start = NEAR_Z - (travelled % (step * 2));

    this.view.clear();
    // The horizon is infinitely far, so the grass goes all the way up to it.
    this.view
      .rect(-GRASS_HALF_WIDTH, camera.horizonY, GRASS_HALF_WIDTH * 2, GRASS_HALF_WIDTH)
      .fill(colors.grass);
    this.stripes(start, GRASS_HALF_WIDTH, colors.grassStripe);

    // The road leads to the castle and ends there.
    const castleZ = settings.boss.z + settings.castleOffset - travelled;
    const end = Math.min(castleZ, camera.drawDistance + 100);
    this.band(NEAR_Z, end, road.halfWidth + 16, colors.roadEdge);
    this.band(NEAR_Z, end, road.halfWidth, colors.road);
    this.stripes(start, road.halfWidth, colors.roadStripe, end);
  }

  stripes(start, halfWidth, color, end = settings.camera.drawDistance) {
    const step = settings.road.stripeLength;
    for (let z = start; z < end; z += step * 2) {
      if (z + step > NEAR_Z)
        this.band(Math.max(z, NEAR_Z), Math.min(z + step, end), halfWidth, color);
    }
  }

  band(near, far, halfWidth, color) {
    this.view
      .poly([
        screenX(-halfWidth, near),
        screenY(near),
        screenX(halfWidth, near),
        screenY(near),
        screenX(halfWidth, far),
        screenY(far),
        screenX(-halfWidth, far),
        screenY(far),
      ])
      .fill(color);
  }
}
