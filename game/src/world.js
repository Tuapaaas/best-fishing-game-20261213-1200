// Lantern Cove — the game itself: state and rules, no drawing.
//
// A day runs dawn to dusk. Pick a spot, charge a cast (wind pushes it),
// read the bobber: nibbles are lies, the plunge is the bite. Hook in the
// window, then fight — hold to reel, release to give line, keep tension in
// the green. Sell the catch, buy better tackle, chase the dusk fish.

import { SPOTS, GEAR, DAY_SECONDS, ROD_TIP } from './config.js';
import { SPECIES, speciesById } from './species.js';
import { makeRng, clamp, lerp } from './random.js';

export function createWorld(seed = (Date.now() % 2147483647)) {
  const rng = makeRng(seed);
  const w = {
    rng, seed,
    time: 0,               // seconds of animation time
    dayT: 0.04,            // 0 = 06:00 dawn, 1 = 20:00 last light
    phase: 'title',        // title|idle|charging|casting|waiting|bite|fight|catch|shop|dayend
    prevPhase: 'idle',
    paused: false, showHelp: false, showLog: false, frozen: false,
    spot: 1,               // index into SPOTS (start at Lantern Rocks)
    gear: { rod: 0, line: 0, lure: 0, lantern: 0 },
    coins: 25, earned: 0, spent: 0,
    catches: 0, casts: 0, misses: 0, snaps: 0, bestKg: 0,
    log: {},               // speciesId -> { count, bestKg, coins }
    message: '', messageT: 0,
    wind: 0, windT: 0,     // -1..1, gusts change over time
    power: 0, powerDir: 1, aim: 0.55,
    bobber: null,          // { x, y, vx, vy, tx, ty, dist, state }
    waitT: 0, nibbleT: 0, nibbling: 0, biteT: 0, hooked: null,
    fight: null,           // { sp, kg, coins, dist, tension, stamina, mode, modeT, strain, slack, jumpT }
    lastCatch: null, catchT: 0,
    ripples: [], splashes: [], floaters: [],
    swimmers: [],          // ambient underwater silhouettes
    events: [],            // sound event names for main to play
    reelClickT: 0,
  };
  for (let i = 0; i < 9; i++) {
    w.swimmers.push({
      sp: rng.pick(SPECIES), x: rng.range(380, 1240), y: rng.range(470, 740),
      dir: rng.chance(0.5) ? 1 : -1, speed: rng.range(9, 26), len: rng.range(46, 110),
      phase: rng.range(0, 6.28),
    });
  }
  return w;
}

export const spotOf = (w) => SPOTS[w.spot];
export const rodReach = (w) => 26 + w.gear.rod * 7;              // metres
export const lineForgiveness = (w) => 1 + w.gear.line * 0.45;    // strain tolerance
export const hookWindow = (w) => 0.85 + w.gear.lure * 0.22;      // seconds
export const darkBonus = (w) => (w.dayT > 0.8 || w.dayT < 0.12) ? 1 + w.gear.lantern * 0.12 : 1;

function say(w, text, seconds = 2.6) { w.message = text; w.messageT = seconds; }
function ripple(w, x, y, big = false) {
  w.ripples.push({ x, y, r: big ? 10 : 5, max: big ? 74 : 42, a: 0.75 });
}
function splash(w, x, y, n = 16, power = 1) {
  for (let i = 0; i < n; i++) {
    w.splashes.push({
      x, y, vx: w.rng.range(-90, 90) * power, vy: w.rng.range(-230, -70) * power,
      life: w.rng.range(0.35, 0.7), r: w.rng.range(1.6, 3.6),
    });
  }
}
export function floater(w, x, y, text, color = '#ffd166') {
  w.floaters.push({ x, y, text, color, life: 1.6 });
}

// Where a cast of `dist` metres lands on screen: further = right and up.
export function castPoint(dist) {
  const f = clamp(dist / 48, 0, 1);
  return { x: lerp(430, 1190, f), y: lerp(612, 408, f) };
}
export function fishPoint(w) {
  if (!w.fight) return castPoint(20);
  const p = castPoint(w.fight.dist);
  const jump = w.fight.jumpT > 0 ? Math.sin((0.9 - w.fight.jumpT) / 0.9 * Math.PI) : 0;
  return { x: p.x, y: p.y - jump * 120, jump };
}

