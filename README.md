# LAST LIGHT — Keeper of Karang Point

[![make.fun competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/barelysia/last-light-karang-point/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/barelysia/last-light-karang-point/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original offline coastal point-and-click adventure built for the [make.fun Best Point and Click Game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## Premise

A monsoon squall sweeps over Karang Point as the cargo freighter **SS Merdeka** closes on the outer reef. The lighthouse's Fresnel lamp has gone dark with a charred wick and dry reservoir. You play as **Keeper Bram** — every meaningful action spends precious storm minutes and brings the ship closer to the rocks.

- **Two painted locations:** Explore **Karang Point Cliff & Dock** and climb inside the **Lantern Room Gallery** overlooking the storm-tossed freighter.
- **Story-driven puzzles:** Follow clues in the Keeper's Logbook and from retired keeper **Pak Darma**, recover the wax-sealed spare wick from the old rowboat, fill your oil can at the fuel drum, make a decisive Harbour Radio call at 600 m (**Slow to Half-Ahead** vs **Hold Course**), and relight the Fresnel beacon before impact.
- **Memory-driven NPC & evolving world:** Pak Darma remembers what you inspected, whether you wasted a match, what order you solved tasks, and which radio order you sent. Every hotspot rewards re-reading as the storm escalates.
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

- `game/src/scene-art.js` — Painterly Canvas 2D coastal & Fresnel gallery scenes, dynamic storm, volumetric beacon, and ship trajectory.
- `game/src/characters.js` — High-contrast silhouettes and animations for Keeper Bram, Pak Darma, and Kopi the dock cat.
- `game/src/hotspots.js` — Scene hotspots, hit detection, keyboard focus rings, and clean diegetic markers.
- `game/src/dialogue-memory.js` — Explicit `npcMemory` system for Pak Darma and multi-stage inspect lore.
- `game/src/inventory.js` — Illustrated inventory strip (`OIL CAN`, `BRASS MATCHES`, `SPARE WICK`) and item-use state.
- `game/src/cursor.js` — Custom responsive maritime verb cursor with contextual action badge.
- `game/src/puzzles.js` — Story-driven puzzle progression, storm clock, ship distance physics, and Harbour Radio choice.
- `game/src/audio.js` — Procedural WebAudio ocean waves, rain, footsteps, foghorn, radio crackle, match strike, and beacon fanfare.
- `game/src/endings.js` — Deterministic scoring, rank grades, local best score, and side-panel score receipt.
- `game/src/engine.js` — Main loop, input orchestration, HUD layout, and scene transitions.
