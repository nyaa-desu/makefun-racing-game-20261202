// CINDER QUAY GRAND PRIX — the game's constants: the dusk harbour setting, the three tracks,
// the six named rivals, the twelve feats, and the palette that holds the whole game together.
// One art direction everywhere: a neon harbour at dusk — deep indigo water, warm amber lamps,
// cyan and magenta neon on wet asphalt. Every panel, car and HUD element draws from this file.
export const FIELD = { width: 1280, height: 720 };

// The track lives inside this box; the HUD panels frame it on all four sides.
export const TRACK_BOX = { x: 184, y: 84, width: 912, height: 556 };
export const TRACK_WIDTH = 86;
export const LAPS = 3;
export const STEP = 1 / 60;
export const BEST_KEY = 'cinder-quay-best';
export const CHAMP_POINTS = [25, 18, 15, 12, 10, 8, 6];

export const PALETTE = {
  water: '#10142a',
  waterDeep: '#0b0e20',
  asphalt: '#262a44',
  asphaltEdge: '#1a1d31',
  kerbRed: '#ff3d5e',
  kerbWhite: '#f4f1e6',
  neonCyan: '#35e0ff',
  neonMagenta: '#ff3d81',
  neonAmber: '#ffb347',
  lampGlow: '#ffd27a',
  grass: '#14261f',
  container: '#3a2f4d',
  containerB: '#2e3d4d',
  crane: '#4d3a2e',
  text: '#f4f1e6',
  muted: '#9aa3c7',
  dim: '#6b7396',
  panel: 'rgba(13, 16, 34, 0.88)',
  panelEdge: '#35e0ff',
  danger: '#ff3d5e',
  good: '#5dff8f',
};

export const FONT = 'Verdana, Geneva, sans-serif';
export const FONT_DISPLAY = '"Arial Black", Verdana, sans-serif';

// The three tracks of the Cinder Quay championship. Points are in TRACK_BOX-local
// coordinates (0..912, 0..556); track.js adds the box offset. Each track plays differently:
// Harbour Loop rewards clean lines, Lantern Straight rewards nitro timing, Ember Hairpin
// rewards drifting. parLap is the lap time a perfect lap beats.
export const TRACKS = [
  {
    id: 'harbour',
    name: 'Harbour Loop',
    tagline: 'The classic quay loop — wide sweepers, one late hairpin.',
    points: [
      [58, 278], [140, 92], [340, 62], [560, 72], [758, 62], [868, 142],
      [858, 300], [878, 468], [758, 518], [540, 498], [418, 538], [238, 518], [78, 468],
    ],
    parLap: 8,
    nitroPads: [0.08, 0.2, 0.33, 0.45, 0.57, 0.68, 0.8, 0.92],
    landmarks: [
      { x: 456, y: 130, label: 'CRANE ROW' },
      { x: 456, y: 470, label: 'CONTAINER YARD' },
      { x: 140, y: 400, label: 'LIGHTHOUSE' },
    ],
  },
  {
    id: 'lantern',
    name: 'Lantern Straight',
    tagline: 'Two long straights under the lanterns — nitro wins here.',
    points: [
      [62, 200], [240, 118], [520, 98], [780, 108], [878, 198],
      [858, 298], [758, 328], [618, 298], [518, 358], [398, 328], [258, 378], [118, 358], [58, 278],
    ],
    parLap: 6,
    nitroPads: [0.05, 0.15, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88],
    landmarks: [
      { x: 456, y: 200, label: 'LANTERN PIER' },
      { x: 456, y: 430, label: 'FISH MARKET' },
      { x: 700, y: 200, label: 'FERRY DOCK' },
    ],
  },
  {
    id: 'ember',
    name: 'Ember Hairpin',
    tagline: 'A zigzag of hairpins — brake late, drift everything.',
    points: [
      [118, 118], [418, 88], [698, 108], [858, 178], [818, 298],
      [858, 428], [698, 518], [478, 498], [378, 418], [518, 338], [298, 298], [138, 358], [98, 258],
    ],
    parLap: 7,
    nitroPads: [0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82, 0.94],
    landmarks: [
      { x: 456, y: 200, label: 'EMBER WORKS' },
      { x: 620, y: 400, label: 'COAL DOCKS' },
      { x: 200, y: 200, label: 'OLD LIGHTHOUSE' },
    ],
  },
];

