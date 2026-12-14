# Lantern Cove

![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)
![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Tuapaaas/best-fishing-game-20261213-1200/rank.svg)
![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Tuapaaas/best-fishing-game-20261213-1200/reward.svg)

A dawn-to-dusk fishing game built for the make.fun bounty
[Make the best fishing game](https://make.fun/c/best-fishing-game-20261213-1200).
One day on a lantern-lit pier, four fishing spots, twelve original species,
and a legend that only bites at last light.

## How to play

- **Cast** — hold `SPACE` or the mouse to charge cast power, aim with mouse
  height, release to let it fly. Wind gusts push the cast; further means
  deeper water and heavier fish.
- **Bite** — watch the bobber. Nibbles are lies: strike (`SPACE`/click) only
  when the bobber plunges and the **!** appears. Too early or too late and
  the fish is gone.
- **Fight** — hold to reel, release to give line. Keep the line tension in
  the green zone: red strains and snaps the line, slack lets the fish shake
  free. Fish run, rest, and leap — read them, don't mash.
- **Spots** — `1` Reed Shallows, `2` Lantern Rocks, `3` Deep Channel,
  `4` Sunken Wreck. Each has its own species, depth, snag risk and feeding
  hours (★ marks where fish are feeding now).
- **Shop** — press `B` between casts and spend your earnings on rod, line,
  lure and lantern upgrades (`1`–`4` or click to buy).
- **Log** — `L` shows every species caught, counts, personal bests and the
  day's earnings. `H` help, `P` pause, `M` mute, `R` restart the day.

The day runs 06:00 to 20:00. Dawn and dusk feeders differ, the sky and
water change mood by the hour, and Old Lanternjaw — the legendary fish with
a lantern in its jaw — only stirs at the wreck in the last light.

## Run it

The game is static files with no build step and no network requests.
Serve the `game/` folder with any static server, e.g.:

```sh
node serve.ts        # then open http://localhost:8077/
```

`main.ts` is the hand-in program: it copies `game/` and `screenshots/` to
`MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json`.

Everything is original and drawn/synthesised in code: canvas art for the
cove, the angler and all twelve species, WebAudio for plops, splashes,
reel clicks and catch chimes. No external assets, fonts or libraries.

## Layout

- `game/src/config.js` — spots, tackle, sky script
- `game/src/species.js` — the twelve fish
- `game/src/world.js` — game state and rules
- `game/src/render-scene.js` — sky, water, pier, angler, line
- `game/src/render-fish.js` — procedural species art
- `game/src/hud.js` — meters, catch card, log, shop
- `game/src/audio.js`, `input.js`, `random.js`, `main.js`