// Choose what bites: spot abundance, feeding hours, cast depth, lure tier.
function rollSpecies(w, dist) {
  const spot = spotOf(w);
  const pairs = [];
  for (const sp of SPECIES) {
    let weight = sp.spots[spot.id] || 0;
    if (!weight) continue;
    const inHours = w.dayT >= sp.hours[0] && w.dayT <= sp.hours[1];
    weight *= inHours ? 1.7 : 0.22;
    // Heavy fish live deep: a short cast rarely meets them.
    const heft = sp.kg[1];
    weight *= clamp(0.35 + (dist / 42) * (heft > 3 ? 1.5 : 0.8), 0.2, 1.9);
    // Better lures tilt the table toward rarity.
    weight *= 1 + w.gear.lure * 0.28 * (sp.coins > 30 ? 1.6 : 0.2);
    // Lantern light draws fish at the dark ends of the day.
    if (w.dayT > 0.8 || w.dayT < 0.12) weight *= 1 + w.gear.lantern * 0.3;
    pairs.push([sp, weight]);
  }
  return w.rng.weighted(pairs);
}

function startWaiting(w) {
  w.phase = 'waiting';
  const spot = spotOf(w);
  const inPrime = w.dayT >= spot.hours[0] && w.dayT <= spot.hours[1];
  let wait = w.rng.range(2.2, 5.2);
  wait *= inPrime ? 0.72 : 1.35;
  wait /= 1 + w.gear.lure * 0.22;
  if (w.dayT > 0.8 || w.dayT < 0.12) wait /= 1 + w.gear.lantern * 0.18;
  w.waitT = wait;
  w.nibbleT = w.rng.range(0.7, 1.6);
  w.nibbling = 0;
}

function beginBite(w) {
  w.phase = 'bite';
  w.biteT = hookWindow(w);
  w.hooked = rollSpecies(w, w.bobber.dist);
  w.events.push('bite');
  ripple(w, w.bobber.x, w.bobber.y, true);
  splash(w, w.bobber.x, w.bobber.y, 10, 0.7);
}

function missBite(w, why) {
  w.misses++;
  w.events.push('miss');
  say(w, why);
  w.bobber = null;
  w.hooked = null;
  w.phase = 'idle';
}

function hookFish(w) {
  const sp = w.hooked;
  const roll = Math.pow(w.rng.next(), 1.35);           // big ones are rare
  const kg = lerp(sp.kg[0], sp.kg[1], roll);
  const value = Math.round(sp.coins * (0.8 + (kg / sp.kg[1]) * 1.35) * darkBonus(w));
  w.fight = {
    sp, kg, coins: value,
    dist: Math.max(9, w.bobber.dist),
    tension: 42, stamina: 34 + sp.fight * 58 + kg * 3, staminaMax: 34 + sp.fight * 58 + kg * 3,
    mode: 'run', modeT: w.rng.range(0.8, 1.6),
    strain: 0, slack: 0, jumpT: 0, jumpCd: w.rng.range(2.5, 5),
    dir: 1,
  };
  w.bobber = null;
  w.hooked = null;
  w.phase = 'fight';
  w.events.push('hook');
  const p = fishPoint(w);
  splash(w, p.x, p.y, 22, 1.1);
  ripple(w, p.x, p.y, true);
  say(w, `Hooked! Something ${kg > 4 ? 'HEAVY' : kg > 1.5 ? 'strong' : 'lively'} is on…`, 2.2);
}

