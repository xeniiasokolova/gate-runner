import { Graphics } from 'pixi.js';
import { settings } from '../settings';
import { scaleAt, screenX, screenY } from '../utils/perspective';
import { sound } from '../core/sound';
import { loopFrame } from '../core/sprites';
import { Actor } from './Actor';

const REACH = 90;
const DEATH_TIME = 0.6;
const FADE_START = 0.6;
const FADE_TIME = 0.3;
// The frame where the axe reaches the ground.
const HIT_FRAME = 5;

export class Boss {
  health = settings.boss.health;
  z = settings.boss.z;
  time = 0;
  swingTimer = 0;
  deathTime = 0;
  fighting = false;
  bar = new Graphics();

  constructor(sprites, layers) {
    this.layers = layers;
    this.frames = sprites.boss;
    this.actor = new Actor(this.frames.idle[0], sprites.shadow, layers, 2);
    layers.overlay.addChild(this.bar);
  }

  get defeated() {
    return this.health <= 0;
  }

  meets(crowd) {
    return this.z < crowd.radius + REACH;
  }

  fight(dt, crowd) {
    const { knightDamage, maxAttackers, swingInterval, swingKills } = settings.boss;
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

  update(dt, distance) {
    this.time += dt;
    this.z -= distance;
    if (this.defeated) this.deathTime += dt;

    const alpha = 1 - Math.max(0, this.deathTime - FADE_START) / FADE_TIME;
    this.actor.visible = this.z < settings.camera.drawDistance && alpha > 0;
    this.actor.alpha = Math.max(0, alpha);
    this.actor.sprite.texture = this.currentFrame();
    this.actor.place(0, this.z);
    this.drawBar(scaleAt(this.z));
  }

  showSlam(kills) {
    const { effects } = this.layers;
    const z = this.z - REACH;
    effects.shake(settings.shake.slam);
    effects.burst(0, z, 10, {
      count: 14,
      colors: [settings.colors.dust],
      speed: 420,
      size: 3,
      life: 0.4,
      shape: 'puff',
    });
    effects.popup(`−${kills}`, 150, z, 130, settings.colors.gateBad, 70);
    sound.play('slam');
  }

  die() {
    const { effects } = this.layers;
    this.actor.sprite.tint = '#ffffff';
    effects.shake(settings.shake.bossDeath);
    effects.burst(0, this.z, 170, {
      count: 40,
      colors: [settings.colors.spark, settings.colors.bone, settings.colors.gateBad],
      speed: 760,
      size: 1.6,
      life: 0.7,
      gravity: 700,
    });
    sound.play('bossDie');
  }

  currentFrame() {
    const { idle, attack, death } = this.frames;
    if (this.defeated) {
      const index = Math.floor((this.deathTime / DEATH_TIME) * death.length);
      return death[Math.min(index, death.length - 1)];
    }
    if (!this.fighting) return loopFrame(idle, this.time, 7);
    // The interval ends exactly when the axe lands.
    const progress = this.swingTimer / settings.boss.swingInterval;
    return attack[(Math.floor(progress * attack.length) + HIT_FRAME) % attack.length];
  }

  drawBar(scale) {
    this.bar.visible = this.z < 1400 && !this.defeated;
    if (!this.bar.visible) return;
    const { barWidth: width, health } = settings.boss;
    const filled = (width - 8) * Math.max(0, this.health / health);
    this.bar
      .clear()
      .roundRect(-width / 2, 0, width, 32, 10)
      .fill(settings.colors.healthBarBack)
      .roundRect(-width / 2 + 4, 4, filled, 24, 7)
      .fill(settings.colors.healthBar);
    this.bar.position.set(screenX(0, this.z), screenY(this.z) - 440 * scale);
    this.bar.scale.set(scale);
  }
}
