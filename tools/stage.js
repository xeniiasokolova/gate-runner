// Runs in the browser: renders 3D models into frames and packs them into atlases.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const VIEW = 1700;
const ORIGIN = { x: VIEW / 2, y: VIEW * 0.8 };
const PADDING = 2;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(VIEW, VIEW);
const canvas = new OffscreenCanvas(VIEW, VIEW);
const context = canvas.getContext('2d', { willReadFrequently: true });

const loader = new GLTFLoader();
const load = (file) => loader.loadAsync(`/tools/models/${file}`);

const back = Math.PI;
const mesh = (geometry, color) =>
  new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.8 }));

// ---------- What to render ----------
// size: game units per model unit. pitch: how steeply the camera looks down, in degrees.

const atlases = {
  units: {
    resolution: 1.5,
    sprites: [
      {
        name: 'knight',
        model: knight,
        size: 36, pitch: 32, turn: back,
        animations: {
          idle: ['Idle', 4],
          run: ['Running_A', 8],
          attack: ['1H_Melee_Attack_Slice_Diagonal', 8],
          cheer: ['Cheer', 8],
          fall: ['Death_A', 1, 0.3],
        },
      },
      {
        name: 'skeleton',
        model: () => character('Skeleton_Minion.glb', []),
        size: 42, pitch: 32, turn: 0,
        animations: {
          idle: ['Idle_Combat', 6],
          attack: ['1H_Melee_Attack_Chop', 8],
          fall: ['Death_A', 1, 0.3],
        },
      },
    ],
  },
  scenery: {
    resolution: 0.85,
    sprites: [
      {
        name: 'boss', model: boss, size: 150, pitch: 26, turn: 0,
        animations: {
          idle: ['2H_Melee_Idle', 6],
          attack: ['2H_Melee_Attack_Chop', 10],
          death: ['Death_A', 8],
        },
      },
      {
        name: 'princess', model: princess, size: 62, pitch: 26, turn: 0,
        animations: { run: ['Running_A', 8], cheer: ['Cheer', 8] },
      },
      { name: 'castle', model: castle, size: 215, pitch: 16, turn: 0 },
      { name: 'treeA', model: async () => (await load('tree_single_A.gltf')).scene, size: 190, pitch: 24, turn: 0 },
      { name: 'treeB', model: async () => (await load('tree_single_B.gltf')).scene, size: 190, pitch: 24, turn: 0 },
      { name: 'obstacle', model: spikedLog, size: 1, pitch: 32, turn: 0 },
    ],
  },
};

// ---------- Models ----------

async function character(file, hidden) {
  const gltf = await load(file);
  for (const name of hidden) find(gltf.scene, name).visible = false;
  gltf.scene.animations = gltf.animations;
  return gltf.scene;
}

/** GLTFLoader strips some characters, so names are compared without them. */
function find(root, name) {
  const clean = THREE.PropertyBinding.sanitizeNodeName(name);
  const node = root.getObjectByName(clean);
  if (!node) throw new Error(`${name} is not found`);
  return node;
}

/** Replaces the texture of a body part with a plain color. */
function paint(root, names, color) {
  for (const name of names) {
    find(root, name).traverse((node) => {
      if (!node.isMesh) return;
      node.material = node.material.clone();
      node.material.map = null;
      node.material.color.set(color);
    });
  }
}

/** Blue cape and plume: blue marks allies in the game, red marks danger. */
async function knight() {
  const root = await character('Knight.glb', ['1H_Sword_Offhand', 'Badge_Shield', 'Rectangle_Shield', 'Spike_Shield', '2H_Sword']);
  paint(root, ['Knight_Cape'], '#2b62f0');
  paint(root, ['Knight_Helmet'], '#e3eaf7');
  // The plume keeps the knights readable in a dense crowd seen from above.
  const plume = mesh(new THREE.SphereGeometry(1, 20, 14), '#2b6cff');
  plume.scale.set(0.17, 0.34, 0.62);
  plume.position.set(0, 1.12, -0.12);
  find(root, 'head').add(plume);
  return root;
}

async function boss() {
  const root = await character('Skeleton_Warrior.glb', []);
  const axe = (await load('Skeleton_Axe.gltf')).scene;
  axe.scale.setScalar(1.35);
  find(root, 'handslot.r').add(axe);
  return root;
}

