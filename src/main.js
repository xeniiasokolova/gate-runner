import { network } from '#network';
import { Application, Container } from 'pixi.js';
import { settings } from './settings';
import { GameScene } from './scenes/GameScene';
import { Packshot } from './scenes/Packshot';
import { setupDrag } from './core/drag';
import { setupLayout } from './core/layout';
import { sound } from './core/sound';
import { loadSprites } from './core/sprites';
import { version } from './core/version';
import { Hud } from './ui/Hud';
import { MisclickLayer } from './ui/MisclickLayer';

async function start() {
  const host = document.querySelector('#app');
  if (!host) throw new Error('#app element is missing');

  const app = new Application();
  try {
    await app.init({
      // Follow the container, not the window, so the game also fits an iframe.
      resizeTo: host,
      background: settings.colors.sky,
      preference: 'webgl',
      antialias: true,
      autoDensity: true,
      resolution: Math.min(window.devicePixelRatio, settings.maxPixelRatio),
    });
  } catch {
    // Without WebGL there is no game, but the ad still shows the logo and the button.
    new Hud(() => network.openStore()).showGame();
    return;
  }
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
    else network.openStore();
  });

  const showPackshot = (result) => {
    packshot = new Packshot(result, sprites.logo, () => {
      network.gameRetry();
      newGame();
    });
    root.addChild(packshot.view);
    hud.showPackshot();
  };

  const endGame = (result) => {
    network.gameEnd();
    if (!version.misclickLayer) {
      showPackshot(result);
      return;
    }
    misclick.show(() => {
      network.openStore();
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
    hud.showStart();
    // Lets the browser console inspect the game, removed from the final build.
    if (import.meta.env.DEV) Object.assign(window, { game });
  };
  newGame();

  setupDrag(app.canvas, root, {
    onPress: () => {
      if (game.state !== 'ready') return;
      game.start();
      hud.showGame();
    },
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

  const updatePause = () => {
    const paused = document.hidden || !network.isVisible();
    sound.setPaused(paused);
    if (paused) app.ticker.stop();
    else app.ticker.start();
  };
  document.addEventListener('visibilitychange', updatePause);
  network.onVisibilityChange(updatePause);
  updatePause();

  network.gameReady();
}

document.body.style.background = settings.colors.sky;
network.whenReady(() => void start());
