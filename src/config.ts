// Everything that can change between skins or during balancing lives here.
export const config = {
  // Logical game area. All coordinates in the game use these units.
  design: { width: 720, height: 1280 },

  // Caps the canvas resolution on high-density screens to keep the frame rate up.
  maxPixelRatio: 2,

  colors: {
    background: '#7ec8f2',
    player: '#3d5afe',
  },

  player: {
    size: 110,
    y: 1000,
    // How quickly the player catches up with the finger, higher is snappier.
    followSpeed: 14,
    // Minimum distance between the player and the edge of the game area.
    sideMargin: 20,
  },

  input: {
    // Player shift per unit of finger movement.
    sensitivity: 1.2,
  },
};
