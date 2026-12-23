import { Graphics, type Texture } from 'pixi.js';
import { config } from '../config';
import { scaleAt, screenX, screenY } from '../utils/perspective';
import { sound } from '../utils/sound';
import { type GameSprites, loopFrame } from '../utils/sprites';
import { Actor, type Layers } from './Actor';
import type { Crowd } from './Crowd';

const REACH = 90;
const DEATH_TIME = 0.6;
const FADE_START = 0.6;
const FADE_TIME = 0.3;
// The frame where the axe reaches the ground.
const HIT_FRAME = 5;

export class Boss {
  health = config.boss.health;
  private z = config.boss.z;
  private time = 0;
  private swingTimer = 0;
  private deathTime = 0;
  private fighting = false;
  private readonly actor: Actor;
  private readonly frames: GameSprites['boss'];
  private readonly bar = new Graphics();

  constructor(sprites: GameSprites, private readonly layers: Layers) {
    this.frames = sprites.boss;
    this.actor = new Actor(this.frames.idle[0], sprites.shadow, layers, 2);
    layers.overlay.addChild(this.bar);
  }

  get defeated(): boolean {
    return this.health <= 0;
  }

  meets(crowd: Crowd): boolean {
    return this.z < crowd.radius + REACH;
  }

  fight(dt: number, crowd: Crowd): void {
    const { knightDamage, maxAttackers, swingInterval, swingKills } = config.boss;
    if (!this.fighting) sound.play('roar');
    this.fighting = true;
    crowd.moveToCenter();
    // As the front line thins out, the others step up to the boss.
    crowd.forward += (this.z - REACH - crowd.radius - crowd.forward) * (1 - Math.exp(-6 * dt));

    this.health -= Math.min(crowd.count, maxAttackers) * knightDamage * dt;
    this.swingTimer += dt;
    if (this.swingTimer >= swingInterval && !this.defeated) {
      this.swingTimer -= swingInterval;
      crowd.lose(swingKills);
      this.showSlam(swingKills);
    }
    // Every hit of the crowd is marked with a short red flash.
    this.actor.sprite.tint = Math.sin(this.time * 26) > 0.5 ? '#ffb3a6' : '#ffffff';
    if (this.defeated) this.die();
  }

  update(dt: number, distance: number): void {
    this.time += dt;
    this.z -= distance;
    if (this.defeated) this.deathTime += dt;

    const alpha = 1 - Math.max(0, this.deathTime - FADE_START) / FADE_TIME;
    this.actor.visible = this.z < config.camera.drawDistance && alpha > 0;
    this.actor.alpha = Math.max(0, alpha);
    this.actor.sprite.texture = this.currentFrame();
    this.actor.place(0, this.z);
    this.drawBar(scaleAt(this.z));
  }

  private showSlam(kills: number): void {
    const { effects } = this.layers;
    const z = this.z - REACH;
    effects.shake(config.shake.slam);
    effects.burst(0, z, 10, {
      count: 14,
      colors: [config.colors.dust],
      speed: 420,
      size: 2.2,
      life: 0.4,
    });
    effects.popup(`−${kills}`, 150, z, 130, config.colors.gateBad, 70);
    sound.play('slam');
  }

  private die(): void {
    const { effects } = this.layers;
    this.actor.sprite.tint = '#ffffff';
    effects.shake(config.shake.bossDeath);
    effects.burst(0, this.z, 170, {
      count: 40,
      colors: [config.colors.spark, config.colors.bone, config.colors.gateBad],
      speed: 760,
      size: 1.6,
      life: 0.7,
      gravity: 700,
    });
    sound.play('bossDie');
  }

  private currentFrame(): Texture {
    const { idle, attack, death } = this.frames;
    if (this.defeated) {
      const index = Math.floor((this.deathTime / DEATH_TIME) * death.length);
      return death[Math.min(index, death.length - 1)];
    }
    if (!this.fighting) return loopFrame(idle, this.time, 7);
    // The interval ends exactly when the axe lands.
    const progress = this.swingTimer / config.boss.swingInterval;
    return attack[(Math.floor(progress * attack.length) + HIT_FRAME) % attack.length];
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
    this.bar.position.set(screenX(0, this.z), screenY(this.z) - 440 * scale);
    this.bar.scale.set(scale);
  }
}