/** The mage in a recolored outfit with a skirt and a crown. */
async function princess() {
  const root = await character('Mage.glb', ['Spellbook', 'Spellbook_open', '1H_Wand', '2H_Staff', 'Mage_Hat', 'Mage_Cape']);
  paint(root, ['Mage_Body', 'Mage_ArmLeft', 'Mage_ArmRight', 'Mage_LegLeft', 'Mage_LegRight'], '#ff8cc0');
  dyeHair(find(root, 'Mage_Head'));
  const longHair = mesh(new THREE.SphereGeometry(0.5, 24, 16), HAIR_COLOR);
  longHair.scale.set(1.12, 1.25, 0.55);
  longHair.position.set(0, 0.25, -0.32);
  find(root, 'head').add(longHair);

  const skirt = mesh(new THREE.CylinderGeometry(0.27, 0.62, 0.62, 24), '#ff6fae');
  skirt.position.y = -0.2;
  find(root, 'hips').add(skirt);

  const crown = new THREE.Group();
  const gold = '#ffcf3f';
  crown.add(mesh(new THREE.CylinderGeometry(0.3, 0.27, 0.13, 20), gold));
  for (let i = 0; i < 6; i++) {
    const spike = mesh(new THREE.ConeGeometry(0.09, 0.24, 8), gold);
    const angle = (i / 6) * Math.PI * 2;
    spike.position.set(Math.sin(angle) * 0.23, 0.16, Math.cos(angle) * 0.23);
    crown.add(spike);
  }
  crown.position.y = 1.02;
  find(root, 'head').add(crown);
  return root;
}

const HAIR_COLOR = '#f7c548';

/** Hair and face share one mesh, the hair is found by its place in the texture. */
function dyeHair(head) {
  const { geometry } = head;
  const uv = geometry.attributes.uv;
  const isHair = (vertex) => uv.getX(vertex) > 0.11 && uv.getX(vertex) < 0.28;
  const face = [];
  const hair = [];
  const index = geometry.index.array;
  for (let i = 0; i < index.length; i += 3) {
    (isHair(index[i]) ? hair : face).push(index[i], index[i + 1], index[i + 2]);
  }
  geometry.setIndex([...face, ...hair]);
  geometry.clearGroups();
  geometry.addGroup(0, face.length, 0);
  geometry.addGroup(face.length, hair.length, 1);
  const hairMaterial = head.material.clone();
  hairMaterial.map = null;
  hairMaterial.color.set(HAIR_COLOR);
  head.material = [head.material, hairMaterial];
}

/** Castle with walls on both sides, wide enough to close off the road. */
async function castle() {
  const root = new THREE.Group();
  const [keep, wall, tower] = await Promise.all(
    ['building_castle_blue', 'wall_straight', 'building_tower_A_blue'].map((n) => load(`${n}.gltf`)),
  );
  root.add(keep.scene);
  for (const side of [-1, 1]) {
    const part = wall.scene.clone();
    part.position.set(side * 1.9, 0, 0);
    const end = tower.scene.clone();
    end.position.set(side * 2.95, 0, 0);
    root.add(part, end);
  }
  return root;
}

async function spikedLog() {
  const root = new THREE.Group();
  const length = 200;
  const log = mesh(new THREE.CylinderGeometry(24, 24, length, 20), '#b8433c');
  log.rotation.z = Math.PI / 2;
  root.add(log);
  for (const x of [-length / 2, length / 2]) {
    const cap = mesh(new THREE.CylinderGeometry(27, 27, 12, 20), '#5d6474');
    cap.rotation.z = Math.PI / 2;
    cap.position.x = x;
    root.add(cap);
  }
  const directions = [0, 60, 120, 180].map((a) => (a * Math.PI) / 180);
  for (let i = 0; i < 6; i++) {
    for (const angle of directions) {
      const spike = mesh(new THREE.ConeGeometry(8, 26, 10), '#dfe4ee');
      const shifted = angle + (i % 2) * 0.5;
      spike.position.set(-80 + i * 32, Math.sin(shifted) * 34, Math.cos(shifted) * 34);
      spike.rotation.x = Math.PI / 2 - shifted;
      root.add(spike);
    }
  }
  root.position.y = 30;
  const holder = new THREE.Group();
  holder.add(root);
  return holder;
}

// ---------- Rendering ----------

function createCamera(pitch, pixelsPerUnit) {
  const camera = new THREE.OrthographicCamera(
    -ORIGIN.x / pixelsPerUnit, (VIEW - ORIGIN.x) / pixelsPerUnit,
    ORIGIN.y / pixelsPerUnit, -(VIEW - ORIGIN.y) / pixelsPerUnit,
    -5000, 5000,
  );
  const angle = THREE.MathUtils.degToRad(pitch);
  camera.position.set(0, Math.sin(angle), Math.cos(angle));
  camera.lookAt(0, 0, 0);
  return camera;
}