function landCatch(w) {
  const f = w.fight;
  w.catches++;
  w.coins += f.coins;
  w.earned += f.coins;
  w.bestKg = Math.max(w.bestKg, f.kg);
  const entry = w.log[f.sp.id] || { count: 0, bestKg: 0, coins: 0 };
  const isBest = f.kg > entry.bestKg;
  entry.count++;
  entry.bestKg = Math.max(entry.bestKg, f.kg);
  entry.coins += f.coins;
  w.log[f.sp.id] = entry;
  w.lastCatch = { sp: f.sp, kg: f.kg, coins: f.coins, isBest, spot: spotOf(w).name };
  w.fight = null;
  w.phase = 'catch';
  w.catchT = 0;
  w.events.push('catch');
  w.events.push('coin');
  floater(w, 430, 300, `+${f.coins} coins`);
}

function loseFish(w, why, sound) {
  w.events.push(sound);
  say(w, why, 3);
  const p = fishPoint(w);
  splash(w, p.x, p.y, 18, 1);
  ripple(w, p.x, p.y, true);
  w.fight = null;
  w.phase = 'idle';
}

export function buyGear(w, index) {
  const item = GEAR[index];
  const tier = w.gear[item.id];
  if (tier >= 3) { say(w, `${item.name} is already the finest there is.`); w.events.push('deny'); return; }
  const price = item.prices[tier + 1];
  if (w.coins < price) {
    say(w, `Need ${price} coins for the ${item.tiers[tier + 1]} — you have ${w.coins}.`);
    w.events.push('deny');
    return;
  }
  w.coins -= price;
  w.spent += price;
  w.gear[item.id]++;
  w.events.push('buy');
  say(w, `Bought the ${item.tiers[tier + 1]}!`, 2.4);
}

export function restartDay(w) {
  const fresh = createWorld(w.seed + 1);
  Object.assign(w, fresh);
  w.phase = 'idle';
  say(w, 'A new dawn at Lantern Cove. The fish are waking…', 3);
}

// --- per-frame update -------------------------------------------------------

