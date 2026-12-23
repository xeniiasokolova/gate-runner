import { network } from '#network';
import { Container, Graphics, Rectangle, Sprite } from 'pixi.js';
import { settings } from '../settings';
import { createLabel } from '../ui/label';
import { sound } from '../core/sound';

const FADE_TIME = 0.35;
const LOGO_WIDTH = 500;
const BUTTON = { width: 440, height: 130 };

/** Final screen with the call to action, shown over the stopped game. */
export class Packshot {
  view = new Container({ alpha: 0 });
  button = new Container();
  time = 0;

  constructor(result, logoTexture, onReplay) {
    const { colors, design, texts } = settings;
    const centerX = design.width / 2;

    // Much larger than the game area, so it covers the screen in any orientation.
    const shade = new Graphics()
      .rect(-6000, -6000, 12000 + design.width, 12000 + design.height)
      .fill({ color: colors.overlay, alpha: 0.72 });

    const logo = new Sprite({ texture: logoTexture, anchor: 0.5 });
    logo.scale.set(LOGO_WIDTH / logoTexture.width);
    logo.position.set(centerX, 310);
    const message = createLabel(texts[result], 60);
    message.position.set(centerX, 570);

    const { width, height } = BUTTON;
    const shape = new Graphics()
      .roundRect(-width / 2, -height / 2 + 10, width, height, 36)
      .fill(colors.ctaButtonEdge)
      .roundRect(-width / 2, -height / 2, width, height, 36)
      .fill(colors.ctaButton);
    this.button.addChild(shape, createLabel(texts.cta, 64));
    this.button.position.set(centerX, 900);
    this.makeTappable(this.button, () => network.openStore());

    const replay = createLabel(texts.replay, 46);
    replay.position.set(centerX, 1070);
    // A larger touch area than the text itself.
    replay.hitArea = new Rectangle(-160, -55, 320, 110);
    this.makeTappable(replay, onReplay);

    this.view.addChild(shade, logo, message, this.button, replay);
    // Protects the buttons from a tap that was meant for the game.
    this.view.interactiveChildren = false;
  }

  update(dt) {
    this.time += dt;
    this.view.alpha = Math.min(1, this.time / FADE_TIME);
    this.view.interactiveChildren = this.time > FADE_TIME;
    this.button.scale.set(1 + Math.sin(this.time * 5) * 0.04);
  }

  makeTappable(target, onTap) {
    target.eventMode = 'static';
    target.cursor = 'pointer';
    target.on('pointertap', () => {
      sound.play('click');
      onTap();
    });
  }
}
