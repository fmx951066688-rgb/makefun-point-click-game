// The Gull Rock Light — configuration: the stage size, the palette, the props and
// the hotspots. Everything the scene paints and the player can click is placed here,
// in the game's logical 1280 x 720 coordinates, so the layout is one table to read.

export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 720;
export const GROUND_Y = 600;
export const HORIZON_Y = 470;

export const PALETTE = {
  skyTop: '#1b2340',
  skyMid: '#4a3a6b',
  skyLow: '#8a5570',
  horizonGlow: '#f2a65e',
  seaDeep: '#14273e',
  seaMid: '#1f3d5c',
  seaLight: '#2f5b7d',
  rockDark: '#332e42',
  rockLight: '#4c445c',
  rockTop: '#5d5470',
  towerWhite: '#f4ede0',
  towerRed: '#c4453c',
  towerShade: '#d8cbb2',
  lampGlass: '#ffd76a',
  lampDark: '#2c3247',
  woodDark: '#6b4a2f',
  woodLight: '#8a653f',
  gold: '#d9a441',
  panel: 'rgba(18, 14, 30, 0.86)',
};

/** The three things the keeper can carry, in the order they are found. */
export const ITEMS = {
  key: {
    id: 'key',
    name: 'Brass Key',
    blurb: 'Warm brass, cut for the lamp-room door.',
    svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="20" cy="26" r="11" fill="none" stroke="#e8b93c" stroke-width="5"/><path d="M28 32 L52 32 M46 32 L46 42 M54 32 L54 38" stroke="#e8b93c" stroke-width="5" stroke-linecap="round" fill="none"/></svg>',
  },
  crank: {
    id: 'crank',
    name: 'Crank Handle',
    blurb: 'Turns the great lens so the beam can sweep.',
    svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="14" fill="none" stroke="#c9ccd6" stroke-width="5"/><circle cx="32" cy="32" r="4" fill="#c9ccd6"/><path d="M32 18 L32 8 M32 8 L44 8" stroke="#c9ccd6" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="46" cy="8" r="4" fill="#8a653f"/></svg>',
  },
  oil: {
    id: 'oil',
    name: 'Oil Can',
    blurb: 'Full to the brim with lamp oil.',
    svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 26 h22 v26 a4 4 0 0 1 -4 4 H22 a4 4 0 0 1 -4 -4 z" fill="#3f7d5a"/><path d="M40 30 L54 20 M54 20 L54 32" stroke="#3f7d5a" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M24 26 v-8 h10 v8" fill="#2e5d43"/><circle cx="29" cy="40" r="4" fill="#ffd76a"/></svg>',
  },
};

/**
 * A hotspot: where it sits, what it is called, and where Wren walks to use it.
 * `shape` is a circle ({cx, cy, r}) or a box ({x, y, w, h}).
 */
export const HOTSPOTS = [
  {
    id: 'brine',
    label: 'Captain Brine',
    hint: 'Talk to the old seagull',
    shape: { cx: 702, cy: 548, r: 52 },
    approachX: 780,
    sparkle: { x: 702, y: 492 },
  },
  {
    id: 'crate',
    label: 'Supply Crate',
    hint: 'Pry it open',
    shape: { x: 168, y: 528, w: 104, h: 76 },
    approachX: 300,
    sparkle: { x: 220, y: 512 },
  },
  {
    id: 'barrel',
    label: 'Oil Barrel',
    hint: 'Fill the oil can',
    shape: { x: 972, y: 518, w: 84, h: 86 },
    approachX: 940,
    sparkle: { x: 1014, y: 502 },
  },
  {
    id: 'telescope',
    label: 'Telescope',
    hint: 'Look out to sea',
    shape: { x: 1072, y: 492, w: 116, h: 112 },
    approachX: 1052,
    sparkle: { x: 1130, y: 478 },
  },
  {
    id: 'door',
    label: 'Lamp-Room Door',
    hint: 'Unlock the door',
    shape: { x: 392, y: 502, w: 78, h: 102 },
    approachX: 512,
    sparkle: { x: 431, y: 488 },
  },
  {
    id: 'lamp',
    label: 'The Great Lamp',
    hint: 'Light the lamp',
    shape: { x: 382, y: 138, w: 98, h: 88 },
    approachX: 520,
    sparkle: { x: 431, y: 124 },
  },
];
