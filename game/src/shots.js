// The Gull Rock Light — the screenshot scenes behind ?shot=cover|crate|lamp|win.
// Each one stages a real moment of the game by setting the same flags a player
// would have set by playing: the cover shows two objects in the inventory and a
// line of dialogue, the crate scene the first find, the lamp scene the puzzle
// ready to finish, the win scene the beam burning and the Meridian coming in.
// Nothing is faked: the scene paints from the same state the game plays with.

import { addItem } from './state.js';
import { INTRO_LINE, LINES, brineLine } from './dialogue.js';

/** Stage `name` on a fresh state and return the dialogue to show, if any. */
export function stageShot(name, state) {
  const f = state.flags;
  state.wren.x = 640;
  state.wren.targetX = null;
  state.wren.facing = -1;
  switch (name) {
    case 'crate': {
      // Wren has just pried the crate: the key is hers, Brine is mid-squawk.
      f.crateOpen = true;
      f.metBrine = true;
      addItem(state, 'key');
      state.wren.x = 320;
      return { speaker: 'Wren', text: LINES.crateFirst.text };
    }
    case 'lamp': {
      // Oil poured, crank fitted, Wren at the foot of the tower, ready to light.
      f.crateOpen = true;
      f.metBrine = true;
      f.hasKey = true;
      f.doorUnlocked = true;
      f.hasCrank = true;
      f.hasOil = true;
      f.oilPoured = true;
      f.crankAttached = true;
      state.inventory = ['key'];
      state.wren.x = 520;
      state.wren.facing = -1;
      return { speaker: 'Wren', text: LINES.lampReady.text };
    }
    case 'win': {
      // The lamp burns, the beam sweeps, the Meridian steams in.
      f.crateOpen = true;
      f.metBrine = true;
      f.hasKey = true;
      f.doorUnlocked = true;
      f.hasCrank = true;
      f.hasOil = true;
      f.oilPoured = true;
      f.crankAttached = true;
      f.lampLit = true;
      f.won = true;
      state.inventory = ['key'];
      state.litAtMs = performance.now() - 6000;
      state.beamAngle = -0.35;
      state.wren.x = 520;
      state.wren.facing = -1;
      return { speaker: 'Wren', text: LINES.lampLit.text };
    }
    case 'cover':
    default: {
      // The cover: key and oil can in the inventory, Brine remembering the key,
      // Wren on the path with the lighthouse behind her.
      f.crateOpen = true;
      f.metBrine = true;
      addItem(state, 'key');
      addItem(state, 'oil');
      state.wren.x = 600;
      state.wren.facing = -1;
      return { speaker: 'Captain Brine', text: brineLine(state) };
    }
  }
}

/** The opening moment, with no ?shot=: Brine's first squawk. */
export function stageOpening() {
  return INTRO_LINE;
}
