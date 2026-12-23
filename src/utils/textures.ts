import { Graphics, Rectangle, type Renderer, type Texture } from 'pixi.js';
import { config } from '../config';

const { colors } = config;

// Placeholder art, will be replaced by a sprite atlas.
// Every character stands on y = 0 and is centered on x = 0.

function drawKnight(g: Graphics): void {
  g.roundRect(-13, -14, 10, 14, 4).roundRect(3, -14, 10, 14, 4).fill(colors.textOutline);
  g.roundRect(-19, -48, 38, 38, 12).fill(colors.knightArmor);
  g.circle(0, -58, 16).fill(colors.knightHelmet);
  g.roundRect(-4, -84, 8, 22, 4).fill(colors.knightPlume);
}

function drawSkeleton(g: Graphics): void {
  g.roundRect(-11, -16, 7, 16, 3).roundRect(4, -16, 7, 16, 3).fill(colors.bone);
  g.roundRect(-16, -46, 32, 32, 8).fill(colors.boneShadow);
  g.rect(-12, -40, 24, 5).rect(-12, -31, 24, 5).rect(-12, -22, 24, 5).fill(colors.bone);
  g.circle(0, -60, 17).fill(colors.bone);
  g.circle(-6, -60, 5).circle(6, -60, 5).fill(colors.boneShadow);
}

function drawBoss(g: Graphics): void {
  g.roundRect(-52, -60, 36, 60, 10).roundRect(16, -60, 36, 60, 10).fill(colors.bone);
  g.roundRect(-82, -200, 164, 150, 34).fill(colors.bossArmor);
  g.rect(-46, -165, 92, 14).rect(-46, -138, 92, 14).rect(-46, -111, 92, 14).fill(colors.bone);
  // The club goes to the left side, the boss swings it at the crowd.
  g.roundRect(-126, -250, 22, 170, 8).fill(colors.castleDoor);
  g.roundRect(-146, -300, 62, 96, 18).fill(colors.obstacleSpike);
  g.circle(0, -236, 58).fill(colors.bone);
  g.circle(-22, -236, 17).circle(22, -236, 17).fill(colors.boneShadow);
  g.circle(-22, -236, 6).circle(22, -236, 6).fill(colors.healthBar);
  g.poly([-52, -270, -66, -326, -30, -290]).poly([52, -270, 66, -326, 30, -290]).fill(colors.bossArmor);
}

function drawPrincess(g: Graphics): void {
  g.roundRect(-20, -88, 40, 52, 16).fill(colors.princessHair);
  g.poly([-36, 0, -10, -56, 10, -56, 36, 0]).fill(colors.princessDress);
  g.circle(0, -70, 17).fill(colors.skin);
  g.poly([-15, -84, -17, -106, -7, -95, 0, -109, 7, -95, 17, -106, 15, -84]).fill(colors.princessHair);
}

function drawCastle(g: Graphics): void {
  const tower = (x: number, width: number, height: number) => {
    g.rect(x - width / 2, -height, width, height).fill(colors.castleTower);
    g.poly([x - width / 2 - 24, -height, x, -height - width, x + width / 2 + 24, -height]);
    g.fill(colors.castleRoof);
    g.roundRect(x - 16, -height + 50, 32, 60, 16).fill(colors.boneShadow);
  };
  tower(0, 280, 700);
  g.rect(-560, -360, 1120, 360).fill(colors.castleWall);
  for (let x = -560; x < 560; x += 112) g.rect(x + 16, -400, 80, 44).fill(colors.castleWall);
  tower(-560, 190, 520);
  tower(560, 190, 520);
  g.roundRect(-120, -270, 240, 180, 90).rect(-120, -180, 240, 180).fill(colors.castleTower);
  g.roundRect(-96, -240, 192, 180, 80).rect(-96, -150, 192, 150).fill(colors.castleDoor);
}

function drawTree(g: Graphics): void {
  g.rect(-10, -50, 20, 50).fill(colors.treeTrunk);
  g.poly([-65, -40, 0, -210, 65, -40]).fill(colors.treeTop);
}

export type GameTextures = Record<
  'knight' | 'skeleton' | 'boss' | 'princess' | 'castle' | 'tree',
  Texture
>;

export function createTextures(renderer: Renderer): GameTextures {
  const render = (draw: (g: Graphics) => void, resolution = 2) => {
    const graphics = new Graphics();
    draw(graphics);
    // Keeps x = 0 in the middle even when the drawing is wider on one side.
    const { minX, maxX, minY } = graphics.getLocalBounds();
    const halfWidth = Math.ceil(Math.max(-minX, maxX));
    const height = Math.ceil(-minY);
    const frame = new Rectangle(-halfWidth, -height, halfWidth * 2, height);
    const texture = renderer.generateTexture({
      target: graphics,
      frame,
      resolution,
      antialias: true,
    });
    graphics.destroy();
    return texture;
  };
  return {
    knight: render(drawKnight),
    skeleton: render(drawSkeleton),
    boss: render(drawBoss),
    princess: render(drawPrincess),
    castle: render(drawCastle, 1),
    tree: render(drawTree),
  };
}
