# Cinder Quay Grand Prix

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/nyaa-desu/makefun-racing-game-20261202/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/nyaa-desu/makefun-racing-game-20261202/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

**CINDER QUAY GRAND PRIX: drift the neon harbour circuit at dusk — 3 tracks, 6 rivals, 3 laps, 8 nitro pads, 12 feats**

A fast arcade racer set on a neon harbour at dusk. You are the Quay Kid in the
ember-orange Comet GT, car #7, starting last on a seven-car grid. Drift the
hairpins, fire nitro on the straights, and take the championship across three
tracks: Harbour Loop, Lantern Straight and Ember Hairpin.

## The field

- **Vex Marlowe** — dives inside at every hairpin, brakes last
- **Kira Solano** — never drifts, never misses an apex
- **Bram Okafor** — saves nitro for the long straight, then vanishes
- **Juno Park** — bumps first, apologises never
- **Dax Rinaldi** — steady in the wet, quick when it counts
- **Mira Castellan** — rookie, erratic, faster than she should be

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open
http://localhost:8080). No network, no build step, no install.

- **↑ / W** accelerate · **↓ / S** brake · **← → / A D** steer
- **Shift** drift · **Space** nitro · **P** pause
- **1 / 2 / 3** pick a track on the title screen, **Enter** to race
- Click a track card to select it; click again (or press Enter) to race it

Three laps, live standings with gaps, lap times and best lap, nitro pads on the
road, a race log, twelve feats, and a 25-18-15-12-10-8-6 championship across
the three tracks.

## Layout

- `game/` — the playable game as static files (`index.html` + `src/*.js`)
- `screenshots/` — four real renders of the game (cover: the final-lap duel)
- `main.ts` — the entry program (Node 22): copies `game/` and `screenshots/`
  to `/output` and writes `dossier.json` with `vendor/makefun-game.ts`
- `vendor/makefun-game.ts` — make.fun's dossier library, unchanged from the kit

## Screenshots

The four screenshots are real renders of the game running in a desktop browser,
staged with `?shot=` (`title`, `race`, `climax`, `end`) from a fixed seed:

1. `1-climax.jpg` — the cover: final lap, P2, 12 m behind the leader, nitro firing
2. `2-title.jpg` — the title screen with track cards, rivals and championship
3. `3-race.jpg` — mid-race on Lantern Straight, lap 2 of 3
4. `4-end.jpg` — the results screen: standings, lap times, feats, championship

## License

MIT — see [LICENSE](LICENSE).
