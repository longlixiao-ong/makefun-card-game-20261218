# Aetherbound

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/longlixiao-ong/makefun-card-game-20261218/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/longlixiao-ong/makefun-card-game-20261218/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

A deckbuilding card battler that runs in the browser from plain static files — no build step, no network requests, no external assets.

## The game

Climb an endless spire one foe at a time. Each turn you draw 5 cards and spend 3 energy; the banner above the enemy shows its exact intent, so every block, hex and combo is a deliberate choice.

- **Combo chains** — every card played in a turn raises your combo, and attack cards hit harder the deeper the chain goes.
- **Status play** — Vulnerable, Weak, Burn and Strength interact across turns.
- **Deckbuilding** — draft 1 of 3 cards after every victory (or skip to heal); commons, uncommons and rares across attack / skill / power kinds.
- **Endless waves** — foes scale up, every 5th wave is a boss, three difficulties (Story / Normal / Nightmare).
- **Feel** — synthesized WebAudio sound effects, floating damage numbers, screen shake, deal-in animations, pause / restart / deck viewer.
- **Controls** — mouse and touch, plus keyboard: `1`–`9` play a card, `E` ends the turn, `Esc` pauses.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve the `game/` folder with any static HTTP server.

## Layout

- `game/index.html` — page structure and screens
- `game/style.css` — the dusk-spire look, rarity card frames
- `game/src/cards.js` — card library, enemies, reward rolls
- `game/src/engine.js` — combat rules and run state (no DOM)
- `game/src/render.js` — DOM rendering of battles, rewards, deck
- `game/src/audio.js` — WebAudio-synthesized sound effects
- `game/src/main.js` — input, screen flow, screenshot scenes (`?shot=battle|menu|reward|over`)
- `main.ts` — hand-in program: copies `game/` + `screenshots/` out and writes the dossier
- `screenshots/` — real renders of the game

## License

MIT — see [LICENSE](LICENSE).
