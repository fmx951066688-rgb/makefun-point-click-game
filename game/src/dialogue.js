// The Gull Rock Light — every word in the game. Captain Brine remembers what the
// player has done and answers differently each time; Wren thinks aloud when a
// hotspot has nothing new to say. Nothing here is copied from anywhere: the
// keeper, the gull and the ship are this game's own.

/**
 * What Captain Brine says when talked to. He remembers: the line depends on how
 * far the player has got, newest progress first.
 */
export function brineLine(state) {
  const f = state.flags;
  if (f.lampLit) return 'Best keeper on the coast, squawk! The Meridian will see us from ten miles out.';
  if (f.oilPoured && f.crankAttached) return 'Oil in, crank on! Up to the lamp, Wren — light her before the tide turns.';
  if (f.oilPoured) return 'Oil poured, squawk! But the lens still sleeps. The crank, Wren — the crank!';
  if (f.hasCrank) return 'Crank in hand! Now oil — the barrel by the jetty still holds a swallow or two.';
  if (f.doorUnlocked) return 'The door stands open! The crank handle hangs on its hook, just inside.';
  if (f.hasKey) return 'A key! The lamp-room door, then. The crank handle hangs inside — I saw the old keeper stash it there.';
  return "Squawk! The lamp's dark, keeper! The Meridian comes tonight, and she'll find rocks instead of light!";
}

/** Wren's opening thought, spoken as the game begins. */
export const INTRO_LINE = {
  speaker: 'Captain Brine',
  text: "Squawk! The lamp's dark, keeper! The Meridian comes tonight, and she'll find rocks instead of light!",
};

/** One-off lines for each hotspot, keyed by what has already happened. */
export const LINES = {
  crateFirst: {
    speaker: 'Wren',
    text: 'The supply crate… something brass glints under the straw. A key!',
  },
  crateEmpty: {
    speaker: 'Wren',
    text: 'Empty now, but for straw and the smell of tar. The key did its job.',
  },
  crateLocked: {
    speaker: 'Wren',
    text: 'The crate lid is nailed shut. A good pry with the crowbar… no, just my hands. There!',
  },
  doorLocked: {
    speaker: 'Wren',
    text: 'Locked tight. The brass key must be around here somewhere — Brine would know.',
  },
  doorUnlock: {
    speaker: 'Wren',
    text: 'The key turns! Inside, a crank handle hangs on its hook, waiting all these years.',
  },
  doorOpen: {
    speaker: 'Wren',
    text: 'The crank handle! It fits the lamp housing like it was made for it.',
  },
  barrelFirst: {
    speaker: 'Wren',
    text: 'I fill the oil can from the barrel. Careful — not a drop to waste.',
  },
  barrelEmpty: {
    speaker: 'Wren',
    text: 'The barrel gurgles, nearly empty now. Just enough was in it. Just enough.',
  },
  scopeFirst: {
    speaker: 'Wren',
    text: 'Through the glass: the Meridian, out on the dark water, waiting for our light.',
  },
  scopeLit: {
    speaker: 'Wren',
    text: 'Through the glass: the Meridian turns toward the beam! She sees us!',
  },
  lampDry: {
    speaker: 'Wren',
    text: 'The lamp is dry as a bone. No oil, no light — and the ship is coming.',
  },
  lampOil: {
    speaker: 'Wren',
    text: 'Oil poured. The wick drinks it up, dark and slow.',
  },
  lampCrank: {
    speaker: 'Wren',
    text: 'Crank fitted. One good wind and the great lens will turn.',
  },
  lampReady: {
    speaker: 'Wren',
    text: "Everything's ready — oil in, crank wound. Now… light!",
  },
  lampNeedsCrank: {
    speaker: 'Wren',
    text: "Oil's in. But the lens won't turn without its crank — it hangs by the lamp-room door.",
  },
  lampLit: {
    speaker: 'Wren',
    text: 'She burns! Gull Rock shines again — the Meridian is safe!',
  },
  wrongItem: {
    speaker: 'Wren',
    text: "That won't help here. Think, Wren — what does this need?",
  },
  walkOnly: {
    speaker: 'Wren',
    text: 'The path is worn smooth by a hundred keepers before me.',
  },
};
