import { Sprite } from 'pixi.js';
import { settings } from '../settings';
import { scaleAt, screenX, screenY } from '../utils/perspective';
import { loopFrame } from '../core/sprites';
import { Actor } from './Actor';

const WALK_TIME = 1;
// She stops halfway, where the crowd does not cover her.
const WALK_SHARE = 0.45;

/** The goal of the run. The princess comes out when the boss is defeated. */
export class Castle {
  z = settings.boss.z + settings.castleOffset;
  rescueTime = -1;

  constructor(sprites, layers) {
    this.castle = this.addCastle(sprites.castle, layers.world);
    this.princessFrames = sprites.princess;
    this.princess = new Actor(sprites.princess.run[0], sprites.shadow, layers, 1.1);
    this.princess.visible = false;
  }

  releasePrincess() {
    this.rescueTime = 0;
    this.princess.visible = true;
  }

  update(dt, distance) {
    this.z -= distance;
    // From afar the castle stays on the horizon, so the goal is always visible.
    const z = Math.min(this.z, settings.camera.drawDistance + 100);
    this.castle.position.set(screenX(0, z), screenY(z));
    this.castle.scale.set(scaleAt(z));
    this.castle.zIndex = -z;

    if (this.rescueTime < 0) return;
    this.rescueTime += dt;
    const walked = Math.min(1, this.rescueTime / WALK_TIME);
    const frames = walked < 1 ? this.princessFrames.run : this.princessFrames.cheer;
    this.princess.sprite.texture = loopFrame(frames, this.rescueTime, 12);
    this.princess.place(0, z - 100 - walked * settings.castleOffset * WALK_SHARE);
  }

  addCastle(texture, layer) {
    const castle = new Sprite(texture);
    layer.addChild(castle);
    return castle;
  }
}
