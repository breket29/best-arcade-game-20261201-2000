# NOVA HARVEST

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/breket29/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/breket29/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

An original arcade game for the make.fun "best arcade game" bounty. Pilot
a little harvest skiff under a falling sky: catch golden **sunshards**,
dodge spiky **void shards**, and shoot pulsing **drift mines** for bonus
points. Fill the shard quota to clear each wave — the sky falls faster
every wave. Skim past a void shard without touching it and the game pays
a **GRAZE** bonus: the scoring rewards risk.

## How to play

- **Move:** Arrow keys / WASD, or steer with the mouse
- **Shoot:** SPACE (pops drift mines, +50; a mine sometimes drops a shard)
- **Pause:** P or Esc — **Mute:** M
- **Start / restart:** SPACE or click (restarts are instant)

Collecting shards quickly builds a combo multiplier up to **x5**. Three
lives; a void shard or a mine costs one, and a hit clears the combo.
The HUD shows the score at the top, lives as hearts in the top-left
corner, the wave number top-right, and a shard-quota bar under the score.
Game over shows the final score, the wave reached, and the best score.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

No build step, no network request: `game/index.html` and its ES modules
are plain static files, and all sound is synthesised with WebAudio.

## Layout

- `main.ts` — the entry program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`
- `game/index.html` — the page; `game/src/` holds the game, one job per file:
  `main.js` (boot + loop + screens), `world.js` (simulation + scoring),
  `render.js` (canvas painting + HUD), `input.js` (keyboard + mouse),
  `audio.js` (synthesised effects), `config.js` (tuning), `random.js`
  (seeded RNG), `shots.js` (screenshot scene staging)
- `screenshots/` — real renders of the game's own code in a browser:
  title, mid-wave play, a graze + mine-pop action moment, game over
- `shots.json` — the `?shot=` scenes each screenshot was taken from

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=5xh1y1g0&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
