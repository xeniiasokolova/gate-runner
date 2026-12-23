import { Container, Graphics } from 'pixi.js';
import { config, type GateEffect, type GatePairConfig } from '../config';
import { createLabel } from '../utils/label';
import { scaleAt, screenX, screenY } from '../utils/perspective';

export function applyEffect(count: number, { op, value }: GateEffect): number {
  return Math.max(0, op === 'add' ? count + value : count * value);
}

function effectText({ op, value }: GateEffect): string {
  if (op === 'multiply') return `×${value}`;
  return value < 0 ? `−${-value}` : `+${value}`;
}

export class GatePair {
  readonly view = new Container();
  passed = false;
  private readonly left: Container;
  private readonly right: Container;

  constructor(private readonly data: GatePairConfig) {
    this.left = this.createPanel(data.left, -1);
    this.right = this.createPanel(data.right, 1);
    this.view.addChild(this.left, this.right);
  }

  /** Marks the pair as used and returns the effect on the chosen side. */
  pass(crowdX: number): GateEffect {
    this.passed = true;
    const isLeft = crowdX < 0;
    (isLeft ? this.left : this.right).visible = false;
    return isLeft ? this.data.left : this.data.right;
  }

  update(travelled: number, dt: number): void {
    const z = this.data.z - travelled;
    this.view.visible = z < config.camera.drawDistance && this.view.alpha > 0;
    if (!this.view.visible) return;
    if (this.passed) this.view.alpha = Math.max(0, this.view.alpha - dt * 5);
    this.view.position.set(screenX(0, z), screenY(z));
    this.view.scale.set(scaleAt(z));
    this.view.zIndex = -z;
  }

  isReached(travelled: number): boolean {
    return !this.passed && travelled >= this.data.z;
  }

  private createPanel(effect: GateEffect, side: -1 | 1): Container {
    const { colors, gateHeight: height, road } = config;
    const color = effect.op === 'add' && effect.value < 0 ? colors.gateBad : colors.gateGood;
    const width = road.halfWidth - 6;

    const panel = new Container({ x: (side * road.halfWidth) / 2 });
    const frame = new Graphics()
      .rect(-width / 2, -height, width, height)
      .fill({ color, alpha: 0.55 })
      .rect(-width / 2, -height - 14, width, 14)
      .rect(-width / 2, -height, 12, height)
      .rect(width / 2 - 12, -height, 12, height)
      .fill(color);
    const label = createLabel(effectText(effect), 96);
    label.y = -height / 2;
    panel.addChild(frame, label);
    return panel;
  }
}
