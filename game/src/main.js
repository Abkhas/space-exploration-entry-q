// main.js — THE LAST HOUR: playable loop + deterministic shots.
// `?shot=1..4` renders one fixed frame from state.js (the screenshots).
// Without it, the game plays live: WASD thrusts the ship with drift,
// 1-9/0 selects a world in route order, ENTER flies the priced leg,
// SPACE scans at VESPER, E winds a dial gear at VESPER, R dives at
// NADIR or restarts, G rides the Unwinding to the selected world.
// The live loop starts from the cover state (SOL 16, FUEL 43) and moves
// the same numbers the shots show: flying a leg costs its (lane-adjusted)
// fuel, scanning finds the time-lane, winding all three dial gears pays
// a contract, diving at NADIR recovers gear 2, EQUINOX gives gear 3,
// and MIDNIGHT is gated on the whole Heart — GEARS 3/3.

import { GAME, LEGS, legCost, shotState } from './state.js';
import { worldByName, ROUTE_ORDER, SELECT_ORDER } from './worlds.js';
import {
  W, H, drawShot, drawBackground, drawTopBar, drawBottomBar,
  drawDial, drawShip, drawRouteTable, drawDialBoard, text,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fit() {
  canvas.width = W;
  canvas.height = H;
}

const params = new URLSearchParams(location.search);
const shotParam = Number(params.get('shot') || 0);

// ---- deterministic shot mode: one fixed frame, no input, no time ----
if (shotParam >= 1 && shotParam <= 4) {
  fit();
  drawShot(ctx, shotParam, shotState(shotParam));
  statusEl.textContent = `The Last Hour, shot ${shotParam} of 4.`;
} else {
  // ---- live mode ----
  const live = {
    ...structuredClone(shotState(1)),
    lane: false,
    dial: 2,
    scanned: false,
    wound: false,
    dived: false,
    scooped: false,
    geared: false,
    won: false,
    unwind: 0,
    current: 'VESPER',
    selected: 'VESPER',
    shipX: 0, shipY: 0, vx: 0, vy: 0,
    view: 'map',
    message: 'Fly to a world, scan at VESPER, wind the dial, dive at NADIR.',
  };
  const start = worldByName('VESPER');
  // VESPER sits at hour 1 on the dial: dial centre (400,330), worlds r 196
  live.shipX = 400 + Math.cos((-60 * Math.PI) / 180) * 196 + 58;
  live.shipY = 330 + Math.sin((-60 * Math.PI) / 180) * 196 - 26;

  function appendLog(line) {
    live.log.unshift(`SOL ${live.sol} — ${line}`);
    if (live.log.length > 3) live.log = live.log.slice(0, 3);
  }

  function worldPoint(name) {
    const w = worldByName(name);
    const a = (w.angle * Math.PI) / 180;
    return { x: 400 + Math.cos(a) * 196, y: 330 + Math.sin(a) * 196 };
  }

  function flyTo(name) {
    if (name === live.current) {
      live.message = `Already at ${name}.`;
      return;
    }
    if (name === 'MIDNIGHT' && live.gears < 3) {
      live.message = 'MIDNIGHT is gated on the whole Heart — GEARS 3/3 first.';
      appendLog('MIDNIGHT refused the ship: the Heart is not whole.');
      return;
    }
    const cost = legCost(name, live.lane);
    if (live.fuel < cost) {
      live.message = `Not enough FUEL for ${name} (${cost} needed). Ride the Unwinding [G], or scoop at ZENITH.`;
      return;
    }
    live.fuel -= cost;
    live.current = name;
    live.sol += 1;
    const p = worldPoint(name);
    live.shipX = p.x + 40;
    live.shipY = p.y - 20;
    live.sites += 1;
    appendLog(`Flew to ${name}: leg ${cost} FUEL. FUEL ${live.fuel}.`);
    if (name === 'ZENITH' && !live.scooped) {
      live.scooped = true;
      live.fuel = Math.min(GAME.tank, live.fuel + 10);
      appendLog('ZENITH scoop: +10 FUEL.');
    }
    if (name === 'EQUINOX' && !live.geared) {
      live.geared = true;
      live.gears = 3;
      live.equinoxSol = live.sol;
      appendLog('MAINSPRING recovered at EQUINOX. GEARS 3/3 — THE HEART IS WHOLE.');
    }
    if (name === 'MIDNIGHT') {
      live.won = true;
      live.bells = 15;
      live.contracts = Math.max(live.contracts, 7);
      appendLog('MIDNIGHT rewinds the day. 15 BELLS RUNG — THE HOURS RETURN.');
      live.view = 'arrival';
    } else {
      live.view = 'map';
    }
  }

  function rideUnwinding() {
    const name = live.selected;
    if (name === live.current) {
      live.message = `Already at ${name}.`;
      return;
    }
    if (name === 'MIDNIGHT' && live.gears < 3) {
      live.message = 'MIDNIGHT is gated on the whole Heart — GEARS 3/3 first.';
      return;
    }
    live.wind = Math.max(0, live.wind - 19);
    live.hull = Math.max(0, live.hull - 8);
    live.unwind += 1;
    live.current = name;
    live.sol += 1;
    const p = worldPoint(name);
    live.shipX = p.x + 40;
    live.shipY = p.y - 20;
    live.sites += 1;
    appendLog(`Rode the Unwinding to ${name}: 0 FUEL, WIND −19, HULL −8.`);
    live.view = 'map';
  }

  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'r' && (live.view === 'dive' || live.view === 'scan' || live.won)) {
      // R restarts the live loop from the cover state (after a dive/scan view)
      if (live.view === 'dive' || live.view === 'scan') { live.view = 'map'; return; }
    }
    if (k >= '0' && k <= '9') {
      const idx = k === '0' ? 9 : Number(k) - 1;
      live.selected = SELECT_ORDER[idx];
      live.message = `Selected ${live.selected} — ENTER flies (${legCost(live.selected, live.lane)} FUEL), G rides the Unwinding.`;
      return;
    }
    if (k === 'enter') { flyTo(live.selected); return; }
    if (k === ' ') {
      e.preventDefault();
      if (live.current === 'VESPER' && !live.scanned) {
        live.scanned = true;
        live.lane = true;
        live.view = 'scan';
        appendLog('VESPER scan complete: time-lane found, −4 FUEL/leg.');
        live.message = 'Time-lane found — every leg now costs 4 less fuel.';
      } else if (live.current === 'VESPER') {
        live.message = 'Already scanned here. The lane holds.';
      } else {
        live.message = 'Scan only at VESPER, where the dial gears turn.';
      }
      return;
    }
    if (k === 'e') {
      if (live.current === 'VESPER' && !live.wound) {
        live.wound = true;
        live.dial = 3;
        live.contracts += 1;
        appendLog('Third dial gear wound. ALL 3 WOUND — new escort contract.');
        live.message = 'The dial is whole: 3/3 wound, CONTRACTS +1.';
      } else if (live.current === 'VESPER') {
        live.message = 'The dial is already wound 3/3.';
      } else {
        live.message = 'Wind the dial at VESPER, where its gears are.';
      }
      return;
    }
    if (k === 'r') {
      if (live.current === 'NADIR' && !live.dived) {
        live.dived = true;
        live.gears = Math.max(live.gears, 2);
        live.hull = Math.max(0, live.hull - 11);
        live.crew += 4;
        live.bells += 3;
        live.view = 'dive';
        appendLog('NADIR dive: BALANCE WHEEL recovered, GEARS 2/3.');
        live.message = 'Gear 2 recovered — the clock remembers its rhythm.';
      } else if (live.current === 'NADIR') {
        live.message = 'Already dived here. The wheel is yours.';
      } else {
        live.message = 'Dive only at NADIR, 36 gears deep.';
      }
      return;
    }
    if (k === 'g') { rideUnwinding(); return; }
    if (k === 'escape') { live.view = 'map'; return; }
  });

  // WASD thrust with drift, applied in the frame loop.
  const keys = {};
  addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; });
  addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  function drawLive() {
    if (live.view === 'scan') {
      drawShot(ctx, 2, live);
    } else if (live.view === 'dive') {
      drawShot(ctx, 3, live);
    } else if (live.view === 'arrival') {
      drawShot(ctx, 4, live);
    } else {
      drawBackground(ctx);
      drawDial(ctx, live, {});
      drawShip(ctx, live.shipX, live.shipY, -0.4);
      drawRouteTable(ctx, live);
      drawDialBoard(ctx, live);
      text(ctx, live.message, 36, 578, '15px Georgia, serif', '#e8b4a0');
      text(ctx, `Selected: ${live.selected} — ENTER flies, G rides the Unwinding`, 36, 556, '14px Georgia, serif', '#d8c9a8');
      drawTopBar(ctx, live);
      drawBottomBar(ctx, live);
    }
  }

  // The render module's text helper is local; import it for the live map.
  function frame() {
    if (keys['w'] || keys['arrowup']) live.vy -= 0.25;
    if (keys['s'] || keys['arrowdown']) live.vy += 0.25;
    if (keys['a'] || keys['arrowleft']) live.vx -= 0.25;
    if (keys['d'] || keys['arrowright']) live.vx += 0.25;
    live.vx *= 0.985;
    live.vy *= 0.985;
    live.shipX = Math.max(40, Math.min(880, live.shipX + live.vx));
    live.shipY = Math.max(80, Math.min(560, live.shipY + live.vy));
    drawLive();
    requestAnimationFrame(frame);
  }

  fit();
  statusEl.textContent = 'The Last Hour — fly the Twelve Hours, rewind the day.';
  requestAnimationFrame(frame);
}