// The field: you plus six named rivals. Each rival has one line of behaviour the AI
// actually follows (skill = top speed factor, drift = how much they slide, style picks
// their line and their nitro habit). Colours and silhouettes tell them apart at a glance.
export const RIVALS = [
  { name: 'Vex Marlowe', short: 'Vex', car: 'VEX-1', color: '#ff3d5e', dark: '#a11a35', skill: 0.985, drift: 0.55, style: 'diver', line: 'dives inside at every hairpin, brakes last' },
  { name: 'Kira Solano', short: 'Kira', car: 'KIRA-2', color: '#35e0ff', dark: '#147a94', skill: 0.975, drift: 0.1, style: 'clean', line: 'never drifts, never misses an apex' },
  { name: 'Bram Okafor', short: 'Bram', car: 'BRAM-3', color: '#ffb347', dark: '#a86a12', skill: 0.965, drift: 0.3, style: 'nitro', line: 'saves nitro for the long straight, then vanishes' },
  { name: 'Juno Park', short: 'Juno', car: 'JUNO-4', color: '#b98cff', dark: '#6d3fd1', skill: 0.955, drift: 0.45, style: 'bumper', line: 'bumps first, apologises never' },
  { name: 'Dax Rinaldi', short: 'Dax', car: 'DAX-5', color: '#5dff8f', dark: '#1e8a46', skill: 0.945, drift: 0.25, style: 'steady', line: 'steady in the wet, quick when it counts' },
  { name: 'Mira Castellan', short: 'Mira', car: 'MIRA-6', color: '#ff8fd1', dark: '#b13d85', skill: 0.935, drift: 0.65, style: 'wild', line: 'rookie, erratic, faster than she should be' },
];

export const PLAYER = {
  name: 'You — the Quay Kid',
  short: 'You',
  car: 'COMET-7',
  color: '#ff7a1a',
  dark: '#b34a00',
  skill: 1.0,
  drift: 0.5,
  style: 'player',
  line: 'ember-orange Comet GT, car #7, the home favourite',
};

// Twelve feats the race actually checks. Each has an id, a name and the line the
// event log prints when it fires.
export const FEATS = [
  { id: 'first-blood', name: 'First Blood', text: 'overtook a rival on lap 1' },
  { id: 'drift-king', name: 'Drift King', text: 'drifted 4 seconds in one race' },
  { id: 'nitro-surge', name: 'Nitro Surge', text: 'fired nitro 3 times in one race' },
  { id: 'clean-lap', name: 'Clean Lap', text: 'a lap with no off-track and no bump' },
  { id: 'pole-to-flag', name: 'Pole to Flag', text: 'led every lap and won' },
  { id: 'photo-finish', name: 'Photo Finish', text: 'won by less than half a second' },
  { id: 'comeback-kid', name: 'Comeback Kid', text: 'won after running last' },
  { id: 'harbour-master', name: 'Harbour Master', text: 'won on Harbour Loop' },
  { id: 'lantern-king', name: 'Lantern King', text: 'won on Lantern Straight' },
  { id: 'ember-ace', name: 'Ember Ace', text: 'won on Ember Hairpin' },
  { id: 'triple-crown', name: 'Triple Crown', text: 'won all 3 tracks' },
  { id: 'perfect-lap', name: 'Perfect Lap', text: 'beat the track par lap time' },
];

// How the car handles: tuned so corners reward braking early and drifting pays.
export const CAR = {
  accel: 340,
  brake: 640,
  reverse: 190,
  maxSpeed: 420,
  nitroSpeed: 620,
  grip: 6.5,
  driftGrip: 2.1,
  steer: 2.9,
  driftSteer: 4.6,
  offTrackCap: 200,
  length: 30,
  width: 16,
};

export const TITLE = 'CINDER QUAY GRAND PRIX: drift the neon harbour circuit at dusk — 3 tracks, 6 rivals, 3 laps, 8 nitro pads, 12 feats';
