import { settings } from '../settings';

/** Fits the logical area into the screen, keeps proportions and centers it. */
export function setupLayout(app, root) {
  const { width, height } = settings.design;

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
