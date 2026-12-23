import { Graphics, Spritesheet, Texture } from 'pixi.js';
import sceneryData from '../../assets/scenery.json';
import sceneryImage from '../../assets/scenery.webp';
import unitsData from '../../assets/units.json';
import unitsImage from '../../assets/units.webp';
import { createEffectTextures } from '../entities/Effects';

/** Both atlases are created by "npm run sprites" and embedded into the build. */
export async function loadSprites(renderer) {
  const [units, scenery] = await Promise.all([
    loadAtlas(unitsImage, unitsData),
    loadAtlas(sceneryImage, sceneryData),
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
    shadow: createShadow(renderer),
    effects: createEffectTextures(renderer),
  };
}

/** Picks the frame of a looped animation. The offset is a share of the loop. */
export function loopFrame(frames, time, fps, offset = 0) {
  return frames[Math.floor(time * fps + offset * frames.length) % frames.length];
}

async function loadAtlas(url, data) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const sheet = new Spritesheet(Texture.from(image), data);
  await sheet.parse();
  return sheet;
}

function createShadow(renderer) {
  const graphics = new Graphics().ellipse(0, 0, 50, 24).fill({ color: '#1c2440', alpha: 0.28 });
  const texture = renderer.generateTexture({ target: graphics, resolution: 1, antialias: true });
  graphics.destroy();
  return texture;
}
