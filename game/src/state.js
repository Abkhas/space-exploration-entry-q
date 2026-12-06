// state.js — THE LAST HOUR: one state, played forward.
// Captain Juno Reyes flies SV PENDULUM, carrying the HEART OF HOURS —
// a chronometer with three gears — across the Twelve Hours to MIDNIGHT,
// the last hour, to rewind the dying day before THE UNWINDING unravels
// time itself. The numbers deliberately diverge from Leviathan
// (49/60, 52 > 49, SOL 20, 34/48, 11/30) and Lighthouse (57/70,
// 62 > 57, SOL 24, 29/52, 8/24): fuel 43/58, dilemma 53 > 43,
// deadline SOL 22, ledger SITES 23/47, CONTRACTS 6/19, plus the
// clock's own resources WIND / GEARS / BELLS.

export const GAME = {
  title: 'THE LAST HOUR',
  captain: 'Captain Juno Reyes',
  ship: 'SV PENDULUM',
  relic: 'the Heart of Hours',
  front: 'THE UNWINDING',
  reach: 'the Twelve Hours',
  destination: 'MIDNIGHT',
  deadlineSol: 22,
  tank: 58,
};

// Ten priced legs, in route order. Base costs sum to 119 FUEL vs tank 58;
// the VESPER time-lane cuts 4 off every leg, so the lane-adjusted total
// is 79 — still over the tank, which is the whole decision.
export const LEGS = [
  { to: 'VESPER', base: 15 },
  { to: 'MATINS', base: 12 },
  { to: 'NOCTURNE', base: 16 },
  { to: 'AURORA', base: 9 },
  { to: 'ZENITH', base: 11 },
  { to: 'NADIR', base: 13 },
  { to: 'EQUINOX', base: 8 },
  { to: 'HOUR III', base: 7 },
  { to: 'HOUR IX', base: 6 },
  { to: 'MIDNIGHT', base: 22 },
];
export const LANE_CUT = 4;
export const ROUTE_TOTAL = LEGS.reduce((s, l) => s + l.base, 0); // 119
export const ROUTE_LANE_TOTAL = LEGS.reduce((s, l) => s + (l.base - LANE_CUT), 0); // 79

export function legCost(to, lane) {
  const leg = LEGS.find((l) => l.to === to);
  return leg.base - (lane ? LANE_CUT : 0);
}

// The four frozen shots: one state played forward, no reverts.
// Shot 1 SOL 16: FUEL 43. Shot 2 SOL 17: VESPER leg 15-4=11 -> 32.
// Shot 3 SOL 18: NADIR leg 13-4=9 -> 23. Shot 4 SOL 19: MIDNIGHT
// leg 22-4=18 -> 5. Check: 43-11-9-18 = 5.
export function shotState(n) {
  const base = {
    sol: 16,
    fuel: 43,
    hull: 84,
    crew: 15,
    wind: 71,
    gears: 1,
    sites: 23,
    contracts: 6,
    bells: 7,
    lane: false,
    dial: 2,
    ship: 'VESPER',
    log: [
      'SOL 16 — SOLSTICE unwound at dawn. Its hour is empty.',
      'SOL 16 — The Heart ticks once. Three gears, one day left.',
    ],
  };
  if (n === 1) return { ...base };
  if (n === 2) {
    return {
      ...base,
      sol: 17,
      fuel: 32,
      sites: 24,
      lane: true,
      log: [
        'SOL 17 — VESPER scan complete: time-lane found, -4 FUEL/leg.',
        'SOL 17 — The hand sweeps on. MIDNIGHT waits at the last hour.',
        'SOL 16 — SOLSTICE unwound at dawn. Its hour is empty.',
      ],
    };
  }
  if (n === 3) {
    return {
      ...base,
      sol: 18,
      fuel: 23,
      hull: 73,
      crew: 19,
      gears: 2,
      sites: 26,
      bells: 10,
      lane: true,
      log: [
        'SOL 18 — NADIR dive: BALANCE WHEEL recovered, GEARS 2/3.',
        'SOL 18 — The clock remembers its rhythm. HULL 84 -> 73.',
        'SOL 17 — VESPER scan complete: time-lane found, -4 FUEL/leg.',
      ],
    };
  }
  // n === 4
  return {
    ...base,
    sol: 19,
    fuel: 5,
    hull: 73,
    crew: 19,
    gears: 3,
    sites: 30,
    contracts: 7,
    bells: 15,
    lane: true,
    dial: 3,
    ship: 'MIDNIGHT',
    equinoxSol: 19,
    log: [
      'SOL 19 — GEAR 3 at EQUINOX. THE HEART IS WHOLE.',
      'SOL 19 — MIDNIGHT rewinds the day. 15 BELLS RUNG.',
      'SOL 18 — NADIR dive: BALANCE WHEEL recovered, GEARS 2/3.',
    ],
  };
}
