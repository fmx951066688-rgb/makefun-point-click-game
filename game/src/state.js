// The Gull Rock Light — game state: one plain object, made fresh by createState,
// so a new game (and every screenshot preset) starts from exactly the same place.

import { GROUND_Y } from './config.js';

/** A fresh game: Wren on the path, the lamp dark, the ship still out at sea. */
export function createState() {
  return {
    /** Seconds since the game (re)started, for animation only. */
    time: 0,
    /** Milliseconds on the clock when this game started. */
    startedAtMs: 0,
    /** Player clicks so far, shown on the win panel. */
    clicks: 0,
    /** Milliseconds on the clock when the lamp was lit. */
    litAtMs: 0,
    /** Wren, the keeper: her walk target, her facing and her walk bob. */
    wren: { x: 640, y: GROUND_Y, targetX: null, facing: -1, walking: false, bob: 0 },
    /** The story's memory: what the player has done, in the order it happened. */
    flags: {
      metBrine: false,
      crateOpen: false,
      hasKey: false,
      doorUnlocked: false,
      hasCrank: false,
      hasOil: false,
      oilPoured: false,
      crankAttached: false,
      lampLit: false,
      lookedScope: false,
      won: false,
    },
    /** The inventory strip, in the order items were found. */
    inventory: [],
    /** The inventory item the player has picked up to use, or null. */
    selected: null,
    /** The dialogue line on screen: { speaker, text } or null. */
    dialogue: null,
    /** The hotspot Wren is walking to use, or null. */
    pendingAction: null,
    /** The lamp beam's sweep angle, once lit. */
    beamAngle: -0.5,
    /** Gulls, waves and stars run on a seeded clock so a scene always looks alike. */
    seed: 20261206,
  };
}

/** Does the inventory hold `id`? */
export function hasItem(state, id) {
  return state.inventory.includes(id);
}

/** Put `id` in the inventory, once, and remember it in the flags. */
export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  if (id === 'key') state.flags.hasKey = true;
  if (id === 'crank') state.flags.hasCrank = true;
  if (id === 'oil') state.flags.hasOil = true;
}

/** Take `id` out of the inventory (it was used up). */
export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selected === id) state.selected = null;
}
