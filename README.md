# emberfall-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/KyoruuR/emberfall-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/KyoruuR/emberfall-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Emberfall Duel** — an original lane-duel card game against the Ashen Court. Claim three
lanes with creatures and spells from four suits (◆ Ember, ● Tide, ▲ Thorn, ✦ Star — told apart
by colour and shape), kindle **Resonance** (+1 attack when two kin share the board), hide
behind Guards, strike through open lanes, and burn the Court's 20 life to ash before yours
falls. Three difficulties, a readable heuristic AI that telegraphs its plan in the log,
keyboard + mouse play, synthesized WebAudio sound, and ember particles — static files, no
build step, no network.

- Click a card (or press `1`–`7`), then click a glowing lane (or `Q`/`W`/`E`)
- `Space` ends the turn and your lanes attack · `R` new duel · `M` mute
- Keywords: Swift, Guard, Drain, Thorns, draw/mend on play; spells blast, buff, and twist fate

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Hand-in (program/v1): `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/`
and `screenshots/` to `out/` and writes `out/dossier.json`.

Source layout: `game/src/config.js` (suits + 20-card pool), `engine.js` (decks, Ember,
Resonance, combat), `ai.js` (the Ashen Court), `art.js` (original SVG card art),
`audio.js` (WebAudio synth), `shots.js` (deterministic screenshot scenes), `main.js`
(table UI, animation, input).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
