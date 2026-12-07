# Arunika — The Last Signal

[![Make.fun competition](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Make.fun rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/yutostore-ind/arunika-space-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Make.fun reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/yutostore-ind/arunika-space-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

A space exploration game for [make.fun's bounty](https://make.fun/bounty/best-space-exploration-game-20261204-1200?ref=y9cqn7n6): pilot the survey ship Arunika across a star map, scan planets and stations, manage fuel, and answer the lost colony ship's signal. One game folder of plain static files, no library, no network — open `game/index.html` in desktop Chrome and play.

## The game

Forty years ago the colony ship Nusa vanished in the Arunika Reach. You are the cartographer sent to chart the sector — and find its signal.

- **Fly:** click a planet or station to set a course (the autopilot thrusts, brakes and docks), or thrust by hand with WASD / arrow keys. Thrust and drift are visible: the ship glides, the engine flares while it burns.
- **Fuel is the decision:** every pixel flown costs fuel. A full tour costs about 60 of your 100 — so the route matters. Crack ice on Nusa Biru (+25 fuel), tap the reserve tanks of derelict Sungai Station (+40), or fly home to Vesta Prime for a full refill and repair.
- **Scan:** dock at a site and press Space (or the SCAN button). Each scan logs a discovery — ore, caches, a relay fix — and charts the sector. Hazards bite: Kawah's heat costs 10 hull, Batu Karang's rocks cost 5.
- **Triangulate:** three sites carry relay fixes. At triangulation 3/3 the Arunika Signal unlocks; scan it to complete the survey. The ending rates the survey (S/A/B/C) from chart percentage and time.
- **HUD:** fuel and hull bars, salvage, triangulation 3/3, mission clock, chart %, and a log of everything found.

Seven original sites: Vesta Prime (home station), Nusa Biru (ocean world), Tirta (ice world), Sungai Station (derelict), Kawah (volcanic), Batu Karang (asteroid field), and the Arunika Signal itself. All art is procedural canvas, all sound is WebAudio synth — no image or audio files.

## Files

- `game/index.html` — the page.
- `game/src/config.js` — canvas size, colours, ship tuning.
- `game/src/random.js` — seeded random (mulberry32).
- `game/src/world.js` — the sites, the starfield, the story each scan tells.
- `game/src/state.js` — ship physics, fuel/hull/chart, the log, scanning, winning and losing.
- `game/src/render.js` — everything painted on the canvas.
- `game/src/input.js` — mouse and keyboard.
- `game/src/audio.js` — WebAudio synth: thrust hum, scan ping, discovery chime.
- `game/src/shots.js` — deterministic screenshot staging (`?shot=start|play|scan|end&seed=1`).
- `game/src/main.js` — boot and game loop.

## Verified

- Full playthrough in a real browser (CDP): title → launch → scan Vesta → fly and scan Nusa, Tirta, Batu Karang, Sungai → triangulation 3/3 → scan the signal → **SURVEY COMPLETE**, 0 JavaScript exceptions.
- 4 screenshots are real renders of the game's own code (1280×720 JPEG, 61–71 KiB each).
- `main.ts` run twice produces byte-identical output (game/ + screenshots/ + dossier.json).

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

## Entry

- Proposed repository: `yutostore-ind/arunika-space-game`
- Entry title: "Arunika — The Last Signal: a survey game where fuel is the route"

## License

MIT. See [LICENSE](LICENSE).
