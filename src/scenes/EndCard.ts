import { Container, Graphics, Rectangle } from 'pixi.js';
import { config } from '../config';
import { createLabel } from '../utils/label';
import { sound } from '../utils/sound';
import { openStore } from '../utils/store';
import type { GameResult } from './GameScene';

const FADE_TIME = 0.35;
const BUTTON = { width: 440, height: 130 };

/** Final screen with the call to action, shown over the stopped game. */
export class EndCard {
  readonly view = new Container({ alpha: 0 });
  private readonly button = new Container();
  private time = 0;

  constructor(result: GameResult, onReplay: () => void) {
    const { colors, design, texts } = config;
    const centerX = design.width / 2;

    // Much larger than the game area, so it covers the screen in any orientation.
    const shade = new Graphics()
      .rect(-6000, -6000, 12000 + design.width, 12000 + design.height)
      .fill({ color: colors.overlay, alpha: 0.72 });

    const title = createLabel(texts.title, 76);
    title.position.set(centerX, 380);
    const message = createLabel(texts[result], 60);
    message.position.set(centerX, 520);

    const { width, height } = BUTTON;
    const shape = new Graphics()
      .roundRect(-width / 2, -height / 2 + 10, width, height, 36)
      .fill(colors.ctaButtonEdge)
      .roundRect(-width / 2, -height / 2, width, height, 36)
      .fill(colors.ctaButton);
    this.button.addChild(shape, createLabel(texts.cta, 64));
    this.button.position.set(centerX, 740);
    this.makeTappable(this.button, openStore);

    const replay = createLabel(texts.replay, 46);
    replay.position.set(centerX, 920);
    // A larger touch area than the text itself.
    replay.hitArea = new Rectangle(-160, -55, 320, 110);
    this.makeTappable(replay, onReplay);

    this.view.addChild(shade, title, message, this.button, replay);
    // Protects the buttons from a tap that was meant for the game.
    this.view.interactiveChildren = false;
  }

  update(dt: number): void {
    this.time += dt;
    this.view.alpha = Math.min(1, this.time / FADE_TIME);
    this.view.interactiveChildren = this.time > FADE_TIME;
    this.button.scale.set(1 + Math.sin(this.time * 5) * 0.04);
  }

  private makeTappable(target: Container, onTap: () => void): void {
    target.eventMode = 'static';
    target.cursor = 'pointer';
    target.on('pointertap', () => {
      sound.play('click');
      onTap();
    });
  }
}
