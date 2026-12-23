import { Container, FillGradient, Graphics } from 'pixi.js';
import { settings } from '../settings';
import { createLabel } from '../ui/label';
import { scaleAt, screenX, screenY } from '../utils/perspective';

const POST_WIDTH = 26;

export function applyEffect(count, { op, value }) {
  return Math.max(0, op === 'add' ? count + value : count * value);
}

export function effectText({ op, value }) {
  if (op === 'multiply') return `×${value}`;
  return value < 0 ? `−${-value}` : `+${value}`;
}

export function isBad({ op, value }) {
  return op === 'add' && value < 0;
}

export class GatePair {
  view = new Container();
  passed = false;
  chosen = null;

  constructor(data) {
    this.data = data;
    this.left = this.createPanel(data.left, -1);
    this.right = this.createPanel(data.right, 1);
    this.view.addChild(this.left, this.right, this.createPosts());
  }

  /** Marks the pair as used and returns the effect on the chosen side. */
  pass(crowdX) {
    this.passed = true;
    this.chosen = crowdX < 0 ? this.left : this.right;
    return crowdX < 0 ? this.data.left : this.data.right;
  }

  update(travelled, dt) {
    const z = this.data.z - travelled;
    this.view.visible = z < settings.camera.drawDistance && this.view.alpha > 0;
    if (!this.view.visible) return;
    if (this.passed) this.view.alpha = Math.max(0, this.view.alpha - dt * 5);
    // The chosen panel swells up while it fades out.
    if (this.chosen) this.chosen.scale.set(this.chosen.scale.x + dt * 2);
    this.view.position.set(screenX(0, z), screenY(z));
    this.view.scale.set(scaleAt(z));
    this.view.zIndex = -z;
  }

  isReached(travelled) {
    return !this.passed && travelled >= this.data.z;
  }

  createPanel(effect, side) {
    const { colors, gateHeight: height, road } = settings;
    const color = isBad(effect) ? colors.gateBad : colors.gateGood;
    const width = road.halfWidth - POST_WIDTH;

    const glow = new FillGradient({
      type: 'linear',
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
      textureSpace: 'local',
      colorStops: [
        { offset: 0, color: `${color}e6` },
        { offset: 1, color: `${color}59` },
      ],
    });
    const panel = new Container({ x: (side * road.halfWidth) / 2 });
    const frame = new Graphics()
      .rect(-width / 2, -height, width, height)
      .fill(glow)
      .rect(-width / 2 + 7, -height + 7, width - 14, height - 14)
      .stroke({ color: '#ffffff', width: 5, alpha: 0.65 })
      // The banner on top makes the color readable from afar.
      .roundRect(-width / 2 - 4, -height - 26, width + 8, 34, 8)
      .fill(color);
    const label = createLabel(effectText(effect), 108);
    label.y = -height / 2;
    panel.addChild(frame, label);
    return panel;
  }

  createPosts() {
    const { colors, gateHeight: height, road } = settings;
    const posts = new Graphics();
    for (const x of [-road.halfWidth, 0, road.halfWidth]) {
      posts
        .roundRect(x - POST_WIDTH / 2, -height - 30, POST_WIDTH, height + 34, 6)
        .fill(colors.gatePost)
        .rect(x + 3, -height - 24, POST_WIDTH / 2 - 5, height + 22)
        .fill(colors.gatePostShade)
        .circle(x, -height - 42, 20)
        .fill(colors.gold);
    }
    return posts;
  }
}
