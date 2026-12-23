import { type Container, Sprite, type Texture } from 'pixi.js';
import { config } from '../config';
import { scaleAt, screenX, screenY } from '../utils/perspective';

const WALK_TIME = 1;
// She stops halfway, where the crowd does not cover her.
const WALK_SHARE = 0.45;
const PRINCESS_SCALE = 1.7;

/** The goal of the run. The princess comes out when the boss is defeated. */
export class Castle {
  private z = config.boss.z + config.castleOffset;
  private rescueTime = -1;
  private readonly castle: Sprite;
  private readonly princess: Sprite;

  constructor(castle: Texture, princess: Texture, layer: Container) {
    this.castle = new Sprite({ texture: castle, anchor: { x: 0.5, y: 1 } });
    this.princess = new Sprite({ texture: princess, anchor: { x: 0.5, y: 1 }, visible: false });
    layer.addChild(this.castle, this.princess);
  }

  releasePrincess(): void {
    this.rescueTime = 0;
    this.princess.visible = true;
  }

  update(dt: number, distance: number): void {
    this.z -= distance;
    // From afar the castle stays on the horizon, so the goal is always visible.
    const z = Math.min(this.z, config.camera.drawDistance + 100);
    this.castle.position.set(screenX(0, z), screenY(z));
    this.castle.scale.set(scaleAt(z));
    this.castle.zIndex = -z;

    if (this.rescueTime < 0) return;
    this.rescueTime += dt;
    const walked = Math.min(1, this.rescueTime / WALK_TIME);
    const princessZ = z - 10 - walked * config.castleOffset * WALK_SHARE;
    const jump = Math.abs(Math.sin(this.rescueTime * 9)) * 22;
    const scale = scaleAt(princessZ);
    this.princess.position.set(screenX(0, princessZ), screenY(princessZ) - jump * scale);
    this.princess.scale.set(scale * PRINCESS_SCALE);
    this.princess.zIndex = -princessZ;
  }
}
