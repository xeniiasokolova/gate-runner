// Downloads the source 3D models. All of them are CC0, see assets/CREDITS.md.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

export const MODELS_DIR = new URL('./models/', import.meta.url);

const HOST = 'https://raw.githubusercontent.com/KayKit-Game-Assets';
const ADVENTURERS = `${HOST}/KayKit-Character-Pack-Adventures-1.0/main/addons/kaykit_character_pack_adventures`;
const SKELETONS = `${HOST}/KayKit-Character-Pack-Skeletons-1.0/main/addons/kaykit_character_pack_skeletons`;
const HEXAGON = `${HOST}/KayKit-Medieval-Hexagon-Pack-1.0/main/addons/kaykit_medieval_hexagon_pack`;

const gltf = (folder, name) => [`${folder}/${name}.gltf`, `${folder}/${name}.bin`];

const files = [
  `${ADVENTURERS}/Characters/gltf/Knight.glb`,
  `${ADVENTURERS}/Characters/gltf/Mage.glb`,
  `${SKELETONS}/Characters/gltf/Skeleton_Minion.glb`,
  `${SKELETONS}/Characters/gltf/Skeleton_Warrior.glb`,
  ...gltf(`${SKELETONS}/Assets/gltf`, 'Skeleton_Axe'),
  `${SKELETONS}/Assets/gltf/skeleton_texture.png`,
  ...gltf(`${HEXAGON}/Assets/gltf/buildings/blue`, 'building_castle_blue'),
  ...gltf(`${HEXAGON}/Assets/gltf/buildings/blue`, 'building_tower_A_blue'),
  ...gltf(`${HEXAGON}/Assets/gltf/buildings/neutral`, 'wall_straight'),
  ...gltf(`${HEXAGON}/Assets/gltf/decoration/nature`, 'tree_single_A'),
  ...gltf(`${HEXAGON}/Assets/gltf/decoration/nature`, 'tree_single_B'),
  `${HEXAGON}/Assets/gltf/buildings/blue/hexagons_medieval.png`,
];

export async function downloadModels() {
  mkdirSync(MODELS_DIR, { recursive: true });
  await Promise.all(
    files.map(async (url) => {
      const target = new URL(url.split('/').pop(), MODELS_DIR);
      if (existsSync(target)) return;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      writeFileSync(target, Buffer.from(await response.arrayBuffer()));
    }),
  );
}
