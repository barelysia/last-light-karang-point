# LAST LIGHT — Keeper of Karang Point

[![make.fun competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/barelysia/last-light-karang-point/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/barelysia/last-light-karang-point/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original offline coastal point-and-click adventure built for the [make.fun Best Point and Click Game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## Premise

A monsoon squall sweeps over Karang Point as the cargo freighter **SS Merdeka** closes on the outer reef. The lighthouse's Fresnel lamp has gone dark with a charred wick and dry reservoir. You play as **Keeper Bram** — every meaningful action spends precious storm minutes and brings the ship closer to the rocks.

- **Three hand-painted locations:** Explore **Karang Point Cliff & Dock**, step inside the mahogany-and-brass **Harbour Radio & Chart Room**, and climb to the **Lantern Room Gallery** overlooking the storm-tossed freighter.
- **5-step story-driven puzzles:** Follow clues in the Keeper's Logbook and from retired keeper **Pak Darma**, recover the wax-sealed spare wick from the old rowboat, fill your oil can at the fuel drum, study the Reef Tide Chart to tune the vacuum-tube VHF Ch. 16 radio (`156.8 MHz / 245° WSW`) for a decisive order (**Slow to Half-Ahead** vs **Hold Course**), and relight the Fresnel beacon before impact.
- **Memory-driven NPC & hand-painted portraits:** Pak Darma explicitly remembers what you inspected, whether you wasted a match, and which heading order you sent — shown with custom close-up portraits and memory tags in the dialogue box.
- **Full mouse + keyboard feel & procedural coastal audio:** Instant walk-cancel movement, custom contextual maritime verb cursor, keyboard focus navigation (`Tab`, `Enter`/`Space`, `1-3`, `Escape`, `M`), and a 100% offline WebAudio coastal synth.

## Play Locally

Requires Node.js 22.18+ and a desktop browser (zero dependencies, zero network requests):

```bash
node serve.ts
```

Open `http://localhost:8080` in Chrome or any modern desktop browser.

## Build Submission Dossier

```bash
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source Architecture

All game code lives in `game/` as plain ES modules with one clear responsibility per file:

- `game/src/painter-brush.js` — Procedural gouache brush strokes, woven-paper grain, torn storm clouds, ocean swell, ship trajectory, and crash effects.
- `game/src/scene-exterior.js` — Hand-painted Karang Point Cliff & Dock exterior, masonry lighthouse, and volumetric golden beacon.
- `game/src/scene-radio-shack.js` — Interior Harbour Radio & Chart Room with Reef Tide Chart and glowing VHF Ch. 16 vacuum-tube console.
- `game/src/scene-lantern-room.js` — Interior Fresnel Lantern Room Gallery with rain-streaked glass, barometer, and prism burner assembly.
- `game/src/characters.js` — Silhouettes, walk cycle, and hand-painted close-up dialogue portraits for Bram, Pak Darma, Captain Idris, and Kopi.
- `game/src/hotspots.js` — 3-room hotspots, hit detection, keyboard focus rings, and clean diegetic brass markers.
- `game/src/dialogue-memory.js` — Explicit `npcMemory` system, Pak Darma's epilogue recap, and multi-stage inspect lore.
- `game/src/inventory.js` — Illustrated inventory strip (`OIL CAN`, `BRASS MATCHES`, `SPARE WICK`) and item-use state.
- `game/src/cursor.js` — Custom responsive maritime verb cursor with contextual action badge.
- `game/src/puzzles.js` — 5-step story puzzle progression, storm clock, ship physics, Tide Chart calibration, and Harbour Radio choice.
- `game/src/audio.js` — Procedural WebAudio ocean waves, rain, footsteps, foghorn, radio crackle, reef crash, match strike, and fanfare.
- `game/src/endings.js` — Deterministic scoring, rank grades, local best score, and side-panel score receipt.
- `game/src/engine.js` — Main loop, input orchestration, 5-step HUD, portrait dialogue box, and 3-room transitions.
