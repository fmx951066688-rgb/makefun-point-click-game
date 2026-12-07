[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/fmx951066688-rgb/makefun-point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/fmx951066688-rgb/makefun-point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Gull Rock Light

A point-and-click adventure game, built for the [make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

You are **Wren**, apprentice keeper of the Gull Rock Lighthouse. Tonight the supply ship *Meridian* is due — but the great lamp is dark. The oil ran out, the crank handle is missing, and the old seagull **Captain Brine** won't stop squawking about it.

Relight the lamp before the ship reaches the rocks:

1. Talk to Captain Brine — he remembers everything you do, and his advice changes as you make progress.
2. Pry open the supply crate and find the brass key.
3. Unlock the lamp-room door and take the crank handle hanging inside.
4. Fill the oil can at the barrel.
5. Pour the oil, fit the crank, and light the great lamp.

## How to play

- **Click the ground** — Wren walks there.
- **Click a glowing hotspot** — Wren walks over and uses it. Hover any hotspot to see what it is.
- **Click an inventory item** — hold it, then click where it belongs (or just click the lamp and let Wren figure it out).
- **Enter** — use the nearest hotspot. **M** — mute the sound. **Esc** — put an item down.

Everything is drawn in code on a canvas — the dusk sky, the sea, the lighthouse, Wren and Brine — and every sound is synthesized with WebAudio. No image, font or sound files, no network requests, no libraries.

## Run it

Serve `game/` from any static server and open `index.html` in a desktop browser:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Screenshot scenes are staged with `?shot=cover|crate|lamp|win`.

## Handing in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `game/index.html` — the page: canvas, dialogue box, inventory strip, win panel
- `game/styles.css` — the page's styles
- `game/src/main.js` — the loop, the input, cause and effect
- `game/src/config.js` — the stage, the palette, the items, the hotspots
- `game/src/state.js` — the game state and the inventory
- `game/src/dialogue.js` — every word, including Brine's memory
- `game/src/hotspots.js` — what each hotspot does (the puzzle chain)
- `game/src/scene.js` — the painted scene
- `game/src/character.js` — Wren, walking
- `game/src/ui.js` — the dialogue box, the inventory strip, the win panel
- `game/src/audio.js` — synthesized sounds
- `game/src/shots.js` — the `?shot=` screenshot scenes
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — real renders of the game running in a browser
