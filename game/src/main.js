// Lantern Cove — boot, main loop, mouse-click routing, and the four
// deterministic screenshot scenes (?shot=fight|bite|catch|shop&seed=1)
// that pose the real game state for the entry's screenshots.

import { W, H, SPOTS } from './config.js';
import { speciesById } from './species.js';
import { createWorld, updateWorld, buyGear, castPoint } from './world.js';
import { createInput } from './input.js';
import { playEvent, setMuted, isMuted } from './audio.js';
import { drawScene } from './render-scene.js';
import { drawHud, spotTabRect, shopRowRect, SHOP_BUTTON, LOG_BUTTON } from './hud.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || (Date.now() % 2147483647);
const world = createWorld(seed);

function toLogical(clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (clientX - r.left) / r.width * W,
    y: (clientY - r.top) / r.height * H,
  };
}
const input = createInput(canvas, toLogical);

const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

// Clicks on panels/tabs are UI, not casts: consume the press so the world
// does not also start charging a cast underneath the button.
function routeClicks() {
  if (!input.mouse.clicked) return;
  const p = input.mouse;
  let consumed = false;
  if (world.phase === 'shop') {
    for (let i = 0; i < 4; i++) {
      if (inside(p, shopRowRect(i))) { buyGear(world, i); consumed = true; }
    }
    if (inside(p, SHOP_BUTTON)) { world.phase = 'idle'; consumed = true; }
  } else if (world.phase !== 'title' && world.phase !== 'dayend') {
    if (inside(p, SHOP_BUTTON) && ['idle', 'catch'].includes(world.phase)) {
      world.prevPhase = world.phase;
      world.phase = 'shop';
      consumed = true;
    } else if (inside(p, LOG_BUTTON)) {
      world.showLog = !world.showLog;
      consumed = true;
    } else if (['idle', 'catch'].includes(world.phase)) {
      for (let i = 0; i < SPOTS.length; i++) {
        if (inside(p, spotTabRect(i))) {
          world.spot = i;
          world.message = `${SPOTS[i].name} — ${SPOTS[i].blurb}`;
          world.messageT = 3;
          playEvent('click');
          consumed = true;
        }
      }
    }
  }
  if (consumed) {
    input.pressed = false;
    input.held = false;
    input.mouse.clicked = false;
  }
}

// --- screenshot scenes ------------------------------------------------------
// Each poses a genuine, seeded game state mid-action; the renderer draws it
// exactly as it draws live play. Frozen so the frame is stable.

function prefillLog(w, entries) {
  for (const [id, count, bestKg, coins] of entries) {
    w.log[id] = { count, bestKg, coins };
  }
}

