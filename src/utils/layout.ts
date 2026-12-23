import type { Application, Container } from 'pixi.js';
import { config } from '../config';

/** Fits the logical area into the screen, keeps proportions and centers it. */
export function setupLayout(app: Application, root: Container): void {
  const { width, height } = config.design;

  const layout = () => {
    const scale = Math.min(app.screen.width / width, app.screen.height / height);
    root.scale.set(scale);
    root.position.set(
      (app.screen.width - width * scale) / 2,
      (app.screen.height - height * scale) / 2,
    );
  };

  app.renderer.on('resize', layout);
  layout();
}
