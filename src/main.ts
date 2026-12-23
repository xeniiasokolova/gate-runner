import { Application, Container } from 'pixi.js';
import { config } from './config';
import { GameScene } from './scenes/GameScene';
import { setupDrag } from './utils/drag';
import { setupLayout } from './utils/layout';
import { createTextures } from './utils/textures';

async function start(): Promise<void> {
  const host = document.querySelector<HTMLDivElement>('#app');
  if (!host) throw new Error('#app element is missing');

  const app = new Application();
  await app.init({
    // Follow the container, not the window, so the game also fits an iframe.
    resizeTo: host,
    background: config.colors.sky,
    preference: 'webgl',
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio, config.maxPixelRatio),
  });
  host.appendChild(app.canvas);

  const root = new Container();
  app.stage.addChild(root);
  setupLayout(app, root);

  const textures = createTextures(app.renderer);
  let game: GameScene;

  const newGame = () => {
    game?.view.destroy({ children: true });
    game = new GameScene(textures);
    root.addChild(game.view);
    // Lets the browser console inspect the game, removed from the final build.
    if (import.meta.env.DEV) Object.assign(window, { game });
  };
  newGame();

  setupDrag(app.canvas, root, {
    onPress: () => {
      if (game.canRestart) newGame();
      else game.start();
    },
    onDrag: (deltaX) => game.drag(deltaX),
  });

  app.ticker.add((ticker) => game.update(ticker.deltaMS / 1000));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) app.ticker.stop();
    else app.ticker.start();
  });
}

void start();
