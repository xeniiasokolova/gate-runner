import { Application, Container } from 'pixi.js';
import { settings } from './settings';
import { GameScene } from './scenes/GameScene';
import { Packshot } from './scenes/Packshot';
import { setupDrag } from './core/drag';
import { setupLayout } from './core/layout';
import { sound } from './core/sound';
import { loadSprites } from './core/sprites';
import { openStore } from './core/store';
import { version } from './core/version';
import { Hud } from './ui/Hud';
import { MisclickLayer } from './ui/MisclickLayer';

async function start() {
  const host = document.querySelector('#app');
  if (!host) throw new Error('#app element is missing');

  const app = new Application();
  await app.init({
    // Follow the container, not the window, so the game also fits an iframe.
    resizeTo: host,
    background: settings.colors.sky,
    preference: 'webgl',
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio, settings.maxPixelRatio),
  });
  host.appendChild(app.canvas);

  const root = new Container();
  app.stage.addChild(root);
  setupLayout(app, root);

  void sound.load();
  const sprites = await loadSprites(app.renderer);
  let game;
  let packshot = null;

  const misclick = new MisclickLayer();
  const hud = new Hud(() => {
    // After the game this button works the same way as a tap on the layer.
    if (misclick.active) misclick.tap();
    else openStore();
  });

  const showPackshot = (result) => {
    packshot = new Packshot(result, sprites.logo, newGame);
    root.addChild(packshot.view);
    hud.setGameMode(false);
  };

  const endGame = (result) => {
    if (!version.misclickLayer) {
      showPackshot(result);
      return;
    }
    misclick.show(() => {
      openStore();
      // The player is in the store now and sees the packshot after coming back.
      showPackshot(result);
    });
  };

  const newGame = () => {
    game?.view.destroy({ children: true });
    packshot?.view.destroy({ children: true });
    packshot = null;
    game = new GameScene(sprites, endGame);
    root.addChild(game.view);
    hud.setGameMode(true);
    // Lets the browser console inspect the game, removed from the final build.
    if (import.meta.env.DEV) Object.assign(window, { game });
  };
  newGame();

  setupDrag(app.canvas, root, {
    onPress: () => game.start(),
    onDrag: (deltaX) => game.drag(deltaX),
  });

  // Phones allow sound only when the finger is lifted, computers on press.
  for (const event of ['pointerdown', 'pointerup']) {
    window.addEventListener(event, () => sound.unlock());
  }

  app.ticker.add((ticker) => {
    const dt = ticker.deltaMS / 1000;
    game.update(dt);
    packshot?.update(dt);
  });

  document.addEventListener('visibilitychange', () => {
    sound.setPaused(document.hidden);
    if (document.hidden) app.ticker.stop();
    else app.ticker.start();
  });
}

void start();
