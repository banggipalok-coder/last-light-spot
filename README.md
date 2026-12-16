# Last Light Harbor — 30 scenes, 228 differences, one sinking sun

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/banggipalok-coder/last-light-spot/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/banggipalok-coder/last-light-spot/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Entry for the make.fun bounty **"Make the best spot the difference game"**.

## The sun law

Two painted pictures sit side by side. Tap a spot on **either** picture where
they differ. Every **wrong tap drops the sun one step**: the sky slides from
morning blue to gold to purple, the big sun sinks toward the horizon, and the
harbor lamps switch on. Every **difference you find holds the light**,
pushing the sun back half a step. Find them all before full sunset — or the
lamps win and the scene ends.

The consequence is readable in a single still frame: sun height, sky colour,
and lit lamps all show exactly how much light you have left.

## What's inside

- **30 hand-authored scenes** — harbors, markets, parks, stations,
  lighthouses, festivals, gardens, docks, old towns, farms, beaches and
  mountain lakes — with **228 differences** (7–8 per scene).
- Differences are **big and bold**: objects vanish, appear, change to a
  contrasting colour, jump to a new spot, or swap into a different object.
  No squinting at pixels.
- Every scene is **painted procedurally on canvas**: gradient skies, a
  glittering sun path on the water, layered silhouettes, soft shadows and
  a vignette. No image files, no network — fully offline.
- Big **"N LEFT" counter** and progress bar, sun meter, timer, score,
  3 hints per scene, 1–3 stars per scene, a 30-scene select grid, win and
  sunset screens.
- **Keyboard + mouse**: arrows move the ring, Enter taps, Tab switches
  picture, H asks for a hint. Synthesized WebAudio sounds (find chime,
  wrong-tap thud, win fanfare) — no audio files.

## How to play

Open `game/index.html` in a desktop browser (or serve the folder). Pick a
scene, compare the two pictures, and tap each difference on either side.
Careful taps keep the sun up; wild guessing sets it.

## Build & test

- `node main.ts` — builds `dossier.json` (set `MAKEFUN_OUTPUT_DIR` locally).
- `node test.ts` — headless-Chromium logic tests: all 228 differences
  reachable and unambiguous, sun-law transitions, hints, win/lose.
- `node shots.ts` — re-renders the four screenshots from the game itself.

## License

MIT — see [LICENSE](LICENSE).