/** Draws the scene and cuts out the non-transparent part. */
function capture(scene, camera) {
  renderer.render(scene, camera);
  context.clearRect(0, 0, VIEW, VIEW);
  context.drawImage(renderer.domElement, 0, 0);
  const { data } = context.getImageData(0, 0, VIEW, VIEW);
  let left = VIEW, right = -1, top = VIEW, bottom = -1;
  for (let y = 0, i = 3; y < VIEW; y++) {
    for (let x = 0; x < VIEW; x++, i += 4) {
      if (data[i] < 8) continue;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      bottom = y;
    }
  }
  if (left === 0 || top === 0 || right === VIEW - 1 || bottom === VIEW - 1) throw new Error('A sprite does not fit the view');
  const width = right - left + 1;
  const height = bottom - top + 1;
  const image = new OffscreenCanvas(width, height);
  image.getContext('2d').drawImage(canvas, left, top, width, height, 0, 0, width, height);
  return { image, left, top, width, height };
}

async function renderSprite(sprite, resolution) {
  const model = await sprite.model();
  model.rotation.y = sprite.turn;
  const scene = new THREE.Scene();
  const sun = new THREE.DirectionalLight('#fff3dc', 2.6);
  sun.position.set(-2, 4, 3);
  scene.add(model, sun, new THREE.HemisphereLight('#e8f2ff', '#a89a86', 2.2));

  const camera = createCamera(sprite.pitch, sprite.size * resolution);
  const frames = [];
  if (!sprite.animations) frames.push({ name: sprite.name, ...capture(scene, camera) });

  const mixer = new THREE.AnimationMixer(model);
  for (const [name, [clipName, count, at]] of Object.entries(sprite.animations ?? {})) {
    const clip = THREE.AnimationClip.findByName(model.animations, clipName);
    if (!clip) throw new Error(`${sprite.name}: no animation ${clipName}`);
    mixer.stopAllAction();
    mixer.clipAction(clip).play();
    for (let i = 0; i < count; i++) {
      mixer.setTime(clip.duration * (at ?? i / count));
      frames.push({ name: `${sprite.name}_${name}_${i}`, group: `${sprite.name}_${name}`, ...capture(scene, camera) });
    }
  }

  // All frames of a sprite share one box, so the picture does not jump.
  const left = Math.min(...frames.map((f) => f.left));
  const top = Math.min(...frames.map((f) => f.top));
  const w = Math.max(...frames.map((f) => f.left + f.width)) - left;
  const h = Math.max(...frames.map((f) => f.top + f.height)) - top;
  for (const frame of frames) {
    frame.offset = { x: frame.left - left, y: frame.top - top };
    frame.box = { w, h };
    frame.anchor = { x: (ORIGIN.x - left) / w, y: (ORIGIN.y - top) / h };
  }
  return frames;
}

// ---------- Packing ----------

/** Shelf packing: tall frames first, row by row. */
function pack(frames, width) {
  let x = 0, y = 0, rowHeight = 0;
  for (const frame of [...frames].sort((a, b) => b.height - a.height)) {
    if (x + frame.width + PADDING > width) {
      x = 0;
      y += rowHeight;
      rowHeight = 0;
    }
    frame.x = x;
    frame.y = y;
    x += frame.width + PADDING;
    rowHeight = Math.max(rowHeight, frame.height + PADDING);
  }
  return y + rowHeight;
}

async function buildAtlas({ resolution, sprites }) {
  const frames = [];
  for (const sprite of sprites) frames.push(...(await renderSprite(sprite, resolution)));

  const widest = Math.max(...frames.map((f) => f.width)) + PADDING;
  const [width, height] = [512, 1024, 1536, 2048]
    .filter((w) => w >= widest)
    .map((w) => [w, pack(frames, w)])
    .sort((a, b) => Math.max(...a) - Math.max(...b))[0];
  pack(frames, width);

  const atlas = new OffscreenCanvas(width, height);
  const atlasContext = atlas.getContext('2d');
  const json = { frames: {}, animations: {}, meta: { scale: String(resolution), size: { w: width, h: height } } };
  for (const f of frames) {
    atlasContext.drawImage(f.image, f.x, f.y);
    json.frames[f.name] = {
      frame: { x: f.x, y: f.y, w: f.width, h: f.height },
      trimmed: true,
      spriteSourceSize: { ...f.offset, w: f.width, h: f.height },
      sourceSize: f.box,
      anchor: f.anchor,
    };
    if (f.group) (json.animations[f.group] ??= []).push(f.name);
  }
  const blob = await atlas.convertToBlob({ type: 'image/webp', quality: 0.88 });
  const image = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.readAsDataURL(blob);
  });
  return { image, json };
}

window.buildAtlas = (name) => buildAtlas(atlases[name]);
window.atlasNames = Object.keys(atlases);
