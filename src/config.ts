export type GateEffect = { op: 'add' | 'multiply'; value: number };
export type GatePairConfig = { z: number; left: GateEffect; right: GateEffect };
/** moveRange is how far the obstacle slides to each side, 0 keeps it still. */
export type ObstacleConfig = { z: number; x: number; width: number; moveRange: number };

export type SquadConfig = { z: number; count: number };

const gates: GatePairConfig[] = [
  { z: 1900, left: { op: 'add', value: 10 }, right: { op: 'multiply', value: 5 } },
  { z: 4800, left: { op: 'multiply', value: 2 }, right: { op: 'add', value: 15 } },
  { z: 7600, left: { op: 'add', value: -10 }, right: { op: 'multiply', value: 3 } },
  { z: 10600, left: { op: 'add', value: 40 }, right: { op: 'multiply', value: 2 } },
];

const obstacles: ObstacleConfig[] = [
  { z: 3300, x: 0, width: 170, moveRange: 0 },
  { z: 6200, x: 0, width: 170, moveRange: 200 },
  { z: 9000, x: 170, width: 200, moveRange: 0 },
  { z: 9500, x: -170, width: 200, moveRange: 0 },
];

// Skeletons on the road. Each one takes a single knight down with it.
const squads: SquadConfig[] = [
  { z: 5500, count: 6 },
  { z: 8250, count: 10 },
  { z: 12300, count: 15 },
];

// Everything that can change between skins or during balancing lives here.
export const config = {
  // Logical game area. All screen coordinates in the game use these units.
  design: { width: 720, height: 1280 },

  // Caps the canvas resolution on high-density screens to keep the frame rate up.
  maxPixelRatio: 2,

  colors: {
    sky: '#7ec8f2',
    grass: '#7cc95a',
    grassStripe: '#74bf53',
    road: '#e3cfa0',
    roadStripe: '#d9c392',
    roadEdge: '#b89b63',
    treeTop: '#3f9a4b',
    treeTrunk: '#8a5a35',
    knightArmor: '#3d5afe',
    knightHelmet: '#cfd8e6',
    knightPlume: '#ff5252',
    gateGood: '#2f80ff',
    gateBad: '#f04438',
    obstacle: '#8e2f3f',
    obstacleSpike: '#d7dce5',
    bone: '#efe9d6',
    boneShadow: '#4b3f5c',
    bossArmor: '#6a3fa0',
    castleWall: '#b9bfce',
    castleTower: '#a3aabd',
    castleRoof: '#d6455a',
    castleDoor: '#5b3a24',
    princessDress: '#ff7eb6',
    princessHair: '#ffd257',
    skin: '#ffd9b8',
    healthBar: '#f04438',
    healthBarBack: '#1c2440',
    ctaButton: '#35c759',
    ctaButtonEdge: '#1f8f3b',
    overlay: '#10162e',
    text: '#ffffff',
    textOutline: '#1c2440',
  },

  texts: {
    font: 'Arial, Helvetica, sans-serif',
    hint: '◄  DRAG  ►',
    title: 'GATE RUNNER',
    win: 'PRINCESS SAVED!',
    lose: 'SO CLOSE!',
    cta: 'PLAY NOW',
    replay: '↻ Replay',
  },

  // World units: x is measured from the road center, z is the distance ahead.
  // At the crowd line (z = 0) one world unit equals one logical pixel.
  camera: {
    horizonY: 300,
    crowdY: 960,
    // Lower values make distant objects shrink faster.
    focalLength: 900,
    drawDistance: 4500,
  },

  road: { halfWidth: 300, stripeLength: 220, treeCount: 36 },

  run: { speed: 600 },

  crowd: {
    startCount: 1,
    // In a larger crowd each sprite stands for more than one knight.
    maxVisible: 100,
    spacing: 21,
    // How quickly the crowd catches up with the finger, higher is snappier.
    followSpeed: 14,
    // How quickly each knight returns to their place in the formation.
    formationSpeed: 9,
  },

  input: {
    // Crowd shift per unit of finger movement.
    sensitivity: 1.2,
  },

  gates,
  squads,
  squadSpacing: 24,
  squadKillsPerSecond: 10,

  boss: {
    z: 14100,
    health: 75,
    // Damage per second from one knight. Only the front ones can reach the boss.
    knightDamage: 1,
    maxAttackers: 20,
    // Every swing knocks out several knights.
    swingInterval: 0.8,
    swingKills: 3,
    barWidth: 300,
  },

  // Distance from the boss to the castle.
  castleOffset: 550,

  endCard: {
    // Seconds between the end of the game and the end card.
    delayWin: 2.2,
    delayLose: 1,
    storeUrl: 'https://github.com/xeniiasokolova/gate-runner',
  },

  gateHeight: 210,
  obstacles,
  obstacleDepth: 50,
};
