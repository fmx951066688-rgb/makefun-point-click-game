// The Gull Rock Light — the hotspots: what each one does when Wren reaches it.
// An action returns effects, small plain objects main.js applies in order:
//   { type: 'say', speaker, text }  show a dialogue line
//   { type: 'item', id }            put an item in the inventory
//   { type: 'use', id }             take an item out of the inventory (used up)
//   { type: 'sound', name }        play a synthesized sound
//   { type: 'win' }                the lamp is lit: the game is won
// The puzzle is a chain, not a pile: the key opens the door, the door hides the
// crank, the barrel fills the can, and the lamp needs oil, then the crank, then
// a light — each step follows from the story, not from trying everything.

import { HOTSPOTS } from './config.js';
import { addItem, hasItem } from './state.js';
import { LINES, brineLine } from './dialogue.js';

/** The hotspot whose shape holds logical point (x, y), or null. */
export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    const s = spot.shape;
    if ('r' in s) {
      const dx = x - s.cx;
      const dy = y - s.cy;
      if (dx * dx + dy * dy <= s.r * s.r) return spot;
    } else if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) {
      return spot;
    }
  }
  return null;
}

/** The hotspot nearest to Wren, for the keyboard. */
export function nearestHotspot(state) {
  let best = null;
  let bestDistance = Infinity;
  for (const spot of HOTSPOTS) {
    const centre = 'r' in spot.shape ? spot.shape.cx : spot.shape.x + spot.shape.w / 2;
    const distance = Math.abs(centre - state.wren.x);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = spot;
    }
  }
  return best;
}

function say(line) {
  return [{ type: 'say', speaker: line.speaker, text: line.text }];
}

function talkToBrine(state) {
  state.flags.metBrine = true;
  return [...say({ speaker: 'Captain Brine', text: brineLine(state) }), { type: 'sound', name: 'squawk' }];
}

function openCrate(state) {
  if (!state.flags.crateOpen) {
    state.flags.crateOpen = true;
    addItem(state, 'key');
    return [
      ...say(LINES.crateFirst),
      { type: 'item', id: 'key' },
      { type: 'sound', name: 'pickup' },
    ];
  }
  return say(LINES.crateEmpty);
}

function useDoor(state) {
  const f = state.flags;
  if (!f.doorUnlocked) {
    if (hasItem(state, 'key') || state.selected === 'key') {
      f.doorUnlocked = true;
      return [...say(LINES.doorUnlock), { type: 'sound', name: 'unlock' }];
    }
    return say(LINES.doorLocked);
  }
  if (!f.hasCrank) {
    addItem(state, 'crank');
    return [...say(LINES.doorOpen), { type: 'item', id: 'crank' }, { type: 'sound', name: 'pickup' }];
  }
  return say({ speaker: 'Wren', text: 'The lamp room waits above. Oil, crank, light — in that order.' });
}

function useBarrel(state) {
  if (!state.flags.hasOil) {
    addItem(state, 'oil');
    return [...say(LINES.barrelFirst), { type: 'item', id: 'oil' }, { type: 'sound', name: 'pickup' }];
  }
  return say(LINES.barrelEmpty);
}

function useTelescope(state) {
  state.flags.lookedScope = true;
  return say(state.flags.lampLit ? LINES.scopeLit : LINES.scopeFirst);
}

function useLamp(state) {
  const f = state.flags;
  if (f.lampLit) return say({ speaker: 'Wren', text: 'She burns bright and steady. Gull Rock is awake.' });
  // An inventory item in hand is used on the lamp first.
  if (state.selected === 'oil' && !f.oilPoured) {
    f.oilPoured = true;
    return [...say(LINES.lampOil), { type: 'use', id: 'oil' }, { type: 'sound', name: 'pour' }];
  }
  if (state.selected === 'crank' && f.oilPoured && !f.crankAttached) {
    f.crankAttached = true;
    return [...say(LINES.lampCrank), { type: 'use', id: 'crank' }, { type: 'sound', name: 'clunk' }];
  }
  if (state.selected !== null) return say(LINES.wrongItem);
  // No item in hand: the lamp takes what it needs, in story order.
  if (!f.oilPoured) {
    if (hasItem(state, 'oil')) {
      f.oilPoured = true;
      return [...say(LINES.lampOil), { type: 'use', id: 'oil' }, { type: 'sound', name: 'pour' }];
    }
    return say(LINES.lampDry);
  }
  if (!f.crankAttached) {
    if (hasItem(state, 'crank')) {
      f.crankAttached = true;
      return [...say(LINES.lampCrank), { type: 'use', id: 'crank' }, { type: 'sound', name: 'clunk' }];
    }
    return say(LINES.lampNeedsCrank);
  }
  f.lampLit = true;
  state.litAtMs = performance.now();
  return [...say(LINES.lampLit), { type: 'sound', name: 'fanfare' }, { type: 'win' }];
}

const ACTIONS = {
  brine: talkToBrine,
  crate: openCrate,
  door: useDoor,
  barrel: useBarrel,
  telescope: useTelescope,
  lamp: useLamp,
};

/** Run a hotspot's action and return its effects. */
export function actOnHotspot(state, id) {
  const action = ACTIONS[id];
  if (!action) return [];
  return action(state);
}
