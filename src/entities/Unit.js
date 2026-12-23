import { config } from '../config';
import { loopFrame } from '../utils/sprites';
import { Actor } from './Actor';

const FALL_TIME = 0.7;
const FALL_HEIGHT = 130;
const FALL_SPEED_X = 260;
const FPS = { idle: 6, run: 15, attack: 14, cheer: 12 };

/** One fighter on the road: a knight or a skeleton. */
export class Unit {
  /** From 0 to 1, keeps the units from moving in sync. */
  phase = Math.random();
  /** Place in the formation. */
  slot = 0;
  /** Direction of the attack: 1 is away from the camera, -1 is towards it. */
  facing = 1;
  /** Grows from 0 to 1 when the unit appears. */
  size = 0;

  constructor(frames, shadow, layers, x, z) {
    this.frames = frames;
    this.x = x;
    this.z = z;
    this.actor = new Actor(frames.idle[0], shadow, layers, 0.62);
  }

  animate(action, time) {
    this.actor.sprite.texture = loopFrame(this.frames[action], time, FPS[action], this.phase);
    const jump = action === 'cheer' ? Math.abs(Math.sin(time * 7 + this.phase * Math.PI)) * 26 : 0;
    // Short lunges at different moments make the fight look alive.
    const strike = Math.max(0, Math.sin((time * 1.75 + this.phase) * Math.PI * 2));
    const lunge = action === 'attack' ? strike * config.fight.lunge * this.facing : 0;
    this.actor.place(this.x, this.z + lunge, { jump, scale: this.size });
  }

  startFall() {
    this.actor.sprite.texture = this.frames.fall[0];
  }

  fall(progress, side) {
    this.actor.place(this.x, this.z, {
      jump: Math.sin(progress * Math.PI) * FALL_HEIGHT,
      rotation: side * progress * 5,
      scale: this.size,
    });
    this.actor.alpha = 1 - progress ** 3;
  }
}

/** Defeated units are thrown up and aside, so the losses stand out from the crowd. */
export class FallenUnits {
  items = [];

  add(unit) {
    const side = (unit.phase < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.6);
    unit.startFall();
    this.items.push({ unit, age: 0, side });
  }

  update(dt, distance) {
    this.items = this.items.filter((item) => {
      const { unit, side } = item;
      item.age += dt;
      const progress = item.age / FALL_TIME;
      if (progress >= 1) {
        unit.actor.destroy();
        return false;
      }
      unit.z = Math.max(-500, unit.z - distance);
      unit.x += side * FALL_SPEED_X * dt;
      unit.fall(progress, side);
      return true;
    });
  }
}
