import { Application, Container } from 'pixi.js';
import { config } from './config';
import { EndCard } from './scenes/EndCard';
import { GameScene, type GameResult } from './scenes/GameScene';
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
  let endCard: EndCard | null = null;

  const showEndCard = (result: GameResult) => {
    endCard = new EndCard(result, newGame);
    root.addChild(endCard.view);
  };

  const newGame = () => {
    game?.view.destroy({ children: true });
    endCard?.view.destroy({ children: true });
    endCard = null;
    game = new GameScene(textures, showEndCard);
    root.addChild(game.view);
    // Lets the browser console inspect the game, removed from the final build.
    if (import.meta.env.DEV) Object.assign(window, { game });
  };
  newGame();

  setupDrag(app.canvas, root, {
    onPress: () => game.start(),
    onDrag: (deltaX) => game.drag(deltaX),
  });

  app.ticker.add((ticker) => {
    const dt = ticker.deltaMS / 1000;
    game.update(dt);
    endCard?.update(dt);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) app.ticker.stop();
    else app.ticker.start();
  });
}

void start();
