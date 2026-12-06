# THE LAST HOUR

[![make.fun](https://make.fun/badge/competition/best-space-exploration-game-20261204-1200)](https://make.fun/competitions/best-space-exploration-game-20261204-1200)
[![make.fun](https://make.fun/badge/entry/the-last-hour)](https://make.fun/competitions/best-space-exploration-game-20261204-1200)
[![make.fun](https://make.fun/badge/valid/the-last-hour)](https://make.fun/competitions/best-space-exploration-game-20261204-1200)

Captain Juno Reyes flies SV PENDULUM, carrying the Heart of Hours —
a chronometer with three gears — across the Twelve Hours to MIDNIGHT,
the last hour, to rewind the dying day before THE UNWINDING unravels
time itself. The map IS a clock: a giant brass dial, hour-worlds at
its hour marks, a great hand sweeping as the sols pass, gears turning
behind the face, and the Unwinding fraying the dial's edge where
SOLSTICE's hour already stands empty.

## Run

```sh
node serve.ts
```

Then open http://localhost:8080/game/index.html in desktop Chrome.

## Play

- **WASD / arrows** — thrust the ship with drift.
- **1–9, 0** — select a world in route order.
- **ENTER** — fly the priced leg to the selected world.
- **SPACE** — scan at VESPER: finds the time-lane (−4 FUEL/leg).
- **E** — wind a dial gear at VESPER (all 3 wound pays a contract).
- **R** — dive at NADIR: recover the Balance Wheel (GEARS 2/3).
- **G** — ride the Unwinding to the selected world: 0 FUEL, WIND −19, HULL −8.
- **ESC** — back to the map.

Win: reach MIDNIGHT with GEARS 3/3 (ESCAPEMENT at VESPER, BALANCE
WHEEL at NADIR, MAINSPRING at EQUINOX) and rewind the day.

## The route

Ten priced legs, 119 FUEL vs a 58 tank; the VESPER time-lane cuts 4
off every leg (79 adjusted — still over the tank, which is the whole
decision). FUEL 43 — VESPER or NOCTURNE, NOT BOTH:
VESPER 15 + NOCTURNE 16 + MIDNIGHT 22 = 53 > FUEL 43.
Deadline: rewind due SOL 22.

## Screenshots

Four frames, one state played forward (FUEL 43 → 32 → 23 → 5):
1. Cover — the great dial, the dilemma, the Unwinding at the edge.
2. VESPER scan — time-lane found, route re-priced.
3. NADIR gear-dive — inside the clockwork, 36 gears deep.
4. MIDNIGHT arrival — the Heart whole, 15 bells rung.

Made for the [make.fun best space exploration game bounty](https://make.fun/competitions/best-space-exploration-game-20261204-1200).
