import { type Container, Sprite, type Texture } from 'pixi.js';
import type { Effects } from './Effects';
import { scaleAt, screenX, screenY } from '../utils/perspective';

/** Shadows lie on the ground, so they are drawn below everything in the world. */
export type Layers = {
  world: Container;
  shadows: Container;
  overlay: Container;
  effects: Effects;
};

type Pose = { jump?: number; rotation?: number; scale?: number };

/** A picture standing on the road with a shadow under it. */
export class Actor {
  readonly sprite: Sprite;
  private readonly shadow: Sprite;

  /** The anchor of the texture comes from the atlas and marks the ground point. */
  constructor(
    texture: Texture,
    shadow: Texture,
    layers: Layers,
    private readonly shadowScale: number,
  ) {
    this.sprite = new Sprite(texture);
    this.shadow = new Sprite({ texture: shadow, anchor: 0.5 });
    layers.world.addChild(this.sprite);
    layers.shadows.addChild(this.shadow);
  }

  set visible(value: boolean) {
    this.sprite.visible = value;
    this.shadow.visible = value;
  }

  set alpha(value: number) {
    this.sprite.alpha = value;
    this.shadow.alpha = value;
  }

  place(x: number, z: number, { jump = 0, rotation = 0, scale = 1 }: Pose = {}): void {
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

  destroy(): void {
    this.sprite.destroy();
    this.shadow.destroy();
  }
}
