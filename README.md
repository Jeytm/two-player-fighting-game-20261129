# Ember Clash — a two-player fighting game

[![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Jeytm/two-player-fighting-game-20261129/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Jeytm/two-player-fighting-game-20261129/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

**Ember Clash** is an original two-player fighting game for the [make.fun bounty](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200): Kira, the Ember Blade, versus Bram, the Storm Brawler, on one screen, one keyboard, no mercy. First to win 2 rounds takes the match.

## Play it

Open `game/index.html` in a desktop browser (or serve `game/` with any static server, e.g. `node serve.ts` → http://localhost:8080). No network, no build step, no assets to download — everything is plain files under `game/`.

## How to play

- **Goal:** drain the other fighter's health bar before the 60-second timer ends. A draw replays the round.
- **Player 1 — Kira (left):** A/D move · W jump · S block · F jab (range 78) · G heavy slash (range 104) · H low sweep (range 118, trips) · J special — Ember Wave fireball, full-screen, costs 50 meter.
- **Player 2 — Bram (right):** Arrow keys move / jump / block · , jab · . heavy · / low sweep · Right Shift special — Storm Bolt.
- **Air attack:** press jab while jumping. Blocking stops mid and high hits; a low sweep beats a standing block — jump it. Hits build meter and combos. Click a fighter to taunt (the crowd cheers). Mouse drives the menus, fighter-card side swap, pause and rematch. M mutes, Esc pauses.

## What makes it a fighting game

- **Moves with distinct reach and recovery:** jab is fast and short, heavy is slow and far with big knockback, sweep is the longest reach but trips low, specials are full-screen projectiles that cost meter.
- **Feel:** hit-stop freezes the action on every landed hit, hits spark, blocks shimmer, damage numbers float, and the screen shakes on heavy hits.
- **Depth:** blocking (with chip damage), meter management, combos, knockdowns, a 60-second timer, best-of-3 rounds, and a real match-up — Kira is faster, Bram hits 12% harder.
- **Look:** original characters with distinct silhouettes (slim swordfighter with cape and ponytail vs. bulky brawler with gauntlets and mohawk), a dusk arena with a crowd, torches and a low sun, and synthesized WebAudio sound effects (no audio files).

## Layout

- `game/` — the playable game (static files): `index.html` plus `src/` modules, one job each: `config.js` (move table), `fighters.js` (the two characters), `input.js` (keyboard + mouse), `physics.js` (movement), `combat.js` (hits, rounds, timer), `particles.js` (sparks, damage numbers), `audio.js` (synth SFX), `render.js` (all drawing), `shots.js` (deterministic screenshot staging), `main.js` (state machine + loop).
- `screenshots/` — 4 real renders of the game's own code in a browser: title screen, mid-fight, special-vs-special clash, and the K.O. finish.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `shots.json` — the `?shot=` scenes used to take the screenshots.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Screenshots

![Title screen](screenshots/1-title.png)
![Mid-fight](screenshots/2-fight.png)
![Special clash](screenshots/3-clash.png)
![K.O. finish](screenshots/4-ko.png)

## License

MIT — see `LICENSE`.
