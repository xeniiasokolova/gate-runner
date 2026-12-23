import { Container, Sprite, type Texture } from 'pixi.js';
import { scaleAt, screenX, screenY } from '../utils/perspective';

const FALL_TIME = 0.7;
const FALL_HEIGHT = 130;
const FALL_SPEED_X = 260;

/** One character standing on the road: a knight or a skeleton. */
export class Unit {
  readonly sprite: Sprite;
  /** Desynchronizes the steps. */
  readonly phase = Math.random() * Math.PI;
  /** Place in the formation. */
  slot = 0;
  /** Grows from 0 to 1 when the unit appears. */
  size = 0;

  constructor(texture: Texture, layer: Container, public x: number, public z: number) {
    this.sprite = new Sprite({ texture, anchor: { x: 0.5, y: 1 } });
    layer.addChild(this.sprite);
  }

  place(jump: number, rotation: number): void {
    const scale = scaleAt(this.z);
    this.sprite.position.set(screenX(this.x, this.z), screenY(this.z) - jump * scale);
    this.sprite.scale.set(scale * this.size);
    this.sprite.rotation = rotation;
    this.sprite.zIndex = -this.z;
  }
}

/** Defeated units are thrown up and aside, so the losses stand out from the crowd. */
export class FallenUnits {
  private items: { unit: Unit; age: number; side: number }[] = [];

  add(unit: Unit): void {
    const side = (unit.phase < Math.PI / 2 ? -1 : 1) * (0.4 + Math.random() * 0.6);
    this.items.push({ unit, age: 0, side });
  }

  update(dt: number, distance: number): void {
    this.items = this.items.filter((item) => {
      const { unit, side } = item;
      item.age += dt;
      const progress = item.age / FALL_TIME;
      if (progress >= 1) {
        unit.sprite.destroy();
        return false;
      }
      unit.z = Math.max(-500, unit.z - distance);
      unit.x += side * FALL_SPEED_X * dt;
      unit.place(Math.sin(progress * Math.PI) * FALL_HEIGHT, side * progress * 5);
      unit.sprite.alpha = 1 - progress ** 3;
      return true;
    });
  }
}
