import type { Text } from 'pixi.js';
import { config } from '../config';
import { closeGaps, formationRadius, formationSlot } from '../utils/formation';
import { createLabel } from '../utils/label';
import { screenX, screenY } from '../utils/perspective';
import { sound } from '../utils/sound';
import type { GameSprites } from '../utils/sprites';
import type { Layers } from './Actor';
import type { Obstacle } from './Obstacle';
import { FallenUnits, Unit, type UnitAction } from './Unit';

// Seconds without new losses before the crowd closes the gaps.
const REFORM_DELAY = 0.3;

export class Crowd {
  count = 0;
  x = 0;
  /** Lets the crowd step forward while the road stands still. */
  forward = 0;
  /** Share of the crowd that is drawn, below 1 when the sprites are capped. */
  private visibleShare = 1;
  private targetX = 0;
  private time = 0;
  private reformTimer = 0;
  /** Grows from 0 to 1 in a fight, when the crowd presses against the enemy. */
  private pressure = 0;
  /** 0 keeps the count above the crowd, 1 moves it below. */
  private labelShift = 0;
  private knights: Unit[] = [];
  private readonly fallen = new FallenUnits();
  private readonly label: Text;

  constructor(
    private readonly sprites: GameSprites,
    private readonly layers: Layers,
  ) {
    this.label = createLabel('', 58);
    layers.overlay.addChild(this.label);
    this.applyGate(config.crowd.startCount);
  }

  get radius(): number {
    return formationRadius(this.knights.length, config.crowd.spacing);
  }

  move(deltaX: number): void {
    const limit = config.road.halfWidth - Math.max(40, this.radius * 0.6);
    this.targetX = Math.min(limit, Math.max(-limit, this.targetX + deltaX));
  }

  moveToCenter(): void {
    this.targetX = 0;
  }

  applyGate(newCount: number): void {
    if (newCount < this.count) {
      this.lose(this.count - newCount);
      return;
    }
    closeGaps(this.knights);
    this.count = newCount;
    const visible = Math.min(newCount, config.crowd.maxVisible);
    while (this.knights.length < visible) {
      const { knight: frames, shadow } = this.sprites;
      const knight = new Unit(frames, shadow, this.layers, this.x, this.forward);
      knight.slot = this.knights.length;
      this.knights.push(knight);
    }
    this.visibleShare = this.knights.length / newCount;
    this.showCount();
    // A large crowd has less room to the sides, so apply the new limit.
    this.move(0);
  }

  /** Losses only remove sprites, so a capped crowd never refills itself. */
  lose(amount: number): void {
    this.count = Math.max(0, this.count - amount);
    const visible = Math.ceil(this.count * this.visibleShare);
    while (this.knights.length > visible) this.drop(this.frontIndex());
    this.showCount();
  }

  collide(obstacle: Obstacle): void {
    let hits = 0;
    for (let i = this.knights.length - 1; i >= 0; i--) {
      if (!obstacle.touches(this.knights[i].x, this.knights[i].z)) continue;
      this.drop(i);
      hits++;
    }
    if (hits === 0) return;
    sound.play('spikes');
    this.layers.effects.shake(config.shake.spikes);
    // Closing the gaps right away would pull the survivors into the obstacle.
    this.reformTimer = REFORM_DELAY;
    const everyone = this.knights.length === 0;
    this.lose(everyone ? this.count : Math.round(hits / this.visibleShare));
  }

  update(dt: number, action: UnitAction, distance: number): void {
    const { followSpeed, formationSpeed, spacing } = config.crowd;
    this.time += dt;
    // Exponential smoothing gives the same motion at any frame rate.
    this.x += (this.targetX - this.x) * (1 - Math.exp(-followSpeed * dt));
    const t = 1 - Math.exp(-formationSpeed * dt);
    const edge = config.road.halfWidth - 20;

    this.reformTimer -= dt;
    if (this.reformTimer <= 0) closeGaps(this.knights);

    const { squeeze, squeezeSpeed, releaseSpeed } = config.fight;
    const fighting = action === 'attack';
    const pressureSpeed = fighting ? squeezeSpeed : releaseSpeed;
    this.pressure += ((fighting ? 1 : 0) - this.pressure) * (1 - Math.exp(-pressureSpeed * dt));
    const tightness = 1 - squeeze * this.pressure;
    // The front line holds its place while the back rows push up to it.
    const push = this.radius * squeeze * this.pressure;

    this.knights.forEach((knight) => {
      const slot = formationSlot(knight.slot, spacing);
      const slotX = Math.min(edge, Math.max(-edge, this.x + slot.x * tightness));
      knight.x += (slotX - knight.x) * t;
      knight.z += (this.forward + push + slot.z * tightness - knight.z) * t;
      knight.size = Math.min(1, knight.size + dt * 5);
      knight.animate(action, this.time);
    });
    this.fallen.update(dt, distance);
    if (action === 'run') this.layers.effects.dust(dt, this.x, this.radius);

    // The count no longer matters after the victory and would cover the princess.
    this.label.visible = this.count > 0 && action !== 'cheer';
    // In a fight the count goes below the crowd and does not cover the enemy.
    const shift = fighting ? 1 : 0;
    this.labelShift += (shift - this.labelShift) * (1 - Math.exp(-10 * dt));
    const above = screenY(this.forward + this.radius) - 120;
    const below = screenY(this.forward - this.radius) + 60;
    this.label.position.set(
      screenX(this.x, this.forward),
      above + (below - above) * this.labelShift,
    );
    this.label.scale.set(1 + (this.label.scale.x - 1) * Math.exp(-10 * dt));
  }

  private frontIndex(): number {
    let front = 0;
    this.knights.forEach((knight, i) => {
      if (knight.z > this.knights[front].z) front = i;
    });
    return front;
  }

  private drop(index: number): void {
    const [knight] = this.knights.splice(index, 1);
    this.fallen.add(knight);
    this.layers.effects.burst(knight.x, knight.z, 50, {
      count: 5,
      colors: [config.colors.spark, config.colors.text],
      speed: 320,
      size: 0.8,
      life: 0.3,
    });
  }

  private showCount(): void {
    const text = String(this.count);
    if (this.label.text === text) return;
    this.label.text = text;
    this.label.scale.set(1.5);
  }
}
