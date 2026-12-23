import { Container } from 'pixi.js';
import { config } from '../config';
import { Crowd } from '../entities/Crowd';
import { applyEffect, GatePair } from '../entities/GatePair';
import { Obstacle } from '../entities/Obstacle';
import { Road, Trees } from '../entities/Road';
import { createLabel } from '../utils/label';
import type { GameTextures } from '../utils/textures';

type State = 'ready' | 'running' | 'win' | 'lose';

export class GameScene {
  readonly view = new Container();
  readonly crowd: Crowd;
  state: State = 'ready';
  travelled = 0;

  // Objects on the road, drawn from far to near.
  private readonly world = new Container({ sortableChildren: true });
  private readonly overlay = new Container();
  private readonly road = new Road();
  private readonly trees: Trees;
  private readonly gates = config.gates.map((data) => new GatePair(data));
  private readonly obstacles = config.obstacles.map((data) => new Obstacle(data));
  private readonly hint = createLabel(config.texts.hint, 64);
  private time = 0;
  private endedAt = 0;

  constructor(textures: GameTextures) {
    this.view.addChild(this.road.view, this.world, this.overlay);
    this.trees = new Trees(textures.tree, this.world);
    this.world.addChild(...this.gates.map((g) => g.view), ...this.obstacles.map((o) => o.view));
    this.crowd = new Crowd(textures.knight, this.world, this.overlay);

    this.hint.position.set(config.design.width / 2, config.camera.crowdY + 130);
    this.overlay.addChild(this.hint);
    this.update(0);
  }

  /** A short delay protects the result screen from an accidental tap. */
  get canRestart(): boolean {
    return (this.state === 'win' || this.state === 'lose') && this.time - this.endedAt > 0.6;
  }

  start(): void {
    if (this.state !== 'ready') return;
    this.state = 'running';
    this.hint.visible = false;
  }

  drag(deltaX: number): void {
    if (this.state === 'running') this.crowd.move(deltaX * config.input.sensitivity);
  }

  update(dt: number): void {
    this.time += dt;
    const running = this.state === 'running';
    const distance = running ? config.run.speed * dt : 0;
    this.travelled += distance;

    this.road.update(this.travelled);
    this.trees.update(distance);
    for (const obstacle of this.obstacles) obstacle.update(this.travelled);
    this.crowd.update(dt, running, distance);

    if (running) this.checkContacts();
    for (const gate of this.gates) gate.update(this.travelled, dt);

    this.hint.x = config.design.width / 2 + Math.sin(this.time * 4) * 40;
  }

  private checkContacts(): void {
    for (const gate of this.gates) {
      if (!gate.isReached(this.travelled)) continue;
      this.crowd.setCount(applyEffect(this.crowd.count, gate.pass(this.crowd.x)));
    }
    for (const obstacle of this.obstacles) this.crowd.collide(obstacle);

    if (this.crowd.count === 0) this.finish('lose');
    else if (this.travelled >= config.run.length) this.finish('win');
  }

  // Temporary ending until the final battle is added.
  private finish(state: 'win' | 'lose'): void {
    this.state = state;
    this.endedAt = this.time;
    const title = createLabel(config.texts[state], 100);
    title.position.set(config.design.width / 2, 430);
    const restart = createLabel(config.texts.restart, 48);
    restart.position.set(config.design.width / 2, 540);
    this.overlay.addChild(title, restart);
  }
}
