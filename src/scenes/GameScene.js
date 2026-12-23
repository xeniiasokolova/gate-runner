import { Container } from 'pixi.js';
import { settings } from '../settings';
import { Boss } from '../entities/Boss';
import { Castle } from '../entities/Castle';
import { Crowd } from '../entities/Crowd';
import { Effects } from '../entities/Effects';
import { applyEffect, effectText, GatePair, isBad } from '../entities/GatePair';
import { Obstacle } from '../entities/Obstacle';
import { Road } from '../entities/Road';
import { Trees } from '../entities/Trees';
import { Squad } from '../entities/Squad';
import { createLabel } from '../ui/label';
import { sound } from '../core/sound';
import { version } from '../core/version';

const CROWD_ACTIONS = {
  ready: 'idle',
  running: 'run',
  squadFight: 'attack',
  bossFight: 'attack',
  win: 'cheer',
  lose: 'idle',
};

export class GameScene {
  view = new Container();
  state = 'ready';
  travelled = 0;

  road = new Road();
  gates = settings.gates.map((data) => new GatePair(data));
  hint = createLabel(settings.texts.hint, 64);
  time = 0;
  endTimer = 0;

  /** onEnd is called once, after the final animation. */
  constructor(sprites, onEnd) {
    this.onEnd = onEnd;
    this.effects = new Effects(sprites.effects);
    const layers = {
      // Shadows lie on the ground, below everything in the world.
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
    this.obstacles = settings.obstacles.map(
      (data) => new Obstacle(data, sprites.obstacle, layers.world),
    );
    this.squads = settings.squads.map((data) => new Squad(data, sprites, layers));
    this.boss = new Boss(sprites, layers);
    this.crowd = new Crowd(sprites, layers);

    this.hint.position.set(settings.design.width / 2, settings.camera.crowdY + 130);
    layers.overlay.addChild(this.hint);
    this.update(0);
  }

  start() {
    if (this.state !== 'ready') return;
    this.state = 'running';
    this.hint.visible = false;
    sound.startMusic();
  }

  drag(deltaX) {
    if (this.state === 'running') this.crowd.move(deltaX * settings.input.sensitivity);
  }

  update(dt) {
    this.time += dt;
    const distance = this.state === 'running' ? settings.run.speed * dt : 0;
    this.travelled += distance;

    this.road.update(this.travelled);
    this.trees.update(distance);
    this.castle.update(dt, distance);
    for (const obstacle of this.obstacles) obstacle.update(this.travelled, dt);
    for (const squad of this.squads) squad.update(dt, distance);
    this.boss.update(dt, distance);
    this.crowd.update(dt, CROWD_ACTIONS[this.state], distance);

    this.updateState(dt);
    for (const gate of this.gates) gate.update(this.travelled, dt);

    this.effects.update(dt);
    const { x, y } = this.effects.shakeOffset;
    this.view.position.set(x, y);

    this.hint.x = settings.design.width / 2 + Math.sin(this.time * 4) * 40;
  }

  updateState(dt) {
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

  fightSquad(dt) {
    // Defeated squads are skipped, so the first one left is the one we met.
    const squad = this.squads.find((item) => !item.defeated);
    squad?.fight(dt, this.crowd);
    if (!squad || squad.defeated) this.state = 'running';
  }

  checkRoad() {
    for (const gate of this.gates) {
      if (!gate.isReached(this.travelled)) continue;
      this.passGate(gate);
    }
    for (const obstacle of this.obstacles) this.crowd.collide(obstacle);

    if (this.squads.some((squad) => squad.meets(this.crowd))) this.state = 'squadFight';
    else if (this.boss.meets(this.crowd)) this.state = 'bossFight';
  }

  passGate(gate) {
    const effect = gate.pass(this.crowd.x);
    this.crowd.applyGate(applyEffect(this.crowd.count, effect));

    const bad = isBad(effect);
    const { gateBad, gateGood, text } = settings.colors;
    const color = bad ? gateBad : gateGood;
    this.effects.popup(effectText(effect), this.crowd.x, 0, 330, color, 120);
    this.effects.burst(this.crowd.x, 0, 90, {
      count: 24,
      colors: [color, text],
      speed: 620,
      size: 1.2,
      life: 0.5,
    });
    if (bad) this.effects.shake(settings.shake.badGate);
    sound.play(bad ? 'gateBad' : 'gateGood');
  }

  finish(result) {
    this.state = result;
    sound.stopMusic();
    sound.play(result);
    if (result === 'win') this.effects.confetti(version.delayWin);
    this.endTimer = result === 'win' ? version.delayWin : version.delayLose;
  }

  waitForEnd(dt, result) {
    if (this.endTimer <= 0) return;
    this.endTimer -= dt;
    if (this.endTimer <= 0) this.onEnd(result);
  }
}
