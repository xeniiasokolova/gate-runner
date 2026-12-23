import { Container, Sprite, type Texture } from 'pixi.js';
import { scaleAt, screenX, screenY } from '../utils/perspective';

const FALL_TIME = 0.45;

/** One character standing on the road: a knight or a skeleton. */
export class Unit {
  readonly sprite: Sprite;
  /** Desynchronizes the steps. */
  readonly phase = Math.random() * Math.PI;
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

/** Defeated units tip over, fade out and stay behind with the road. */
export class FallenUnits {
  private items: { unit: Unit; age: number }[] = [];

  add(unit: Unit): void {
    this.items.push({ unit, age: 0 });
  }

  update(dt: number, distance: number): void {
    this.items = this.items.filter((item) => {
      const { unit } = item;
      item.age += dt;
      const progress = item.age / FALL_TIME;
      if (progress >= 1) {
        unit.sprite.destroy();
        return false;
      }
      unit.z = Math.max(-500, unit.z - distance);
      unit.place(Math.sin(progress * Math.PI) * 50, progress * 1.6);
      unit.sprite.alpha = 1 - progress;
      return true;
    });
  }
}
