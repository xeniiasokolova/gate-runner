import { Sprite } from 'pixi.js';
import { scaleAt, screenX, screenY } from '../utils/perspective';

/** A picture standing on the road with a shadow under it. */
export class Actor {
  /** The anchor of the texture comes from the atlas and marks the ground point. */
  constructor(texture, shadow, layers, shadowScale) {
    this.shadowScale = shadowScale;
    this.sprite = new Sprite(texture);
    this.shadow = new Sprite({ texture: shadow, anchor: 0.5 });
    layers.world.addChild(this.sprite);
    layers.shadows.addChild(this.shadow);
  }

  set visible(value) {
    this.sprite.visible = value;
    this.shadow.visible = value;
  }

  set alpha(value) {
    this.sprite.alpha = value;
    this.shadow.alpha = value;
  }

  place(x, z, { jump = 0, rotation = 0, scale = 1 } = {}) {
    const size = scaleAt(z) * scale;
    const groundX = screenX(x, z);
    const groundY = screenY(z);
    this.sprite.position.set(groundX, groundY - jump * size);
    this.sprite.scale.set(size);
    this.sprite.rotation = rotation;
    this.sprite.zIndex = -z;
    this.shadow.position.set(groundX, groundY);
    this.shadow.scale.set(size * this.shadowScale);
  }

  destroy() {
    this.sprite.destroy();
    this.shadow.destroy();
  }
}