function setupShot(name) {
  const w = world;
  w.frozen = true;
  w.time = 12.35;
  w.wind = 0.4;
  if (name === 'fight') {
    // Cover: a Sunset Sailfin leaping at dusk, line taut, tension in green.
    w.phase = 'fight';
    w.dayT = 0.86;
    w.spot = 2;
    w.catches = 7; w.coins = 148; w.earned = 263; w.casts = 11;
    w.gear = { rod: 1, line: 1, lure: 2, lantern: 1 };
    w.fight = {
      sp: speciesById('sailfin'), kg: 5.8, coins: 92, dist: 17,
      tension: 63, stamina: 58, staminaMax: 96, mode: 'run', modeT: 1.2,
      strain: 0, slack: 0, jumpT: 0.45, jumpCd: 3, dir: 1,
    };
    prefillLog(w, [['perch', 2, 1.04, 21], ['bream', 2, 2.31, 44], ['trout', 2, 2.66, 58], ['koi', 1, 3.42, 86]]);
    const p = castPoint(17);
    for (let i = 0; i < 5; i++) w.ripples.push({ x: p.x, y: p.y, r: 16 + i * 15, max: 90, a: 0.7 - i * 0.11 });
    for (let i = 0; i < 26; i++) {
      w.splashes.push({
        x: p.x + Math.sin(i * 2.7) * 90, y: p.y - Math.abs(Math.cos(i * 1.9)) * 60,
        vx: 0, vy: 0, life: 0.6, r: 2 + (i % 3),
      });
    }
    w.message = 'Hooked! Something HEAVY is on…';
    w.messageT = 3;
  } else if (name === 'bite') {
    // Dawn at the Lantern Rocks: bobber plunged, the strike moment.
    w.phase = 'bite';
    w.dayT = 0.1;
    w.spot = 1;
    w.catches = 3; w.coins = 64; w.earned = 57; w.casts = 5;
    w.gear = { rod: 0, line: 1, lure: 1, lantern: 1 };
    const p = castPoint(25);
    w.bobber = { x: p.x, y: p.y, tx: p.x, ty: p.y, dist: 25, t: 1, dur: 1, fromX: p.x, fromY: p.y };
    w.biteT = 0.7;
    prefillLog(w, [['minnow', 1, 0.31, 5], ['perch', 1, 0.94, 12], ['bream', 1, 1.87, 24]]);
    for (let i = 0; i < 5; i++) w.ripples.push({ x: p.x, y: p.y, r: 14 + i * 16, max: 96, a: 0.75 - i * 0.12 });
    for (let i = 0; i < 18; i++) {
      w.splashes.push({
        x: p.x + Math.sin(i * 3.1) * 44, y: p.y - Math.abs(Math.sin(i * 2.3)) * 42,
        vx: 0, vy: 0, life: 0.6, r: 2 + (i % 3),
      });
    }
  } else if (name === 'catch') {
    // The Painted Koi lands: catch card plus the species log.
    w.phase = 'catch';
    w.dayT = 0.44;
    w.spot = 3;
    w.catches = 7; w.coins = 214; w.earned = 263; w.casts = 10;
    w.gear = { rod: 1, line: 1, lure: 2, lantern: 0 };
    w.catchT = 1;
    w.lastCatch = { sp: speciesById('koi'), kg: 3.42, coins: 86, isBest: true, spot: 'Sunken Wreck' };
    prefillLog(w, [
      ['minnow', 1, 0.31, 5], ['perch', 2, 1.04, 21], ['dace', 1, 0.72, 9],
      ['bream', 1, 2.31, 26], ['trout', 1, 2.66, 34], ['koi', 1, 3.42, 86],
    ]);
    w.floaters.push({ x: 430, y: 168, text: '+86 coins', color: '#ffd166', life: 1.4 });
  } else if (name === 'shop') {
    // Dusk tackle shop with the day's earnings on the counter.
    w.phase = 'shop';
    w.dayT = 0.79;
    w.spot = 1;
    w.catches = 11; w.coins = 186; w.earned = 342; w.spent = 181; w.casts = 15;
    w.gear = { rod: 1, line: 1, lure: 2, lantern: 1 };
    prefillLog(w, [['perch', 3, 1.04, 32], ['bream', 3, 2.31, 71], ['trout', 2, 2.66, 58], ['koi', 1, 3.42, 86], ['pike', 2, 3.9, 64]]);
  }
}

const shot = params.get('shot');
if (shot) setupShot(shot);

// --- loop -------------------------------------------------------------------

let last = performance.now();
let statusT = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  routeClicks();
  updateWorld(world, dt, input);
  for (const event of world.events.splice(0)) {
    if (event === 'mute') {
      setMuted(!isMuted());
      world.message = isMuted() ? 'Sound off' : 'Sound on';
      world.messageT = 1.6;
    } else {
      playEvent(event);
    }
  }
  drawScene(ctx, world);
  drawHud(ctx, world);
  statusT -= dt;
  if (statusT <= 0) {
    statusT = 0.6;
    status.textContent = `Lantern Cove. ${world.phase}. ${world.catches} catches, ${world.coins} coins.`;
  }
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
