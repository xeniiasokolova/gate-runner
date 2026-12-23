import { type Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { config } from '../config';
import { scaleAt, screenX, screenY } from '../utils/perspective';
import type { Crowd } from './Crowd';

const REACH = 90;

export class Boss {
  health = config.boss.health;
  private z = config.boss.z;
  private time = 0;
  private swingTimer = 0;
  private fallProgress = 0;
  private readonly sprite: Sprite;
  private readonly bar = new Graphics();

  constructor(texture: Texture, layer: Container, overlay: Container) {
    this.sprite = new Sprite({ texture, anchor: { x: 0.5, y: 1 } });
    layer.addChild(this.sprite);
    overlay.addChild(this.bar);
  }

  get defeated(): boolean {
    return this.health <= 0;
  }

  meets(crowd: Crowd): boolean {
    return this.z < crowd.radius + REACH;
  }

  fight(dt: number, crowd: Crowd): void {
    const { knightDamage, maxAttackers, swingInterval, swingKills } = config.boss;
    crowd.moveToCenter();
    // As the front line thins out, the others step up to the boss.
    crowd.forward += (this.z - REACH - crowd.radius - crowd.forward) * (1 - Math.exp(-6 * dt));

    this.health -= Math.min(crowd.count, maxAttackers) * knightDamage * dt;
    this.swingTimer += dt;
    if (this.swingTimer >= swingInterval && !this.defeated) {
      this.swingTimer -= swingInterval;
      crowd.setCount(crowd.count - swingKills);
    }
  }

  update(dt: number, distance: number): void {
    this.time += dt;
    this.z -= distance;
    if (this.defeated) this.fallProgress = Math.min(1, this.fallProgress + dt * 1.6);

    const scale = scaleAt(this.z);
    this.sprite.visible = this.z < config.camera.drawDistance && this.fallProgress < 1;
    this.sprite.position.set(screenX(0, this.z), screenY(this.z));
    this.sprite.zIndex = -this.z;
    this.sprite.scale.set(scale, scale * (1 + Math.sin(this.time * 4) * 0.02));
    this.sprite.alpha = 1 - this.fallProgress ** 3;
    this.sprite.rotation = this.defeated ? this.fallProgress * 1.4 : this.swingAngle();
    this.drawBar(scale);
  }

  /** Leans back slowly, then strikes at the end of the interval. */
  private swingAngle(): number {
    const progress = this.swingTimer / config.boss.swingInterval;
    return progress < 0.75 ? 0.25 * (progress / 0.75) : 0.25 - 0.6 * ((progress - 0.75) / 0.25);
  }

  private drawBar(scale: number): void {
    this.bar.visible = this.z < 1400 && !this.defeated;
    if (!this.bar.visible) return;
    const { barWidth: width, health } = config.boss;
    const filled = (width - 8) * Math.max(0, this.health / health);
    this.bar
      .clear()
      .roundRect(-width / 2, 0, width, 32, 10)
      .fill(config.colors.healthBarBack)
      .roundRect(-width / 2 + 4, 4, filled, 24, 7)
      .fill(config.colors.healthBar);
    this.bar.position.set(screenX(0, this.z), screenY(this.z) - 330 * scale);
    this.bar.scale.set(scale);
  }
}
