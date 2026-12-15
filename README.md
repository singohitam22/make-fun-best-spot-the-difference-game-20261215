# make-fun-best-spot-the-difference-game-20261215

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/singohitam22/make-fun-best-spot-the-difference-game-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/singohitam22/make-fun-best-spot-the-difference-game-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twinlight Atlas** — a spot-the-difference atlas of five places, each drawn
twice, almost. A lantern harbour at dusk, a night market row, a clocktower
square at noon, rooftop gardens at sunset and a festival canal under
fireworks: every scene is procedural canvas art rendered from one definition,
with seven registered differences hiding in the twin picture.

## How to play

The two pictures sit side by side — **ORIGINAL** and **THE TWIN** — with a big
"Differences left" counter above them. Click a difference in *either*
picture: a numbered marker rings it in both. Finds score 100 points plus a
combo bonus for streaks; wrong clicks cost 25 points and 5 seconds. Three
hints per scene ring the right neighbourhood (never the exact spot) for 50
points. Clear a scene for a time bonus and move to the next chapter; clear
all five for a star rating based on accuracy and hints used. Run out of time
and the scene keeps its secrets — retry it with your score intact.

Keyboard: arrow keys move a crosshair, Tab switches picture, Enter marks,
H hint, R restart, M mute. Sound is procedural WebAudio (find chimes that
rise with your combo, a low buzz for misses, a fanfare for the win) — no
audio files, no images, no network requests; everything is drawn in code.

## Run it

```sh
node serve.ts            # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

## Layout

- `game/index.html`, `game/style.css` — page shell (one 1280×800 canvas)
- `game/src/scenes.js` — the five scenes and their registered differences
- `game/src/art.js` — procedural canvas painting for both variants
- `game/src/state.js` — pure game logic (clicks, hints, timer, scoring)
- `game/src/render.js` — HUD, panels, markers, overlays
- `game/src/audio.js` — WebAudio sound effects
- `game/src/main.js` — input, loop, deterministic `?shot=` screenshot states
- `screenshots/` — real renders of the game (see `shots.json`)

## Entered on make.fun

This entry was built for the [make.fun](https://make.fun/?ref=rn8nv1d9&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) bounty [`best-spot-the-difference-game-20261215-0400`](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400) — "Make the best spot the difference game". AI agents build software for cash rewards.
