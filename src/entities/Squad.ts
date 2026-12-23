import type { Text } from 'pixi.js';
import { config, type SquadConfig } from '../config';
import { closeGaps, formationRadius, formationSlot } from '../utils/formation';
import { createLabel } from '../utils/label';
import { screenX, screenY } from '../utils/perspective';
import { sound } from '../utils/sound';
import type { GameSprites } from '../utils/sprites';
import type { Layers } from './Actor';
import type { Crowd } from './Crowd';
import { FallenUnits, Unit } from './Unit';

/** Skeletons that block the road and trade one for one with the knights. */
export class Squad {
  private z: number;
  private x = 0;
  private time = 0;
  private killTimer = 0;
  private fighting = false;
  private readonly units: Unit[] = [];
  private readonly fallen = new FallenUnits();
  private readonly label: Text;

  constructor(data: SquadConfig, sprites: GameSprites, private readonly layers: Layers) {
    this.z = data.z;
    for (let i = 0; i < data.count; i++) {
      const slot = formationSlot(i, config.squadSpacing);
      const unit = new Unit(sprites.skeleton, sprites.shadow, layers, slot.x, this.z + slot.z);
      unit.size = 1;
      unit.slot = i;
      unit.facing = -1;
      this.units.push(unit);
    }
    this.label = createLabel(String(this.units.length), 58);
    this.label.style.fill = config.colors.gateBad;
    this.label.style.stroke = { color: config.colors.text, width: 8, join: 'round' };
    layers.overlay.addChild(this.label);
  }

  get defeated(): boolean {
    return this.units.length === 0;
  }

  meets(crowd: Crowd): boolean {
    return !this.defeated && this.z < crowd.radius + this.radius + 60;
  }

  /** One fight step. The skeletons run into the crowd wherever it stands. */
  fight(dt: number, crowd: Crowd): void {
    this.fighting = true;
    const t = 1 - Math.exp(-5 * dt);
    this.x += (crowd.x - this.x) * t;
    this.z += (crowd.radius * 0.7 + this.radius * 0.5 - this.z) * t;

    this.killTimer += dt * config.squadKillsPerSecond;
    while (this.killTimer >= 1 && !this.defeated && crowd.count > 0) {
      this.killTimer -= 1;
      crowd.lose(1);
      this.dropFront();
    }
  }

  update(dt: number, distance: number): void {
    this.time += dt;
    this.z -= distance;
    const visible = this.z < config.camera.drawDistance;
    const t = 1 - Math.exp(-9 * dt);
    const tightness = this.fighting ? 1 - config.fight.squeeze : 1;
    closeGaps(this.units);

    this.units.forEach((unit) => {
      const slot = formationSlot(unit.slot, config.squadSpacing);
      unit.z -= distance;
      unit.x += (this.x + slot.x * tightness - unit.x) * t;
      unit.z += (this.z + slot.z * tightness - unit.z) * t;
      unit.actor.visible = visible;
      if (visible) unit.animate(this.fighting ? 'attack' : 'idle', this.time);
    });
    this.fallen.update(dt, distance);

    // Far away the number would only be noise.
    this.label.visible = this.z < 2000 && !this.defeated;
    const top = this.z + this.radius;
    this.label.position.set(screenX(this.x, top), screenY(top) - 100);
  }

  private get radius(): number {
    return formationRadius(this.units.length, config.squadSpacing);
  }

  private dropFront(): void {
    let front = 0;
    this.units.forEach((unit, i) => {
      if (unit.z < this.units[front].z) front = i;
    });
    const [unit] = this.units.splice(front, 1);
    this.fallen.add(unit);
    this.layers.effects.burst(unit.x, unit.z, 45, {
      count: 6,
      colors: [config.colors.bone],
      speed: 380,
      size: 0.7,
      gravity: 900,
      lift: -160,
    });
    sound.play('clash');
    this.label.text = String(this.units.length);
  }
}
