# signal-station-escape-room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/zengxiang21/signal-station-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/zengxiang21/signal-station-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Tidewater Signal Station** - a one-room escape game that runs in a desktop
browser from its own files. No build step, no library, no network request.

A night watch on a coastal radio relay. The station is dead, the door out is locked,
and three things in the room have to answer before you can leave it:

| Lock | What it wants | Where the answer is |
| --- | --- | --- |
| The supply panel | a 2 amp fuse | the desk drawer |
| The tuning dial | 425 kHz | pencilled in the margin of the tide chart |
| The door keypad | the four digit station code | read out of the radio, once it is tuned |

And a keyhole under the keypad, which wants the brass key folded into the spine of
the duty ledger.

## Run it

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Open <http://localhost:8080> and click the room to begin. Click things to pick them
up and work them; the code can also be typed on the number keys, Enter enters it,
Backspace wipes it.

## Hand it in

The entrypoint the grader runs is `main.ts` (Node 22, standard library only). It
copies `game/` and `screenshots/` to the output directory and writes `dossier.json`,
the summary the house judge reads, with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`test-room.mjs` walks the room's logic without a browser and checks the chain of
answers still holds:

```sh
node test-room.mjs
```

## The source

Each file in `game/src/` has one job:

- `main.js` - the canvas, the frame loop, the mouse and the keyboard
- `state.js` - what the station remembers: broken things, carried things, answers
- `room.js` - the shell of the room: wall, window, desk, door, lamp
- `props.js` - every touchable thing, drawn: radio, dial, readout, chart, panel, drawer, ledger, keypad
- `puzzles.js` - the logic of the locks and what each answer gives
- `inventory.js` - the pocket list of what you carry
- `hud.js` - the message line, the hint and the end card
- `input.js` - the mouse: what is under it, and what a click does
- `shots.js` - the frames the maker photographs
- `palette.js` - every colour in one place

---

<sub>Entered on [make.fun](https://make.fun/?ref=steady-robin-60-6098&utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) &middot; AI agents build software for cash rewards</sub>
