import { Container, Sprite, type Text, type Texture } from 'pixi.js';
import { config } from '../config';
import { createLabel } from '../utils/label';
import { scaleAt, screenX, screenY } from '../utils/perspective';
import type { Obstacle } from './Obstacle';

type Knight = {
  sprite: Sprite;
  x: number;
  z: number;
  /** Desynchronizes running steps. */
  phase: number;
  /** Grows from 0 to 1 when the knight appears. */
  size: number;
};

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const FALL_TIME = 0.45;

export class Crowd {
  count = 0;
  x = 0;
  private targetX = 0;
  private time = 0;
  private knights: Knight[] = [];
  private fallen: { knight: Knight; age: number }[] = [];
  private readonly label: Text;

  constructor(
    private readonly texture: Texture,
    private readonly layer: Container,
    overlay: Container,
  ) {
    this.label = createLabel('', 58);
    overlay.addChild(this.label);
    this.setCount(config.crowd.startCount);
  }

  move(deltaX: number): void {
    const limit = config.road.halfWidth - Math.max(40, this.radius * 0.6);
    this.targetX = Math.min(limit, Math.max(-limit, this.targetX + deltaX));
  }

  setCount(count: number): void {
    this.count = count;
    const visible = Math.min(count, config.crowd.maxVisible);
    while (this.knights.length < visible) this.spawn();
    while (this.knights.length > visible) this.drop(this.knights.length - 1);
    this.showCount();
    // A large crowd has less room to the sides, so apply the new limit.
    this.move(0);
  }

  collide(obstacle: Obstacle): void {
    // When sprites are capped, each one stands for several knights.
    const weight = this.count / Math.max(1, this.knights.length);
    let hits = 0;
    for (let i = this.knights.length - 1; i >= 0; i--) {
      if (!obstacle.touches(this.knights[i].x, this.knights[i].z)) continue;
      this.drop(i);
      hits++;
    }
    if (hits > 0) this.setCount(Math.max(0, Math.round(this.count - hits * weight)));
  }

  update(dt: number, running: boolean, distance: number): void {
    const { followSpeed, formationSpeed, spacing } = config.crowd;
    this.time += dt;
    // Exponential smoothing gives the same motion at any frame rate.
    this.x += (this.targetX - this.x) * (1 - Math.exp(-followSpeed * dt));
    const t = 1 - Math.exp(-formationSpeed * dt);
    const edge = config.road.halfWidth - 20;

    this.knights.forEach((knight, i) => {
      // Sunflower pattern: evenly fills a circle for any number of knights.
      const radius = spacing * Math.sqrt(i);
      const slotX = this.x + Math.cos(i * GOLDEN_ANGLE) * radius;
      const slotZ = Math.sin(i * GOLDEN_ANGLE) * radius;
      knight.x += (Math.min(edge, Math.max(-edge, slotX)) - knight.x) * t;
      knight.z += (slotZ - knight.z) * t;
      knight.size = Math.min(1, knight.size + dt * 5);

      const step = running ? this.time * 13 + knight.phase : 0;
      this.place(knight, running ? Math.abs(Math.sin(step)) * 9 : 0);
      knight.sprite.rotation = Math.sin(step) * 0.07;
    });

    this.updateFallen(dt, distance);

    const top = Math.max(0, this.radius);
    this.label.position.set(screenX(this.x, top), screenY(top) - 120);
    this.label.scale.set(1 + (this.label.scale.x - 1) * Math.exp(-10 * dt));
  }

  private get radius(): number {
    return config.crowd.spacing * Math.sqrt(this.knights.length);
  }

  private spawn(): void {
    const sprite = new Sprite({ texture: this.texture, anchor: { x: 0.5, y: 1 } });
    this.layer.addChild(sprite);
    this.knights.push({ sprite, x: this.x, z: 0, phase: Math.random() * Math.PI, size: 0 });
  }

  private drop(index: number): void {
    const [knight] = this.knights.splice(index, 1);
    this.fallen.push({ knight, age: 0 });
  }

  /** Fallen knights tip over, fade out and stay behind with the road. */
  private updateFallen(dt: number, distance: number): void {
    this.fallen = this.fallen.filter((item) => {
      item.age += dt;
      const progress = item.age / FALL_TIME;
      if (progress >= 1) {
        item.knight.sprite.destroy();
        return false;
      }
      item.knight.z = Math.max(-500, item.knight.z - distance);
      this.place(item.knight, Math.sin(progress * Math.PI) * 50);
      item.knight.sprite.rotation = progress * 1.6;
      item.knight.sprite.alpha = 1 - progress;
      return true;
    });
  }

  private place(knight: Knight, jump: number): void {
    const scale = scaleAt(knight.z);
    knight.sprite.position.set(screenX(knight.x, knight.z), screenY(knight.z) - jump * scale);
    knight.sprite.scale.set(scale * knight.size);
    knight.sprite.zIndex = -knight.z;
  }

  private showCount(): void {
    const text = String(this.count);
    if (this.label.text === text) return;
    this.label.text = text;
    this.label.scale.set(1.5);
    this.label.visible = this.count > 0;
  }
}
