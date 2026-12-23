import { Graphics } from 'pixi.js';
import { config, type ObstacleConfig } from '../config';
import { scaleAt, screenX, screenY } from '../utils/perspective';

/** Spiked barrier. Removes only the knights that touch it. */
export class Obstacle {
  readonly view = new Graphics();
  x: number;
  z: number;
  readonly halfWidth: number;

  constructor(private readonly data: ObstacleConfig) {
    this.x = data.x;
    this.z = data.z;
    this.halfWidth = data.width / 2;

    const spikes = Math.round(data.width / 34);
    const step = data.width / spikes;
    for (let i = 0; i < spikes; i++) {
      const left = -this.halfWidth + i * step;
      this.view.poly([left + 3, -42, left + step / 2, -88, left + step - 3, -42]);
    }
    this.view
      .fill(config.colors.obstacleSpike)
      .roundRect(-this.halfWidth, -48, data.width, 52, 10)
      .fill(config.colors.obstacle);
  }

  update(travelled: number): void {
    this.z = this.data.z - travelled;
    this.view.visible = this.z < config.camera.drawDistance && this.z > -500;
    if (!this.view.visible) return;
    // Tied to distance rather than time, so every run plays out the same.
    this.x = this.data.x + Math.sin(this.z / 260) * this.data.moveRange;
    this.view.position.set(screenX(this.x, this.z), screenY(this.z));
    this.view.scale.set(scaleAt(this.z));
    this.view.zIndex = -this.z;
  }

  touches(x: number, z: number): boolean {
    return (
      Math.abs(this.z - z) < config.obstacleDepth && Math.abs(this.x - x) < this.halfWidth + 10
    );
  }
}
