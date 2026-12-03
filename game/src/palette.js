// The night yard's palette: deep blue sky, warm lamps, and one bright colour per line so the
// four lines read apart at a glance. The trains are steel and steam, not stalls — the silhouettes
// are what tell them apart, never colour alone.

export const NIGHT = {
  skyTop: '#0a1226',
  skyBottom: '#1a2a4a',
  star: '#dfe8ff',
  ground: '#141c2e',
  ballast: '#232c40',
  rail: '#8a94a8',
  railDark: '#5a6376',
  sleeperWood: '#3a2f24',
  platform: '#2c3550',
  platformEdge: '#e8b64c',
  lampGlow: '#ffd97a',
  lampPost: '#1c2436',
  ink: '#0d1322',
  paper: '#f4efe2',
  paperDim: '#cfc8b4',
  green: '#5ec98a',
  red: '#e0655a',
  gold: '#e8b64c',
  teal: '#4cc2c2',
  rust: '#d97a4c',
  violet: '#9a7fe3',
};

// One swatch per train type, used for the silhouette fill and the ledger row. The shape, not the
// colour, is what makes a train readable — the freight wagon is a box, the sleeper is long with
// lit windows, the express is a wedge, the local is a short carriage.
export const TRAIN_COLORS = {
  express: '#e8b64c',
  local: '#4cc2c2',
  freight: '#d97a4c',
  sleeper: '#9a7fe3',
};

// The crew's shirts, the regulars' coats: small variations so the people on the platforms are
// not clones. Kept muted so the trains and the lamps carry the scene.
export const SHIRTS = ['#c96a5a', '#5a8ac9', '#6aa86a', '#c9a85a', '#8a6ac9', '#c97a9a'];
export const COATS = ['#2c3550', '#3a2f24', '#4a3a5a', '#24384a'];
export const SKINS = ['#e8c39a', '#c99a6a', '#8a5a3a', '#f0d0b0'];
export const HATS = ['#1c2436', '#3a2f24', '#5a2a2a'];
