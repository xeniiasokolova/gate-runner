import { Graphics, Spritesheet, Texture } from 'pixi.js';
import logoImage from '../../assets/images/logo.webp';
import sceneryData from '../../assets/sprites/scenery.json';
import sceneryImage from '../../assets/sprites/scenery.webp';
import unitsData from '../../assets/sprites/units.json';
import unitsImage from '../../assets/sprites/units.webp';

/** Both atlases are created by "npm run sprites" and embedded into the build. */
export async function loadSprites(renderer) {
  const [units, scenery, logo] = await Promise.all([
    loadAtlas(unitsImage, unitsData),
    loadAtlas(sceneryImage, sceneryData),
    loadTexture(logoImage),
  ]);
  const u = units.animations;
  const s = scenery.animations;

  return {
    knight: {
      idle: u.knight_idle,
      run: u.knight_run,
      attack: u.knight_attack,
      cheer: u.knight_cheer,
      fall: u.knight_fall,
    },
    // Skeletons wait for the crowd, so they do not need all the animations.
    skeleton: {
      idle: u.skeleton_idle,
      run: u.skeleton_idle,
      attack: u.skeleton_attack,
      cheer: u.skeleton_idle,
      fall: u.skeleton_fall,
    },
    boss: { idle: s.boss_idle, attack: s.boss_attack, death: s.boss_death },
    princess: { run: s.princess_run, cheer: s.princess_cheer },
    castle: scenery.textures.castle,
    trees: [scenery.textures.treeA, scenery.textures.treeB],
    obstacle: scenery.textures.obstacle,
    logo,
    shadow: createShadow(renderer),
    effects: createEffectTextures(renderer),
  };
}

/** Picks the frame of a looped animation. The offset is a share of the loop. */
export function loopFrame(frames, time, fps, offset = 0) {
  return frames[Math.floor(time * fps + offset * frames.length) % frames.length];
}

async function loadTexture(url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return Texture.from(image);
}

async function loadAtlas(url, data) {
  const sheet = new Spritesheet(await loadTexture(url), data);
  await sheet.parse();
  return sheet;
}

function createShadow(renderer) {
  const graphics = new Graphics().ellipse(0, 0, 50, 24).fill({ color: '#1c2440', alpha: 0.28 });
  const texture = renderer.generateTexture({ target: graphics, resolution: 1, antialias: true });
  graphics.destroy();
  return texture;
}

function createEffectTextures(renderer) {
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
