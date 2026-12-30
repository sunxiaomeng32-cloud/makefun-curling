# makefun-curling

[![make.fun](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/sunxiaomeng32-cloud/makefun-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/sunxiaomeng32-cloud/makefun-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)

Sheep Curling — Meadow Ice Club. A complete top-down curling match: red vs blue sheep,
8 stones per end, 4 ends, hammer (last stone), hog/back-line removal, elastic take-outs,
curl with ← →, and sweeping (hold SPACE or the Sweep button) that visibly bends the line
and leaves a golden brush trail. Scoreboard shows end, score and hammer at all times.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: copies game/ + screenshots/, writes dossier.json
```
