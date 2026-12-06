// render.js — THE LAST HOUR: all drawing, canvas 2D, 1280x720.
// The fiction lives in the map itself: the game is a clock. A giant
// brass dial fills the left frame, hour-worlds seated at its hour
// marks, a great brass hand sweeping as the sols pass, gears turning
// behind the face, and the Unwinding fraying the dial's edge where
// SOLSTICE's hour already stands empty. No ringed planet anywhere:
// the cover's giant is a clock, not a Saturn.

import { GAME, LEGS, LANE_CUT, ROUTE_TOTAL, ROUTE_LANE_TOTAL, legCost } from './state.js';
import { WORLDS, worldByName, ROUTE_ORDER } from './worlds.js';

export const W = 1280;
export const H = 720;

// ---- small helpers ----
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function text(ctx, s, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function panel(ctx, x, y, w, h, fill, stroke, lw = 2) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.strokeRect(x, y, w, h);
}

function line(ctx, x1, y1, x2, y2, color, lw = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function disc(ctx, x, y, r, fill, stroke = null) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

// A brass gear: toothed wheel. teeth count and rotation make it a machine.
function gear(ctx, x, y, r, teeth, rot, brass = '#b08d3e', dark = '#6e5620') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = brass;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.45) / teeth) * Math.PI * 2;
    const a2 = ((i + 0.55) / teeth) * Math.PI * 2;
    const a3 = ((i + 1) / teeth) * Math.PI * 2;
    ctx.lineTo(Math.cos(a0) * r * 1.12, Math.sin(a0) * r * 1.12);
    ctx.lineTo(Math.cos(a1) * r * 1.12, Math.sin(a1) * r * 1.12);
    ctx.lineTo(Math.cos(a2) * r * 0.96, Math.sin(a2) * r * 0.96);
    ctx.lineTo(Math.cos(a3) * r * 0.96, Math.sin(a3) * r * 0.96);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- background: indigo night, deterministic stars ----
