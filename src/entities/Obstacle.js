import { Sprite } from 'pixi.js';
import { config } from '../config';
import { scaleAt, screenX, screenY } from '../utils/perspective';

// Width of the picture in the atlas.
const TEXTURE_WIDTH = 212;

/** Spiked log. Removes only the knights that touch it. */
export class Obstacle {
  constructor(data, texture, layer) {
    this.data = data;
    this.x = data.x;
    this.z = data.z;
    this.halfWidth = data.width / 2;
    this.view = new Sprite(texture);
    layer.addChild(this.view);
  }

  update(travelled) {
    this.z = this.data.z - travelled;
    this.view.visible = this.z < config.camera.drawDistance && this.z > -500;
    if (!this.view.visible) return;
    // Tied to distance rather than time, so every run plays out the same.
    this.x = this.data.x + Math.sin(this.z / 260) * this.data.moveRange;
    this.view.position.set(screenX(this.x, this.z), screenY(this.z));
    const scale = scaleAt(this.z);
    this.view.scale.set((scale * this.data.width) / TEXTURE_WIDTH, scale);
    this.view.zIndex = -this.z;
  }

  touches(x, z) {
    return (
      Math.abs(this.z - z) < config.obstacleDepth && Math.abs(this.x - x) < this.halfWidth + 10
    );
  }
}
