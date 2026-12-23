import { Graphics, type Renderer, Spritesheet, type SpritesheetData, Texture } from 'pixi.js';
import sceneryData from '../../assets/scenery.json';
import sceneryImage from '../../assets/scenery.webp';
import unitsData from '../../assets/units.json';
import unitsImage from '../../assets/units.webp';
import { createEffectTextures, type EffectTextures } from '../entities/Effects';

type Frames = Texture[];
export type UnitFrames = { idle: Frames; run: Frames; attack: Frames; cheer: Frames; fall: Frames };

export type GameSprites = {
  knight: UnitFrames;
  skeleton: UnitFrames;
  boss: { idle: Frames; attack: Frames; death: Frames };
  princess: { run: Frames; cheer: Frames };
  castle: Texture;
  trees: Texture[];
  obstacle: Texture;
  shadow: Texture;
  effects: EffectTextures;
};

/** Both atlases are created by "npm run sprites" and embedded into the build. */
export async function loadSprites(renderer: Renderer): Promise<GameSprites> {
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
export function loopFrame(frames: Frames, time: number, fps: number, offset = 0): Texture {
  return frames[Math.floor(time * fps + offset * frames.length) % frames.length];
}

async function loadAtlas(url: string, data: unknown): Promise<Spritesheet> {
  const image = new Image();
  image.src = url;
  await image.decode();
  const sheet = new Spritesheet(Texture.from(image), data as SpritesheetData);
  await sheet.parse();
  return sheet;
}

function createShadow(renderer: Renderer): Texture {
  const graphics = new Graphics().ellipse(0, 0, 50, 24).fill({ color: '#1c2440', alpha: 0.28 });
  const texture = renderer.generateTexture({ target: graphics, resolution: 1, antialias: true });
  graphics.destroy();
  return texture;
}