export function updateWorld(w, dt, input) {
  if (w.frozen) return;
  w.time += dt;
  if (w.messageT > 0) w.messageT -= dt;

  // Ambient life always swims, even on the title screen.
  for (const s of w.swimmers) {
    s.x += s.dir * s.speed * dt;
    if (s.x > 1300) { s.x = 1300; s.dir = -1; }
    if (s.x < 330) { s.x = 330; s.dir = 1; }
  }
  for (const r of w.ripples) { r.r += dt * 46; r.a -= dt * 0.55; }
  w.ripples = w.ripples.filter((r) => r.a > 0 && r.r < r.max + 30);
  for (const p of w.splashes) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; p.life -= dt;
  }
  w.splashes = w.splashes.filter((p) => p.life > 0);
  for (const f of w.floaters) { f.y -= dt * 34; f.life -= dt; }
  w.floaters = w.floaters.filter((f) => f.life > 0);

  // Global keys.
  if (input.keys.has('m')) w.events.push('mute');
  if (input.keys.has('p') && w.phase !== 'title') w.paused = !w.paused;
  if (input.keys.has('h')) w.showHelp = !w.showHelp;
  if (input.keys.has('l')) w.showLog = !w.showLog;
  if (w.paused || w.showHelp) return;

  if (w.phase === 'title') {
    if (input.pressed || input.keys.has('enter')) {
      w.phase = 'idle';
      w.events.push('click');
      say(w, 'Hold SPACE (or mouse) to charge a cast. Release to let it fly!', 3.6);
    }
    return;
  }
  if (w.phase === 'dayend') {
    if (input.keys.has('r') || input.pressed) restartDay(w);
    return;
  }

  // The day passes; wind gusts wander.
  w.dayT += dt / DAY_SECONDS;
  w.windT -= dt;
  if (w.windT <= 0) {
    w.windT = w.rng.range(4, 9);
    w.wind = clamp(w.wind + w.rng.range(-0.8, 0.8), -1, 1);
  }
  if (w.dayT >= 1) {
    w.dayT = 1;
    w.phase = 'dayend';
    w.fight = null; w.bobber = null;
    w.events.push('dayend');
    return;
  }

  // Shop and spot keys only between casts.
  const canChoose = ['idle', 'catch'].includes(w.phase);
  if (input.keys.has('b')) {
    if (w.phase === 'shop') { w.phase = w.prevPhase === 'shop' ? 'idle' : w.prevPhase; }
    else if (canChoose) { w.prevPhase = w.phase; w.phase = 'shop'; w.events.push('click'); }
  }
  if (w.phase === 'shop') {
    for (let i = 0; i < 4; i++) {
      if (input.keys.has(String(i + 1))) buyGear(w, i);
    }
    if (input.keys.has('escape')) w.phase = 'idle';
    return;
  }
  if (canChoose) {
    for (let i = 0; i < 4; i++) {
      if (input.keys.has(String(i + 1)) && w.spot !== i) {
        w.spot = i;
        w.events.push('click');
        say(w, `${SPOTS[i].name} — ${SPOTS[i].blurb}`, 3);
      }
    }
  }
  if (input.keys.has('r') && w.phase === 'idle') restartDay(w);

  switch (w.phase) {
    case 'idle': {
      // Aim follows the mouse height; charge while held.
      w.aim = clamp(1 - (input.mouse.y - 240) / 420, 0.15, 1);
      if (input.pressed) {
        w.phase = 'charging';
        w.power = 0;
        w.powerDir = 1;
      }
      break;
    }
    case 'charging': {
      w.aim = clamp(1 - (input.mouse.y - 240) / 420, 0.15, 1);
      w.power += w.powerDir * dt * 78;
      if (w.power >= 100) { w.power = 100; w.powerDir = -1; }
      if (w.power <= 0) { w.power = 0; w.powerDir = 1; }
      if (input.released || !input.held) {
        const reach = rodReach(w);
        let dist = 6 + (w.power / 100) * reach * (0.72 + w.aim * 0.38);
        dist += w.wind * 4.5;                       // gusts push the cast
        dist = clamp(dist, 5, 47);
        const target = castPoint(dist);
        w.bobber = {
          x: ROD_TIP.x, y: ROD_TIP.y, tx: target.x, ty: target.y,
          dist, t: 0, dur: 0.55 + dist / 60, fromX: ROD_TIP.x, fromY: ROD_TIP.y,
        };
        w.casts++;
        w.phase = 'casting';
        w.events.push('cast');
      }
      break;
    }
    case 'casting': {
      const b = w.bobber;
      b.t += dt / b.dur;
      const t = Math.min(1, b.t);
      b.x = lerp(b.fromX, b.tx, t);
      b.y = lerp(b.fromY, b.ty, t) - Math.sin(t * Math.PI) * (90 + w.aim * 90);
      if (t >= 1) {
        b.x = b.tx; b.y = b.ty;
        w.events.push('plop');
        ripple(w, b.x, b.y, true);
        splash(w, b.x, b.y, 12, 0.8);
        // Snag check: structure spots punish careless landings.
        const spot = spotOf(w);
        const nearStructure = Math.abs(b.x - spot.zone.x) < spot.zone.rx * 0.55;
        if (nearStructure && w.rng.chance(spot.snag)) {
          say(w, `Snagged on the ${spot.id === 'wreck' ? 'wreck timbers' : 'rocks'}! Line lost, re-rigging…`, 3);
          w.events.push('snap');
          w.bobber = null;
          w.phase = 'idle';
        } else {
          say(w, `${b.dist.toFixed(0)} m cast at ${spot.name}. Watch the bobber…`, 2.2);
          startWaiting(w);
        }
      }
      break;
    }
    case 'waiting': {
      w.waitT -= dt;
      w.nibbleT -= dt;
      if (w.nibbling > 0) w.nibbling -= dt;
      if (w.nibbleT <= 0 && w.waitT > 0.4) {
        // A nibble: the bobber dips and rings spread, but it is not the bite.
        w.nibbling = 0.45;
        w.nibbleT = w.rng.range(0.8, 1.9);
        w.events.push('nibble');
        ripple(w, w.bobber.x, w.bobber.y);
      }
      if (input.pressed) {
        if (w.waitT < 0.25) beginBite(w);           // perfect anticipation
        else missBite(w, 'Too soon! You yanked the bait away from a nibble.');
        break;
      }
      if (w.waitT <= 0) beginBite(w);
      break;
    }
    case 'bite': {
      w.biteT -= dt;
      if (input.pressed) { hookFish(w); break; }
      if (w.biteT <= 0) missBite(w, 'Too late — it spat the hook and vanished.');
      break;
    }
    case 'fight': {
      const f = w.fight;
      f.modeT -= dt;
      const fresh = clamp(f.stamina / Math.max(1, f.staminaMax), 0, 1);
      if (f.modeT <= 0) {
        // The fish reads you: it runs when fresh, rests more as it tires.
        const roll = w.rng.next();
        const runP = (0.3 + f.sp.fight * 0.3) * (0.35 + fresh * 0.85);
        f.mode = roll < runP ? 'run' : roll < runP + 0.34 ? 'cruise' : 'rest';
        f.modeT = w.rng.range(0.8, 1.8) * (f.mode === 'rest' ? 0.9 : 1.1);
        if (f.mode === 'run') f.dir = w.rng.chance(0.5) ? 1 : -1;
      }
      const pull = f.sp.fight * (0.5 + f.kg / 16) * (0.45 + fresh * 0.75);
      if (input.held) {
        const gain = f.mode === 'run' ? 2.9 : f.mode === 'cruise' ? 5.8 : 9.2;
        f.dist -= gain * dt * (1.18 - pull * 0.32);
        f.tension += (22 + pull * 30 * (f.mode === 'run' ? 1.45 : 0.7)) * dt;
        f.stamina -= dt * (6.5 + f.tension * 0.085);
        w.reelClickT -= dt;
        if (w.reelClickT <= 0) { w.reelClickT = 0.11; w.events.push('reel'); }
      } else {
        f.tension -= 46 * dt;
        if (f.mode === 'run') f.dist += (2.6 + pull * 3.6) * dt;
        else if (f.mode === 'cruise') f.dist += 0.55 * dt;
        f.stamina += dt * 1.1;                      // resting fish recovers a little
      }
      if (f.mode === 'run' && input.held) f.stamina -= dt * 6;
      f.tension = clamp(f.tension, 0, 112);
      f.dist = clamp(f.dist, 0, 52);
      f.stamina = clamp(f.stamina, 0, 220);

      // Danger at both ends of the meter.
      if (f.tension > 92) f.strain += dt * (f.tension - 92) / 14;
      else f.strain = Math.max(0, f.strain - dt * 0.7);
      if (f.tension < 9 && f.mode !== 'rest') f.slack += dt;
      else f.slack = Math.max(0, f.slack - dt * 1.4);

      // Leaps: spectacle, and a splash you can read.
      f.jumpCd -= dt;
      if (f.jumpT > 0) f.jumpT -= dt;
      if (f.jumpCd <= 0 && f.mode === 'run') {
        f.jumpT = 0.9;
        f.jumpCd = w.rng.range(2.6, 5.5);
        const p = fishPoint(w);
        splash(w, p.x, castPoint(f.dist).y, 20, 1.15);
        ripple(w, p.x, castPoint(f.dist).y, true);
        w.events.push('splash');
      }
      if (w.rng.chance(dt * 6)) {
        const p = castPoint(f.dist);
        ripple(w, p.x + w.rng.range(-24, 24), p.y);
      }

      if (f.strain > lineForgiveness(w)) {
        w.snaps++;
        loseFish(w, 'SNAP! The line parted under the strain. Ease off in the red!', 'snap');
      } else if (f.slack > 1.6) {
        loseFish(w, 'Slack line — it shook the hook free. Keep some tension on!', 'miss');
      } else if (f.dist >= 51) {
        loseFish(w, 'It ran to the channel and broke you off.', 'snap');
      } else if (f.dist <= 2.2) {
        landCatch(w);
      }
      break;
    }
    case 'catch': {
      w.catchT += dt;
      if (input.pressed && w.catchT > 0.5) {
        w.phase = 'idle';
        say(w, 'Cast again, switch spots (1–4), or visit the shop (B).', 2.6);
      }
      break;
    }
    default: break;
  }
}

export { speciesById };
