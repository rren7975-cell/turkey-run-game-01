# Gobble's Great Escape

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/rren7975-cell/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/rren7975-cell/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A complete, original turkey escape game for the [make.fun turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01).

You are **Giblet the turkey**, and Thanksgiving dinner is in one hour. Waddle out of the
farmyard, through the barn, and across the kitchen — past **Farmer Bram**, who patrols,
chases, searches for you when you slip away, and cuts off the gate when you get close —
while dodging his **carving knives** and the roaring **oven**. Hide in the haystacks, eat
corn to build a combo, and reach the green gate to escape.

## How to play

- **WASD / arrow keys** — waddle
- **Space or mouse click** — dash (toward the click)
- **H near a haystack** — hide (the farmer loses your scent)
- **M** — mute sound
- **Enter** — start · **R** — run again after the end screen

Three stages, rising difficulty: the Farmyard, the Barn, then the Kitchen. The HUD shows
score, combo, lives, stage, time left, and distance to freedom. Get caught by the farmer,
roasted by the oven, or sliced one time too many and the run ends — reach the final gate
and Thanksgiving is cancelled.

## Run it

Serve `game/` with any static server and open `game/index.html` in desktop Chrome.
No build step, no network requests, no assets — all art is drawn in code and all sound
is synthesized live with WebAudio.

```sh
# from the repository root
python3 -m http.server 8080 --directory game
# then open http://localhost:8080 in Chrome
```

## Layout

- `game/index.html` — the page and canvas
- `game/src/main.js` — game loop and screens (title → stage → play → end)
- `game/src/config.js` — tuning and the autumn palette
- `game/src/levels.js` — the three stages: farmyard, barn, kitchen
- `game/src/turkey.js` — the turkey: movement, dash, hiding
- `game/src/farmer.js` — Farmer Bram's AI: patrol, chase, search, corner
- `game/src/hazards.js` — the oven and the carving knives
- `game/src/scoring.js` — score, combo and stage bonuses
- `game/src/render.js` — all canvas art, drawn in code
- `game/src/hud.js` — HUD and title / stage / end screens
- `game/src/audio.js` — synthesized WebAudio sounds
- `main.ts` — the make.fun entry program (copies `game/` + `screenshots/` to `/output`, writes `dossier.json`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).
