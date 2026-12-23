import { Application, Container, Graphics } from 'pixi.js';
import { config } from './config';
import { setupDrag } from './utils/drag';
import { setupLayout } from './utils/layout';

async function start(): Promise<void> {
  const host = document.querySelector<HTMLDivElement>('#app');
  if (!host) throw new Error('#app element is missing');

  const app = new Application();
  await app.init({
    // Follow the container, not the window, so the game also fits an iframe.
    resizeTo: host,
    background: config.colors.background,
    preference: 'webgl',
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio, config.maxPixelRatio),
  });
  host.appendChild(app.canvas);

  const root = new Container();
  app.stage.addChild(root);
  setupLayout(app, root);

  const { size, y, followSpeed, sideMargin } = config.player;
  const player = new Graphics()
    .roundRect(-size / 2, -size / 2, size, size, 16)
    .fill(config.colors.player);
  player.position.set(config.design.width / 2, y);
  root.addChild(player);

  const minX = sideMargin + size / 2;
  const maxX = config.design.width - minX;
  let targetX = player.x;

  setupDrag(app.canvas, root, (deltaX) => {
    const next = targetX + deltaX * config.input.sensitivity;
    targetX = Math.min(maxX, Math.max(minX, next));
  });

  app.ticker.add((ticker) => {
    // Exponential smoothing gives the same motion at any frame rate.
    const t = 1 - Math.exp((-followSpeed * ticker.deltaMS) / 1000);
    player.x += (targetX - player.x) * t;
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) app.ticker.stop();
    else app.ticker.start();
  });
}

void start();
