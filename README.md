# Gobble Run — The Great Turkey Escape — turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/4Quaranz/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/4Quaranz/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

An original turkey escape game that runs offline in a desktop browser from
static files — no network requests, no libraries, no copied art. Tom the
turkey has one job on Thanksgiving morning: do not become dinner. Outrun
the farmer from the farmyard, through the barn and past the lit kitchen
oven, all the way to the forest gate — 1,500 m to freedom.

## How to play

- **Space / ↑ / W / click** — jump
- **↓ / S / hold pointer low** — duck under the hanging knife racks
- **P** — pause, **R** — restart, **M** — mute, **Enter** — start

Jump fences, hay bales, glowing ovens and spinning carving knives. Duck
under the knife racks. Eat corn to pull ahead of the farmer; golden
feathers are worth more. Every hit costs a life and lets the farmer close
in — three hits and he grabs you. Reach the forest gate and Tom is free.

The HUD always shows score, distance to the 1,500 m gate, lives, the
current stage (Farmyard → Barn → Kitchen) and how close the farmer is.
All sound is synthesised with WebAudio — gobbles, jump blips, corn
chimes, impact thuds and an escape fanfare — with no audio files.

## Run it

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080 in desktop Chrome
```

Screenshots are deterministic: `?shot=title|play|caught|escaped&seed=20261128`
stages a real autopilot run and renders one frame. `?selftest=1` plays a
whole game with the autopilot and reports the result into the page.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes `out/game/`, `out/screenshots/` and `out/dossier.json`,
deterministic across runs.

---

<sub>Entered on [make.fun](https://make.fun/?ref=scveefga&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
