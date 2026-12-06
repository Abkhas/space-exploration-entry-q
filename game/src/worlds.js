// worlds.js — THE LAST HOUR: the Twelve Hours.
// The map IS a clock. Nine hour-worlds sit at hour marks around one giant
// brass dial; the great hand sweeps as the sols pass; the Unwinding frays
// the dial's right edge, where SOLSTICE's hour already stands empty.
// All names checked against every banned list from entries d–o:
// no PRISM/CANDLE/MIRROR/SHIMMER/FLARE/MIST/TWILIGHT/DAWN/SHROUD,
// no CETUS/SPOUT/KRILL/HADAL/PELAGIC/LAGOON/NARROW/FLOE/ABYSS,
// no AURELIA/TALLOW/LUMEN/ORISON/TINDER/WICK/SOLACE/SOOT,
// no KESSLER/NAIAD/VEX/EMBERWICK/RIME/BRINE/DUSK/THISTLE,
// no CASK/GALE/PALE/TIDEWATER/FURNACE/SLAG/ORCHARD/HUSK,
// no RYE/BARLEY/MILLET/SORGHUM/OAT/TEFF/QUINOA/AMARANTH,
// no MERIDIAN, no THORN, no seed-vault or grain word anywhere:
// the seed fiction belongs to HARVEST (entry-n) and is not reused here.

export const WORLDS = [
  // name, hour mark on the dial (0-11), dial angle in degrees, colour, body, note
  { name: 'VESPER', hour: 1, angle: -60, color: '#e8a34c', body: 'amber evening world, long shadows', note: 'the time-lane scan · dial gears here' },
  { name: 'MATINS', hour: 2, angle: -30, color: '#f2d8a0', body: 'pale dawn world, thin light', note: 'first bell · crew chapel' },
  { name: 'NOCTURNE', hour: 3, angle: 0, color: '#4a5fa8', body: 'dark blue world, starlit seas', note: 'night tide · the long way round' },
  { name: 'AURORA', hour: 4, angle: 30, color: '#7fd08a', body: 'green-shimmer world, light curtains', note: 'wind-up ready · +8 WIND' },
  { name: 'ZENITH', hour: 5, angle: 60, color: '#f7e9c8', body: 'bright noon world, white glare', note: 'fuel scoop · +10 FUEL once' },
  { name: 'NADIR', hour: 6, angle: 90, color: '#2c2f4a', body: 'deep black world, white ring', note: 'the gear-dive · BALANCE WHEEL' },
  { name: 'EQUINOX', hour: 7, angle: 120, color: '#c98a5a', body: 'half-light half-dark world', note: 'gear 3 · MAINSPRING · the balance point' },
  { name: 'HOUR III', hour: 8, angle: 150, color: '#8a7f5c', body: 'waypoint hour-mark, brass tick', note: 'arc leg · fly-through' },
  { name: 'HOUR IX', hour: 9, angle: 180, color: '#8a7f5c', body: 'waypoint hour-mark, brass tick', note: 'arc leg · fly-through' },
  { name: 'MIDNIGHT', hour: 11, angle: 240, color: '#10142e', body: 'the last hour, clock-face world', note: 'rewind the day · gated on GEARS 3/3' },
  { name: 'SOLSTICE', hour: 10, angle: 210, color: '#555a66', body: 'unwound — empty hour niche', note: 'LOST to the Unwinding, SOL 16' },
];

export function worldByName(name) {
  return WORLDS.find((w) => w.name === name);
}

// Route order: the ten priced legs, in the order the dial turns.
// The first nine are the flying order; MIDNIGHT is the arrival.
export const ROUTE_ORDER = [
  'VESPER', 'MATINS', 'NOCTURNE', 'AURORA', 'ZENITH',
  'NADIR', 'EQUINOX', 'HOUR III', 'HOUR IX', 'MIDNIGHT',
];

// Number keys follow the route order, not the draw order.
export const SELECT_ORDER = [...ROUTE_ORDER];