export function drawBackground(ctx) {
  ctx.fillStyle = '#0b0e28';
  ctx.fillRect(0, 0, W, H);
  const rnd = mulberry32(20261207);
  for (let i = 0; i < 160; i++) {
    const x = rnd() * W, y = rnd() * H, r = rnd() * 1.6 + 0.4;
    ctx.fillStyle = rnd() > 0.85 ? '#f2e6b8' : '#c9d2ff';
    ctx.globalAlpha = 0.35 + rnd() * 0.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // faint nebula wash, brass on the left, indigo on the right
  const g = ctx.createRadialGradient(300, 300, 40, 300, 300, 520);
  g.addColorStop(0, 'rgba(176,141,62,0.10)');
  g.addColorStop(1, 'rgba(176,141,62,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

// Dial geometry: the clock that is the map. The dial sits left of
// centre so the right column holds the route table and the dial board;
// the bottom bar (y 588) holds the ledger line and the discovery log.
export const DIAL = { cx: 400, cy: 330, r: 250, face: 216, worlds: 196 };

function hourPoint(hour, radius) {
  const a = ((hour / 12) * Math.PI * 2) - Math.PI / 2;
  return { x: DIAL.cx + Math.cos(a) * radius, y: DIAL.cy + Math.sin(a) * radius };
}

function worldPoint(w, radius = DIAL.worlds) {
  const a = (w.angle * Math.PI) / 180;
  return { x: DIAL.cx + Math.cos(a) * radius, y: DIAL.cy + Math.sin(a) * radius };
}

// The great hand: points at the current hour (SOL mod 12). It sweeps
// down the dial's right side as the sols pass — time itself, visible.
export function drawGreatHand(ctx, sol) {
  const hour = sol % 12;
  const a = ((hour / 12) * Math.PI * 2) - Math.PI / 2;
  const len = DIAL.face - 18;
  const x2 = DIAL.cx + Math.cos(a) * len;
  const y2 = DIAL.cy + Math.sin(a) * len;
  ctx.strokeStyle = '#d9b45c';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(DIAL.cx, DIAL.cy);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.strokeStyle = '#8a6d2a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(DIAL.cx, DIAL.cy);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  // counterweight tail
  line(ctx, DIAL.cx - Math.cos(a) * 42, DIAL.cy - Math.sin(a) * 42, DIAL.cx, DIAL.cy, '#d9b45c', 5);
  disc(ctx, DIAL.cx, DIAL.cy, 14, '#d9b45c', '#6e5620');
  // minute hand: short, points at the lost hour
  const a2 = ((10 / 12) * Math.PI * 2) - Math.PI / 2;
  line(ctx, DIAL.cx, DIAL.cy, DIAL.cx + Math.cos(a2) * 120, DIAL.cy + Math.sin(a2) * 120, '#7a6a45', 3);
}

// The Unwinding: fraying threads at the dial's right edge, where the
// hours come loose. SOLSTICE's niche stands empty inside the dial.
export function drawUnwinding(ctx, sol) {
  ctx.save();
  ctx.strokeStyle = '#c95f4a';
  ctx.lineWidth = 2;
  const rnd = mulberry32(77 + sol);
  for (let i = 0; i < 12; i++) {
    const y0 = 130 + i * 34 + rnd() * 10;
    ctx.beginPath();
    ctx.moveTo(906, y0);
    ctx.bezierCurveTo(880 + rnd() * 20, y0 + 8, 850 - rnd() * 30, y0 + 22, 820 + rnd() * 24, y0 + 34);
    ctx.stroke();
  }
  ctx.restore();
  text(ctx, 'THE UNWINDING', 700, 96, 'bold 17px Georgia, serif', '#e07a5f');
  text(ctx, 'took SOLSTICE', 700, 118, '15px Georgia, serif', '#d8c9a8');
  text(ctx, 'threatens EQUINOX', 700, 138, '15px Georgia, serif', '#d8c9a8');
  text(ctx, 'in 3 DAYS · NADIR in 5', 700, 158, '15px Georgia, serif', '#d8c9a8');
}

// The dial itself: brass ring, ivory face, numerals, hour-worlds.
export function drawDial(ctx, st, opts = {}) {
  const { highlight = null, rings = 0, zoom = null } = opts;
  // gears turning behind the face — the machine under the map.
  // They sit in the map's empty corners, clear of the bottom bar,
  // the route table and the Unwinding text.
  gear(ctx, 110, 122, 48, 10, st.sol * 0.35, '#8a6d2a', '#4a3a14');
  gear(ctx, 720, 518, 56, 10, -st.sol * 0.5, '#8a6d2a', '#4a3a14');
  // brass ring + ivory face
  disc(ctx, DIAL.cx, DIAL.cy, DIAL.r, '#b08d3e');
  disc(ctx, DIAL.cx, DIAL.cy, DIAL.r - 10, '#6e5620');
  disc(ctx, DIAL.cx, DIAL.cy, DIAL.face, '#efe6c8');
  disc(ctx, DIAL.cx, DIAL.cy, DIAL.face - 4, '#e6d9ae', '#b08d3e');
  // hour ticks + numerals
  for (let h = 0; h < 12; h++) {
    const p1 = hourPoint(h, DIAL.face - 14);
    const p2 = hourPoint(h, DIAL.face - 30);
    line(ctx, p1.x, p1.y, p2.x, p2.y, '#6e5620', h % 3 === 0 ? 4 : 2);
    const pn = hourPoint(h, DIAL.face - 52);
    const label = h === 0 ? 'XII' : ['I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][h];
    text(ctx, label, pn.x, pn.y + 6, 'bold 17px Georgia, serif', '#4a3a14', 'center');
  }
  // scan rings around the highlighted world (shot 2: the time-lane)
  if (rings > 0 && highlight) {
    const hp = worldPoint(worldByName(highlight));
    for (let i = 1; i <= rings; i++) {
      ctx.strokeStyle = i === rings ? '#2f7d5a' : 'rgba(47,125,90,0.55)';
      ctx.lineWidth = i === rings ? 3 : 2;
      ctx.beginPath();
      ctx.arc(hp.x, hp.y, 26 + i * 16, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // hour-worlds on the rim
  for (const w of WORLDS) {
    const p = worldPoint(w);
    if (w.name === 'SOLSTICE') {
      // empty niche: dashed ring, no body — the hour is gone
      ctx.strokeStyle = '#8a8578';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, 'SOLSTICE', p.x, p.y - 28, 'bold 15px Georgia, serif', '#9a958a', 'center');
      text(ctx, 'UNWOUND', p.x, p.y + 34, '13px Georgia, serif', '#c95f4a', 'center');
      continue;
    }
    const r = w.name === 'MIDNIGHT' ? 34 : w.name.startsWith('HOUR') ? 11 : 21;
    disc(ctx, p.x, p.y, r, w.color, '#20242e');
    if (w.name === 'MIDNIGHT') {
      // clock face on the last hour: hands at midnight
      disc(ctx, p.x, p.y, r - 7, '#efe6c8');
      line(ctx, p.x, p.y, p.x, p.y - (r - 12), '#20242e', 3);
      line(ctx, p.x, p.y, p.x, p.y - (r - 12), '#20242e', 3);
      disc(ctx, p.x, p.y, 3, '#20242e');
    } else if (!w.name.startsWith('HOUR')) {
      disc(ctx, p.x - r * 0.3, p.y - r * 0.3, r * 0.28, 'rgba(255,255,255,0.35)');
    }
    // label, placed radially outward from the dial centre
    const a = (w.angle * Math.PI) / 180;
    const lx = p.x + Math.cos(a) * (r + 34);
    const ly = p.y + Math.sin(a) * (r + 34);
    text(ctx, w.name, lx, ly + 5, 'bold 15px Georgia, serif', w.name === highlight ? '#1d5c40' : '#e8dfc0', 'center');
  }
  drawGreatHand(ctx, st.sol);
  drawUnwinding(ctx, st.sol);
}

// The ship: a brass pendulum hull with a tick-wake.
export function drawShip(ctx, x, y, angle = -0.5, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  // tick-wake: small clock ticks trailing behind
  ctx.fillStyle = '#d9b45c';
  for (let i = 1; i <= 4; i++) {
    ctx.globalAlpha = 0.5 - i * 0.09;
    ctx.fillRect(-14 - i * 12, -2, 7, 4);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#d9b45c';
  ctx.beginPath();
  ctx.moveTo(26, 0);
  ctx.lineTo(-10, -11);
  ctx.lineTo(-18, 0);
  ctx.lineTo(-10, 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#efe6c8';
  ctx.beginPath();
  ctx.arc(2, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- HUD ----
export function drawTopBar(ctx, st) {
  text(ctx, 'THE LAST HOUR', 24, 34, 'bold 26px Georgia, serif', '#efe6c8');
  text(ctx, `${GAME.captain} · ${GAME.ship} · the Heart of Hours`, 24, 56, '15px Georgia, serif', '#b9c0e8');
  text(ctx, `REWIND DUE SOL ${GAME.deadlineSol}`, 1256, 34, 'bold 18px Georgia, serif', '#e07a5f', 'right');
  text(ctx, `SOL ${st.sol}`, 1256, 56, '15px Georgia, serif', '#d8c9a8', 'right');
}

export function drawBottomBar(ctx, st) {
  const y = 588;
  ctx.fillStyle = 'rgba(8,12,24,0.92)';
  ctx.fillRect(0, y, W, H - y);
  ctx.strokeStyle = '#6e5620';
  ctx.beginPath();
  ctx.moveTo(0, y + 0.5);
  ctx.lineTo(W, y + 0.5);
  ctx.stroke();
  const parts = [
    `FUEL ${st.fuel}/${GAME.tank}`,
    `HULL ${st.hull}%`,
    `CREW ${st.crew}`,
    `WIND ${st.wind}%`,
    `GEARS ${st.gears}/3`,
    `SITES ${st.sites}/47`,
    `CONTRACTS ${st.contracts}/19`,
    `BELLS ${st.bells}/15`,
  ];
  let x = 16;
  for (const p of parts) {
    const bold = p.startsWith('FUEL') || p.startsWith('GEARS');
    text(ctx, p, x, y + 24, `${bold ? 'bold ' : ''}15px Georgia, serif`, bold ? '#f2d8a0' : '#d8c9a8');
    x += ctx.measureText(p).width + 24;
  }
  text(ctx, 'DISCOVERY LOG', 16, y + 50, 'bold 13px Georgia, serif', '#d9b45c');
  st.log.slice(0, 3).forEach((l, i) => {
    text(ctx, l, 16, y + 70 + i * 19, '14px Georgia, serif', '#d8c9a8');
  });
}

// ---- right-hand panels ----
export function drawDilemma(ctx, st) {
  // Cover dilemma, right column under the route table — the dial stays
  // whole on the left. Wrapped for the narrow column.
  const x = 918, y = 342, w = 326, h = 200;
  panel(ctx, x, y, w, h, 'rgba(24,20,8,0.94)', '#d9b45c', 3);
  text(ctx, 'ONE HOUR, ONE CHOICE', x + 14, y + 28, 'bold 18px Georgia, serif', '#f2d8a0');
  text(ctx, `FUEL ${st.fuel} — VESPER or`, x + 14, y + 54, 'bold 16px Georgia, serif', '#efe6c8');
  text(ctx, 'NOCTURNE, NOT BOTH', x + 14, y + 76, 'bold 16px Georgia, serif', '#efe6c8');
  text(ctx, 'VESPER 15 + NOCTURNE 16', x + 14, y + 102, '15px Georgia, serif', '#e8b4a0');
  text(ctx, '+ MIDNIGHT 22 = 53 > FUEL 43', x + 14, y + 124, '15px Georgia, serif', '#e8b4a0');
  text(ctx, '[1] BURN 15 FUEL — fly VESPER, safe', x + 14, y + 152, '15px Georgia, serif', '#d8c9a8');
  text(ctx, '[2] RIDE THE UNWINDING — 0 FUEL,', x + 14, y + 176, '15px Georgia, serif', '#d8c9a8');
  text(ctx, 'WIND −19, HULL −8, UNWIND +1 HOUR', x + 14, y + 196, '15px Georgia, serif', '#d8c9a8');
}

// The scan announcement, right column top (shot 2) — the map stays clean.
export function drawScanPanel(ctx, st) {
  const x = 918, y = 66, w = 326, h = 120;
  panel(ctx, x, y, w, h, 'rgba(16,20,46,0.94)', '#2f7d5a', 3);
  text(ctx, 'TIME-LANE SCAN — VESPER', x + 14, y + 28, 'bold 17px Georgia, serif', '#efe6c8');
  text(ctx, 'SCAN 100% — TIME-LANE FOUND', x + 14, y + 54, 'bold 15px Georgia, serif', '#7fd08a');
  text(ctx, 'Every leg now costs 4 less fuel.', x + 14, y + 78, '15px Georgia, serif', '#d8c9a8');
  text(ctx, 'FUEL SCOOP READY +10 at ZENITH', x + 14, y + 102, '15px Georgia, serif', '#7fd08a');
}

export function drawRouteTable(ctx, st, y = 66) {
  // Right column, narrow — the proven table position.
  const x = 918, w = 326;
  const h = 34 + LEGS.length * 20 + 30;
  panel(ctx, x, y, w, h, 'rgba(16,20,46,0.92)', '#6e5620');
  text(ctx, 'ROUTE — TEN PRICED LEGS', x + 14, y + 24, 'bold 15px Georgia, serif', '#d9b45c');
  LEGS.forEach((leg, i) => {
    const cost = leg.base - (st.lane ? LANE_CUT : 0);
    const yy = y + 48 + i * 20;
    text(ctx, leg.to, x + 14, yy, '15px Georgia, serif', '#d8c9a8');
    text(ctx, st.lane ? `${leg.base}−4=${cost}` : `${leg.base}`, x + w - 14, yy, '15px Georgia, serif', '#efe6c8', 'right');
  });
  text(ctx, `ROUTE TOTAL ${st.lane ? `${ROUTE_LANE_TOTAL} (−4 LANE)` : ROUTE_TOTAL} FUEL vs TANK ${GAME.tank}`, x + 14, y + h - 12, 'bold 13px Georgia, serif', '#e8b4a0');
}

export function drawDialBoard(ctx, st, y = 342) {
  const x = 918, w = 326, h = 118;
  panel(ctx, x, y, w, h, 'rgba(16,20,46,0.92)', '#6e5620');
  text(ctx, 'THE DIAL — THREE GREAT GEARS', x + 14, y + 24, 'bold 15px Georgia, serif', '#d9b45c');
  text(ctx, `GEARS WOUND ${st.dial}/3 — [E] winds the next`, x + 14, y + 50, '16px Georgia, serif', '#efe6c8');
  text(ctx, 'ALL 3 WOUND PAYS A CONTRACT', x + 14, y + 74, '14px Georgia, serif', '#d8c9a8');
  text(ctx, 'THE UNWINDING CLOSES IN 03:47', x + 14, y + 98, 'bold 15px Georgia, serif', '#e07a5f');
}

// ---- shot 2: the time-lane scan at VESPER ----
function drawScanScreen(ctx, st) {
  drawDial(ctx, st, { highlight: 'VESPER', rings: 4 });
  const vp = worldPoint(worldByName('VESPER'));
  drawShip(ctx, vp.x + 58, vp.y - 26, -0.4, 1.5);
  // The scan answer lives in the right column (drawScanPanel) — the map
  // stays clean so the rings and the dial read on their own.
}

// ---- shot 3: the gear-dive at NADIR — inside the clockwork ----
function drawGearDive(ctx, st) {
  // the clockwork interior: three interlocking brass gears
  gear(ctx, 300, 300, 150, 16, st.sol * 0.22, '#b08d3e', '#6e5620');
  gear(ctx, 520, 430, 110, 12, -st.sol * 0.3, '#c9a44e', '#7a5f24');
  gear(ctx, 170, 480, 80, 10, st.sol * 0.4, '#8a6d2a', '#4a3a14');
  // the swinging pendulum, top centre
  const swing = Math.sin(st.sol * 1.1) * 0.35;
  const px = 390 + Math.sin(swing) * 190;
  const py = 120 + Math.cos(swing) * 190;
  line(ctx, 390, 120, px, py, '#d9b45c', 5);
  disc(ctx, px, py, 34, '#d9b45c', '#6e5620');
  disc(ctx, px, py, 18, '#efe6c8');
  // the ship descends on a cable into the works
  line(ctx, 560, 150, 560, 300, '#d9b45c', 3);
  drawShip(ctx, 560, 320, Math.PI / 2);
  // the BALANCE WHEEL glows at the bottom
  ctx.strokeStyle = '#7fd08a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(390, 495, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(127,208,138,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(390, 495, 54, 0, Math.PI * 2);
  ctx.stroke();
  text(ctx, 'BALANCE WHEEL', 390, 566, 'bold 15px Georgia, serif', '#7fd08a', 'center');
  // depth ruler: gears, not metres
  panel(ctx, 24, 120, 92, 420, 'rgba(16,20,46,0.92)', '#6e5620');
  text(ctx, 'DEPTH', 40, 148, 'bold 15px Georgia, serif', '#d9b45c');
  [0, 12, 24, 36].forEach((d, i) => {
    const yy = 190 + i * 96;
    line(ctx, 36, yy, 104, yy, '#d8c9a8', 2);
    text(ctx, `${d}`, 44, yy - 8, '15px Georgia, serif', '#d8c9a8');
    text(ctx, 'GEARS', 70, yy - 8, '12px Georgia, serif', '#d8c9a8');
  });
  text(ctx, '36 GEARS', 40, 528, 'bold 14px Georgia, serif', '#7fd08a');
  // banner, top-right of the map — the leg line is derived from the
  // state, so the live dive and the frozen shot agree with the ledger
  const nadirCost = legCost('NADIR', st.lane);
  panel(ctx, 470, 52, 420, 116, 'rgba(16,20,46,0.94)', '#7fd08a', 3);
  text(ctx, 'GEAR 2 RECOVERED — BALANCE WHEEL', 486, 84, 'bold 17px Georgia, serif', '#efe6c8');
  text(ctx, 'THE CLOCK REMEMBERS ITS RHYTHM · GEARS 2/3', 486, 110, 'bold 15px Georgia, serif', '#7fd08a');
  text(ctx, `LEG NADIR ${st.lane ? '13−4=9' : '13'} — FUEL ${st.fuel + nadirCost} → ${st.fuel}`, 486, 136, '15px Georgia, serif', '#d8c9a8');
}

// ---- shot 4: arrival at MIDNIGHT ----
function drawMidnightArrival(ctx, st) {
  // MIDNIGHT itself, large: a dark world with a glowing clock face
  disc(ctx, 400, 330, 150, '#10142e', '#d9b45c');
  disc(ctx, 400, 330, 118, '#efe6c8');
  for (let h = 0; h < 12; h++) {
    const a = ((h / 12) * Math.PI * 2) - Math.PI / 2;
    const x1 = 400 + Math.cos(a) * 100, y1 = 330 + Math.sin(a) * 100;
    const x2 = 400 + Math.cos(a) * 112, y2 = 330 + Math.sin(a) * 112;
    line(ctx, x1, y1, x2, y2, '#20242e', 3);
  }
  line(ctx, 400, 330, 400, 330 - 88, '#20242e', 6);
  disc(ctx, 400, 330, 10, '#20242e');
  // bells ringing round the upper rim — the top arc only, clear of
  // the archive panel below
  for (let i = 0; i < 5; i++) {
    const a = ((-160 + i * 35) * Math.PI) / 180;
    const bx = 400 + Math.cos(a) * 168, by = 330 + Math.sin(a) * 168;
    ctx.fillStyle = '#d9b45c';
    ctx.beginPath();
    ctx.moveTo(bx, by - 12);
    ctx.lineTo(bx - 9, by + 8);
    ctx.lineTo(bx + 9, by + 8);
    ctx.closePath();
    ctx.fill();
  }
  drawShip(ctx, 610, 240, -0.7, 1.5);
  // banner, top-right of the map — the leg line is derived from the
  // state, so the live arrival and the frozen shot agree with the ledger
  const midnightCost = legCost('MIDNIGHT', st.lane);
  panel(ctx, 470, 52, 420, 116, 'rgba(16,20,46,0.94)', '#d9b45c', 3);
  text(ctx, 'MIDNIGHT REWINDS THE DAY', 486, 86, 'bold 20px Georgia, serif', '#efe6c8');
  text(ctx, '15 BELLS RUNG — THE HOURS RETURN', 486, 114, 'bold 16px Georgia, serif', '#f2d8a0');
  text(ctx, `LEG MIDNIGHT ${st.lane ? '22−4=18' : '22'} — FUEL ${st.fuel + midnightCost} → ${st.fuel}`, 486, 140, '15px Georgia, serif', '#d8c9a8');
  // archive: the Heart, whole — every gear named with where it was found
  panel(ctx, 24, 420, 620, 150, 'rgba(16,20,46,0.94)', '#d9b45c', 2);
  text(ctx, 'THE HEART — WHOLE', 40, 448, 'bold 17px Georgia, serif', '#f2d8a0');
  text(ctx, 'ESCAPEMENT — found at VESPER, SOL 16', 40, 476, '15px Georgia, serif', '#d8c9a8');
  text(ctx, 'BALANCE WHEEL — found at NADIR, 36 GEARS deep', 40, 502, '15px Georgia, serif', '#d8c9a8');
  text(ctx, 'MAINSPRING — found at EQUINOX, SOL ' + (st.equinoxSol ?? 19), 40, 528, '15px Georgia, serif', '#d8c9a8');
  text(ctx, 'DIAL 3/3 WOUND → CONTRACTS 6 → 7 · GEARS 3/3', 40, 554, 'bold 15px Georgia, serif', '#7fd08a');
}

// ---- the four shots ----
export function drawShot(ctx, n, st) {
  drawBackground(ctx);
  drawTopBar(ctx, st);
  drawBottomBar(ctx, st);
  if (n === 1) {
    drawDial(ctx, st, {});
    const vp = worldPoint(worldByName('VESPER'));
    drawShip(ctx, vp.x + 62, vp.y - 24, -0.4, 1.5);
    drawRouteTable(ctx, st, 66);
    drawDilemma(ctx, st);
  } else if (n === 2) {
    drawScanScreen(ctx, st);
    drawScanPanel(ctx, st);
    drawRouteTable(ctx, st, 198);
    drawDialBoard(ctx, st, 470);
  } else if (n === 3) {
    drawGearDive(ctx, st);
    drawRouteTable(ctx, st, 66);
    drawDialBoard(ctx, st, 342);
  } else {
    drawMidnightArrival(ctx, st);
    drawRouteTable(ctx, st, 66);
  }
}
