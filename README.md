# Twin Lanterns — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ker692975/makefun-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ker692975/makefun-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A polished, hand-drawn-in-code spot-the-difference game with four unique scenes, built for the make.fun bounty "Make the best spot the difference game".

## The Game

**Twin Lanterns** presents four hand-crafted scenes, each shown as two near-identical pictures side by side. Each scene contains exactly 7 fair, visible differences (28 total):

1. **Harbour at Dawn** — lighthouse, boats, gulls, crates, lanterns on a quay
2. **Night Market Lane** — stalls, awnings, paper lanterns, a cat, hanging signs
3. **Mountain Cabin** — pine trees, snow roof, woodpile, sled, smoke, deer
4. **Greenhouse Garden** — glass panes, potted plants, watering can, butterflies, a bench

All artwork is painted with canvas vector shapes — no image files, no external assets, completely offline.

## How to Play

- **Click** on a difference in either picture: a bright ring marker appears on **both** pictures, counter updates, pleasant chime plays
- **Wrong click**: soft thud, brief X ripple, one strike; 3 strikes in a scene adds 30 seconds to the clock (never a hard fail)
- **Hint button (H key)**: pulses a ring around one unfound difference, limited to 3 hints per scene
- **Magnifier (M key / Loupe button)**: hold M or toggle to zoom a circular lens following the mouse over either picture
- **Keyboard play**: arrow keys move a crosshair over the left picture (mirrored on the right), Enter/Space guesses at the crosshair
- **Scene tabs** at top to switch scenes, per-scene progress kept
- **Running timer** at top-left; finishing all 7 in a scene shows "Scene Complete" banner
- **Finishing all four** shows win overlay with total time, strikes, hints used, plus Play Again
- **Speaker button** toggles mute; all sound is WebAudio oscillators generated at play time

## Running Locally

```bash
# Start the development server
node serve.ts

# Open http://localhost:8080 in your browser
```

Or with a custom port:
```bash
node serve.ts --port 3000
```

## Building for Submission

```bash
# Build the dossier (copies game/ and screenshots/ to output directory)
MAKEFUN_OUTPUT_DIR=out node main.ts
```

This creates `out/dossier.json` with the game package ready for make.fun submission.

## Deliverables

- `game/index.html` — page shell with canvas and HUD
- `game/src/config.js` — canvas size, panel geometry, colours, timing constants
- `game/src/scenes.js` — four scene painters and difference data (centre, radius, kind)
- `game/src/paint.js` — shared drawing helpers (sky gradients, lantern, boat, pine, pot, ring marker, etc.)
- `game/src/state.js` — game state: current scene, found set, strikes, hints, timer, win checks
- `game/src/input.js` — mouse, keyboard crosshair, magnifier, buttons
- `game/src/sound.js` — WebAudio chimes/thuds/fanfare, mute
- `game/src/shots.js` — `?shot=` staging through the game's own rules
- `game/src/main.js` — boot, render loop, HUD updates, overlays
- `screenshots/1-harbour.jpg` — Harbour scene, 3 differences found
- `screenshots/2-market.jpg` — Night Market scene, 2 found, magnifier visible
- `screenshots/3-cabin.jpg` — Mountain Cabin scene, 5 found
- `screenshots/4-win.jpg` — Win overlay after all four scenes complete
- `main.ts` — builds dossier.json with correct caps
- `serve.ts` — static server for game/
- `README.md` — this file
- `LICENSE` — MIT license
- `.makefun/owner.json` — bounty ownership metadata

## Technical Details

- **Canvas**: 1280×720, two 580×580 panels side by side
- **No network requests** — everything runs offline from `game/`
- **No external dependencies** — Node stdlib only for build tools, browser stdlib only for game
- **WebAudio** generated at runtime — no audio files
- **Vector graphics only** — no images, no fonts loaded
- **Deterministic scenes** — seeded random for consistent rendering

## Screenshot Staging

Screenshots are captured via `?shot=` URLs that drive the game through its own code paths:

- `?shot=1-harbour` — Harbour, 3 found, 4 remaining
- `?shot=2-market` — Market, 2 found, magnifier over difference
- `?shot=3-cabin` — Cabin, 5 found, 2 remaining
- `?shot=4-win` — Win overlay, all scenes complete

Capture with headless Chromium at 1280×720, convert to JPEG ~80 quality (<256 KiB each).

---

Built for make.fun bounty **best-spot-the-difference-game-20261215-0400** by **er-kai** (GitHub: **ker692975**)