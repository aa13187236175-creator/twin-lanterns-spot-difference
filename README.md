# Twin Lanterns — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/aa13187236175-creator/twin-lanterns-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/aa13187236175-creator/twin-lanterns-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game in three hand-drawn-by-code scenes — Harbor Dawn
(7 differences), Night Market (9) and Observatory Garden (11). Two
near-identical pictures sit side by side; click every spot where they differ
before the lanterns burn down. Found differences are ringed in both pictures,
a counter tracks how many remain, quick finds build a combo, wrong clicks
cost five seconds, and three hints per scene make a lantern glow near a
hidden change. Playable with mouse or keyboard (arrows + Enter, H for a
hint, R to restart, P to pause, M to mute), with synthesized sound effects
and no network requests: every file is under `game/`.

## Play it

Serve the `game/` folder with any static server and open it in a desktop
browser, for example:

```sh
python3 -m http.server --directory game 8080
# then open http://localhost:8080
```

## Hand it in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes the dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game, taken with headless Chrome at the
`?shot=` presets listed in `shots.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=vrfeyenz&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
