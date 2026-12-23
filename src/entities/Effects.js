import { Container, Graphics, Sprite } from 'pixi.js';
import { config } from '../config';
import { createLabel } from '../utils/label';
import { scaleAt, screenX, screenY } from '../utils/perspective';

const MAX_PARTICLES = 260;
const POPUP_TIME = 0.9;

export function createEffectTextures(renderer) {
  const render = (graphics) => {
    const texture = renderer.generateTexture({ target: graphics, resolution: 2, antialias: true });
    graphics.destroy();
    return texture;
  };
  // Several faint circles on top of each other give a soft edge.
  const puff = new Graphics();
  for (let radius = 10; radius >= 2; radius -= 1) {
    puff.ellipse(0, 0, radius, radius * 0.6).fill({ color: '#ffffff', alpha: 0.09 });
  }
  return {
    puff: render(puff),
    circle: render(new Graphics().circle(0, 0, 10).fill('#ffffff')),
    paper: render(new Graphics().rect(0, 0, 16, 10).fill('#ffffff')),
  };
}

/** Particles, flying numbers and the camera shake. */
export class Effects {
  view = new Container();
  particles = [];
  pool = [];
  popups = [];
  shakePower = 0;
  confettiTime = 0;
  dustTimer = 0;

  constructor(textures) {
    this.textures = textures;
  }

  shake(power) {
    this.shakePower = Math.max(this.shakePower, power);
  }

  /** Offset of the whole scene for the current frame. */
  get shakeOffset() {
    const random = () => (Math.random() * 2 - 1) * this.shakePower;
    return { x: random(), y: random() };
  }

  /**
   * A burst at a point on the road, height is measured above the ground.
   * lift is extra vertical speed, negative goes up.
   */
  burst(x, z, height, options) {
    const scale = scaleAt(z);
    const { count, colors, speed, size, lift = 0 } = options;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const power = speed * (0.35 + Math.random() * 0.65) * scale;
      this.emit(screenX(x, z), screenY(z) - height * scale, {
        color: colors[Math.floor(Math.random() * colors.length)],
        speedX: Math.cos(angle) * power,
        speedY: Math.sin(angle) * power + lift * scale,
        gravity: options.gravity ?? 0,
        life: (options.life ?? 0.45) * (0.7 + Math.random() * 0.6),
        size: size * scale * (0.6 + Math.random() * 0.8),
        shape: options.shape ?? 'circle',
      });
    }
  }

  popup(text, x, z, height, color, fontSize = 90) {
    const label = createLabel(text, fontSize);
    label.style.fill = color;
    label.position.set(screenX(x, z), screenY(z) - height * scaleAt(z));
    this.view.addChild(label);
    this.popups.push({ label, age: 0 });
  }

  confetti(duration) {
    this.confettiTime = duration;
  }

  /** Dust from under the feet of the running crowd. */
  dust(dt, x, radius) {
    this.dustTimer += dt * Math.min(40, 8 + radius * 0.2);
    while (this.dustTimer > 1) {
      this.dustTimer -= 1;
      const angle = Math.random() * Math.PI;
      const offsetX = Math.cos(angle) * radius;
      const z = -Math.sin(angle) * radius;
      this.emit(screenX(x + offsetX, z), screenY(z), {
        color: config.colors.dust,
        speedX: (Math.random() - 0.5) * 60,
        speedY: 260,
        gravity: -200,
        life: 0.35,
        size: 0.7 + Math.random() * 0.7,
        shape: 'puff',
      });
    }
  }

  update(dt) {
    this.shakePower *= Math.exp(-9 * dt);
    if (this.shakePower < 0.3) this.shakePower = 0;

    if (this.confettiTime > 0) {
      this.confettiTime -= dt;
      for (let i = 0; i < 2; i++) this.emitConfetti();
    }

    this.particles = this.particles.filter((particle) => {
      particle.age += dt;
      const { sprite, age, life, size } = particle;
      if (age >= life) {
        sprite.visible = false;
        this.pool.push(sprite);
        return false;
      }
      particle.speedY += particle.gravity * dt;
      sprite.x += particle.speedX * dt;
      sprite.y += particle.speedY * dt;
      sprite.rotation += particle.spin * dt;
      const rest = 1 - age / life;
      sprite.alpha = Math.min(1, rest * 2);
      sprite.scale.set(size * (0.5 + rest * 0.5));
      return true;
    });

    this.popups = this.popups.filter((popup) => {
      popup.age += dt;
      const progress = popup.age / POPUP_TIME;
      if (progress >= 1) {
        popup.label.destroy();
        return false;
      }
      popup.label.y -= 170 * dt * (1 - progress);
      popup.label.alpha = Math.min(1, (1 - progress) * 2.5);
      // Pops in slightly larger and settles.
      const appear = Math.min(1, popup.age / 0.12);
      popup.label.scale.set(appear * (1 + 0.3 * Math.exp(-popup.age * 9)));
      return true;
    });
  }

  emitConfetti() {
    const { confetti } = config.colors;
    this.emit(Math.random() * config.design.width, 120 + Math.random() * 120, {
      color: confetti[Math.floor(Math.random() * confetti.length)],
      speedX: (Math.random() - 0.5) * 260,
      speedY: -120 + Math.random() * 160,
      gravity: 420,
      life: 1.7,
      size: 1.1 + Math.random() * 0.7,
      shape: 'paper',
    });
  }

  emit(x, y, options) {
    if (this.particles.length >= MAX_PARTICLES) return;
    const { color, shape, ...motion } = options;
    let sprite = this.pool.pop();
    if (!sprite) {
      sprite = new Sprite({ anchor: 0.5 });
      // Particles stay below the flying numbers.
      this.view.addChildAt(sprite, 0);
    }
    sprite.texture = this.textures[shape];
    sprite.tint = color;
    sprite.visible = true;
    sprite.alpha = 1;
    // Dust lies flat along the ground, everything else spins.
    const flat = shape === 'puff';
    sprite.rotation = flat ? 0 : Math.random() * Math.PI;
    sprite.scale.set(motion.size);
    sprite.position.set(x, y);
    this.particles.push({ sprite, age: 0, spin: flat ? 0 : (Math.random() - 0.5) * 12, ...motion });
  }
}
