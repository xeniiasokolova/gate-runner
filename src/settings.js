// Each gate changes the number of knights: op is 'add' or 'multiply'.
const gates = [
  { z: 1900, left: { op: 'add', value: 10 }, right: { op: 'multiply', value: 5 } },
  { z: 4800, left: { op: 'multiply', value: 2 }, right: { op: 'add', value: 15 } },
  { z: 7600, left: { op: 'add', value: -10 }, right: { op: 'multiply', value: 3 } },
  { z: 10600, left: { op: 'add', value: 40 }, right: { op: 'multiply', value: 2 } },
];

// moveRange is how far the obstacle slides to each side, 0 keeps it still.
const obstacles = [
  { z: 3300, x: 0, width: 170, moveRange: 0 },
  { z: 6200, x: 0, width: 170, moveRange: 200 },
  { z: 9000, x: 170, width: 200, moveRange: 0 },
  { z: 9500, x: -170, width: 200, moveRange: 0 },
];

// Skeletons on the road. Each one takes a single knight down with it.
const squads = [
  { z: 5500, count: 6 },
  { z: 8250, count: 10 },
  { z: 12300, count: 15 },
];

// Where the "play now" buttons lead. AppLovin and Unity take the link for the phone,
// the other ad networks know the app from the ad account.
export const storeUrls = {
  web: 'https://github.com/xeniiasokolova/gate-runner',
  // Replace with the App Store and Google Play pages of the promoted game.
  ios: 'https://github.com/xeniiasokolova/gate-runner',
  android: 'https://github.com/xeniiasokolova/gate-runner',
};

// Everything that can change between skins or during balancing lives here.
export const settings = {
  // The version for "npm run dev": 1 - packshot, 2 - misclick, see versions.js.
  version: 1,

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
    gateGood: '#2f80ff',
    gateBad: '#f04438',
    healthBar: '#f04438',
    healthBarBack: '#1c2440',
    ctaButton: '#35c759',
    ctaButtonEdge: '#1f8f3b',
    overlay: '#10162e',
    gatePost: '#eef1f8',
    gatePostShade: '#c3cbdc',
    gold: '#ffc93c',
    dust: '#fff3d6',
    spark: '#ffe27a',
    bone: '#f3ead2',
    confetti: ['#ff5d8f', '#ffc93c', '#4cc9f0', '#80ed99', '#ffffff'],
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
    spacing: 24,
    // How quickly the crowd catches up with the finger, higher is snappier.
    followSpeed: 14,
    // How quickly each knight returns to their place in the formation.
    formationSpeed: 9,
  },

  sound: {
    music: 0.35,
    effects: {
      bossDie: 0.9,
      clash: 0.4,
      click: 0.6,
      gateBad: 0.7,
      gateGood: 0.7,
      lose: 0.8,
      roar: 0.9,
      slam: 0.8,
      spikes: 0.7,
      win: 0.9,
    },
  },

  // Strength of the camera shake in pixels.
  shake: { badGate: 8, spikes: 10, slam: 16, bossDeath: 26 },

  input: {
    // Crowd shift per unit of finger movement.
    sensitivity: 1.2,
  },

  gates,
  squads,
  squadSpacing: 24,
  squadKillsPerSecond: 10,

  fight: {
    // How tightly both sides squeeze together, 0 keeps the running formation.
    squeeze: 0.35,
    // How far a fighter jumps at the enemy with each strike.
    lunge: 22,
    // How quickly the squeeze builds up and how slowly it is released.
    squeezeSpeed: 5,
    releaseSpeed: 3,
  },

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

  gateHeight: 210,
  obstacles,
  obstacleDepth: 50,
  // How quickly the moving log slides from side to side.
  obstacleMoveSpeed: 2.3,
};
