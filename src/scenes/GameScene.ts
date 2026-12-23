import { Container } from 'pixi.js';
import { config } from '../config';
import type { Layers } from '../entities/Actor';
import { Boss } from '../entities/Boss';
import { Castle } from '../entities/Castle';
import { Crowd } from '../entities/Crowd';
import { Effects } from '../entities/Effects';
import { applyEffect, effectText, GatePair, isBad } from '../entities/GatePair';
import { Obstacle } from '../entities/Obstacle';
import { Road, Trees } from '../entities/Road';
import { Squad } from '../entities/Squad';
import type { UnitAction } from '../entities/Unit';
import { createLabel } from '../utils/label';
import { sound } from '../utils/sound';
import type { GameSprites } from '../utils/sprites';

export type GameResult = 'win' | 'lose';
type State = 'ready' | 'running' | 'squadFight' | 'bossFight' | GameResult;

const CROWD_ACTIONS: Record<State, UnitAction> = {
  ready: 'idle',
  running: 'run',
  squadFight: 'attack',
  bossFight: 'attack',
  win: 'cheer',
  lose: 'idle',
};

export class GameScene {
  readonly view = new Container();
  readonly crowd: Crowd;
  state: State = 'ready';
  travelled = 0;

  private readonly effects: Effects;
  private readonly road = new Road();
  private readonly trees: Trees;
  private readonly castle: Castle;
  private readonly squads: Squad[];
  private readonly boss: Boss;
  private readonly gates = config.gates.map((data) => new GatePair(data));
  private readonly obstacles: Obstacle[];
  private readonly hint = createLabel(config.texts.hint, 64);
  private time = 0;
  private endTimer = 0;

  /** onEnd is called once, after the final animation. */
  constructor(
    sprites: GameSprites,
    private readonly onEnd: (result: GameResult) => void,
  ) {
    this.effects = new Effects(sprites.effects);
    const layers: Layers = {
      shadows: new Container(),
      // Objects on the road, drawn from far to near.
      world: new Container({ sortableChildren: true }),
      overlay: new Container(),
      effects: this.effects,
    };
    this.view.addChild(
      this.road.view,
      layers.shadows,
      layers.world,
      this.effects.view,
      layers.overlay,
    );

    this.trees = new Trees(sprites, layers);
    this.castle = new Castle(sprites, layers);
    layers.world.addChild(...this.gates.map((gate) => gate.view));
    this.obstacles = config.obstacles.map(
      (data) => new Obstacle(data, sprites.obstacle, layers.world),
    );
    this.squads = config.squads.map((data) => new Squad(data, sprites, layers));
    this.boss = new Boss(sprites, layers);
    this.crowd = new Crowd(sprites, layers);

    this.hint.position.set(config.design.width / 2, config.camera.crowdY + 130);
    layers.overlay.addChild(this.hint);
    this.update(0);
  }

  start(): void {
    if (this.state !== 'ready') return;
    this.state = 'running';
    this.hint.visible = false;
    sound.startMusic();
  }

  drag(deltaX: number): void {
    if (this.state === 'running') this.crowd.move(deltaX * config.input.sensitivity);
  }

  update(dt: number): void {
    this.time += dt;
    const distance = this.state === 'running' ? config.run.speed * dt : 0;
    this.travelled += distance;

    this.road.update(this.travelled);
    this.trees.update(distance);
    this.castle.update(dt, distance);
    for (const obstacle of this.obstacles) obstacle.update(this.travelled);
    for (const squad of this.squads) squad.update(dt, distance);
    this.boss.update(dt, distance);
    this.crowd.update(dt, CROWD_ACTIONS[this.state], distance);

    this.updateState(dt);
    for (const gate of this.gates) gate.update(this.travelled, dt);

    this.effects.update(dt);
    const { x, y } = this.effects.shakeOffset;
    this.view.position.set(x, y);

    this.hint.x = config.design.width / 2 + Math.sin(this.time * 4) * 40;
  }

  private updateState(dt: number): void {
    switch (this.state) {
      case 'running':
        this.checkRoad();
        break;
      case 'squadFight':
        this.fightSquad(dt);
        break;
      case 'bossFight':
        this.boss.fight(dt, this.crowd);
        if (this.boss.defeated) {
          this.castle.releasePrincess();
          this.finish('win');
        }
        break;
      case 'win':
      case 'lose':
        this.waitForEnd(dt, this.state);
        return;
    }
    if (this.crowd.count === 0) this.finish('lose');
  }

  private fightSquad(dt: number): void {
    // Defeated squads are skipped, so the first one left is the one we met.
    const squad = this.squads.find((item) => !item.defeated);
    squad?.fight(dt, this.crowd);
    if (!squad || squad.defeated) this.state = 'running';
  }

  private checkRoad(): void {
    for (const gate of this.gates) {
      if (!gate.isReached(this.travelled)) continue;
      this.passGate(gate);
    }
    for (const obstacle of this.obstacles) this.crowd.collide(obstacle);

    if (this.squads.some((squad) => squad.meets(this.crowd))) this.state = 'squadFight';
    else if (this.boss.meets(this.crowd)) this.state = 'bossFight';
  }

  private passGate(gate: GatePair): void {
    const effect = gate.pass(this.crowd.x);
    this.crowd.applyGate(applyEffect(this.crowd.count, effect));

    const bad = isBad(effect);
    const { gateBad, gateGood, text } = config.colors;
    const color = bad ? gateBad : gateGood;
    this.effects.popup(effectText(effect), this.crowd.x, 0, 330, color, 120);
    this.effects.burst(this.crowd.x, 0, 90, {
      count: 24,
      colors: [color, text],
      speed: 620,
      size: 1.2,
      life: 0.5,
    });
    if (bad) this.effects.shake(config.shake.badGate);
    sound.play(bad ? 'gateBad' : 'gateGood');
  }

  private finish(result: GameResult): void {
    this.state = result;
    sound.stopMusic();
    sound.play(result);
    if (result === 'win') this.effects.confetti(config.endCard.delayWin);
    this.endTimer = result === 'win' ? config.endCard.delayWin : config.endCard.delayLose;
  }

  private waitForEnd(dt: number, result: GameResult): void {
    if (this.endTimer <= 0) return;
    this.endTimer -= dt;
    if (this.endTimer <= 0) this.onEnd(result);
  }
}
