import type { Container, Text, Texture } from 'pixi.js';
import { config } from '../config';
import { formationRadius, formationSlot } from '../utils/formation';
import { createLabel } from '../utils/label';
import { screenX, screenY } from '../utils/perspective';
import type { Obstacle } from './Obstacle';
import { FallenUnits, Unit } from './Unit';

// Seconds without new losses before the crowd closes the gaps.
const REFORM_DELAY = 0.3;

export type CrowdAction = 'idle' | 'run' | 'fight' | 'cheer';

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
  private knights: Unit[] = [];
  private readonly fallen = new FallenUnits();
  private readonly label: Text;

  constructor(
    private readonly texture: Texture,
    private readonly layer: Container,
    overlay: Container,
  ) {
    this.label = createLabel('', 58);
    overlay.addChild(this.label);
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
    this.count = newCount;
    const visible = Math.min(newCount, config.crowd.maxVisible);
    while (this.knights.length < visible) {
      const knight = new Unit(this.texture, this.layer, this.x, this.forward);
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
    // Closing the gaps right away would pull the survivors into the obstacle.
    this.reformTimer = REFORM_DELAY;
    const everyone = this.knights.length === 0;
    this.lose(everyone ? this.count : Math.round(hits / this.visibleShare));
  }

  update(dt: number, action: CrowdAction, distance: number): void {
    const { followSpeed, formationSpeed, spacing } = config.crowd;
    this.time += dt;
    // Exponential smoothing gives the same motion at any frame rate.
    this.x += (this.targetX - this.x) * (1 - Math.exp(-followSpeed * dt));
    const t = 1 - Math.exp(-formationSpeed * dt);
    const edge = config.road.halfWidth - 20;

    this.reformTimer -= dt;

    this.knights.forEach((knight, i) => {
      if (this.reformTimer <= 0) knight.slot = i;
      const slot = formationSlot(knight.slot, spacing);
      const slotX = Math.min(edge, Math.max(-edge, this.x + slot.x));
      knight.x += (slotX - knight.x) * t;
      knight.z += (this.forward + slot.z - knight.z) * t;
      knight.size = Math.min(1, knight.size + dt * 5);
      this.animate(knight, action);
    });
    this.fallen.update(dt, distance);

    // The count no longer matters after the victory and would cover the princess.
    this.label.visible = this.count > 0 && action !== 'cheer';
    const top = this.forward + this.radius;
    this.label.position.set(screenX(this.x, top), screenY(top) - 120);
    this.label.scale.set(1 + (this.label.scale.x - 1) * Math.exp(-10 * dt));
  }

  private animate(knight: Unit, action: CrowdAction): void {
    const step = Math.sin(this.time * 13 + knight.phase);
    if (action === 'run') knight.place(Math.abs(step) * 9, step * 0.07);
    else if (action === 'fight') knight.place(Math.abs(step) * 12, step * 0.3);
    else if (action === 'cheer') knight.place(Math.abs(step) * 34, 0);
    else knight.place(0, 0);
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
  }

  private showCount(): void {
    const text = String(this.count);
    if (this.label.text === text) return;
    this.label.text = text;
    this.label.scale.set(1.5);
  }
}
