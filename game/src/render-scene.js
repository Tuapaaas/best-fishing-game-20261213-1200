// Lantern Cove — the place itself: sky script, sun arc, layered hills,
// pier and angler, lanterns, animated water, spot scenery (reeds, rocks,
// channel buoys, the wreck), the line, bobber and the fighting fish.

import { W, H, HORIZON, PIER_X, ROD_TIP, SPOTS, skyAt, rgb } from './config.js';
import { clamp, lerp } from './random.js';
import { castPoint, fishPoint, spotOf } from './world.js';
import { drawFish } from './render-fish.js';

function sunPos(dayT) {
  const a = Math.PI * (1 - dayT);
  return { x: 180 + dayT * 920, y: HORIZON - Math.sin(a) * 248 - 6 };
}

function drawSky(ctx, w, sky) {
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON + 30);
  g.addColorStop(0, rgb(sky.top));
  g.addColorStop(0.55, rgb(sky.mid));
  g.addColorStop(1, rgb(sky.low));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, HORIZON + 2);

  // Stars fade in at the dark ends of the day.
  const starA = clamp((0.1 - Math.min(w.dayT, 1 - w.dayT)) * 7, 0, 0.85);
  if (starA > 0.02) {
    ctx.fillStyle = `rgba(255,248,220,${starA})`;
    for (let i = 0; i < 70; i++) {
      const x = (i * 173) % W, y = (i * 97) % 240;
      ctx.globalAlpha = starA * (0.4 + ((i * 31) % 10) / 14);
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  // Sun with a warm halo.
  const sun = sunPos(w.dayT);
  const halo = ctx.createRadialGradient(sun.x, sun.y, 0, sun.x, sun.y, 190);
  halo.addColorStop(0, rgb(sky.sun, 0.85));
  halo.addColorStop(0.25, rgb(sky.sun, 0.35));
  halo.addColorStop(1, rgb(sky.sun, 0));
  ctx.fillStyle = halo;
  ctx.fillRect(sun.x - 200, sun.y - 200, 400, 400);
  ctx.fillStyle = rgb(sky.sun);
  ctx.beginPath();
  ctx.arc(sun.x, sun.y, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,252,240,0.9)';
  ctx.beginPath();
  ctx.arc(sun.x, sun.y, 26, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds, tinted by the hour.
  ctx.fillStyle = rgb(sky.low, 0.5);
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 260 + w.time * (4 + i)) % (W + 320)) - 160;
    const cy = 52 + (i % 3) * 46;
    for (const [ox, oy, r] of [[0, 0, 34], [38, 6, 26], [-40, 8, 24], [12, -14, 24]]) {
      ctx.beginPath();
      ctx.ellipse(cx + ox, cy + oy, r * 1.7, r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Birds at dawn and dusk.
  if (w.dayT < 0.25 || w.dayT > 0.75) {
    ctx.strokeStyle = 'rgba(30,36,60,0.75)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 5; i++) {
      const bx = 300 + i * 90 + Math.sin(w.time * 0.3 + i) * 18;
      const by = 96 + (i % 3) * 26 + Math.cos(w.time * 0.8 + i * 2) * 5;
      const flap = Math.sin(w.time * 6 + i * 1.7) * 6;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
      ctx.stroke();
    }
  }

  // Layered hills and a lighthouse on the far point.
  const hill = (base, amp, color, seed) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, HORIZON);
    for (let x = 0; x <= W; x += 32) {
      const y = base - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.013 + seed * 2) * 12;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, HORIZON);
    ctx.closePath();
    ctx.fill();
  };
  hill(HORIZON - 66, 92, rgb(sky.top, 0.45), 1.3);
  hill(HORIZON - 34, 64, 'rgba(38,66,74,0.75)', 4.1);
  hill(HORIZON - 8, 34, 'rgba(26,52,56,0.92)', 7.7);

  const lx = 1186, ly = HORIZON - 96;
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(lx - 13, HORIZON - 6); ctx.lineTo(lx - 8, ly); ctx.lineTo(lx + 8, ly); ctx.lineTo(lx + 13, HORIZON - 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c94f42';
  ctx.fillRect(lx - 10.5, ly + 26, 21, 15);
  ctx.fillRect(lx - 12, ly + 58, 24, 15);
  ctx.fillStyle = '#2c3444';
  ctx.fillRect(lx - 9, ly - 14, 18, 14);
  ctx.beginPath(); ctx.moveTo(lx - 12, ly - 14); ctx.lineTo(lx, ly - 28); ctx.lineTo(lx + 12, ly - 14); ctx.closePath(); ctx.fill();
  if (w.dayT < 0.16 || w.dayT > 0.8) {
    const beam = ctx.createLinearGradient(lx, ly - 7, lx - 330, ly + 60);
    beam.addColorStop(0, 'rgba(255,232,160,0.5)');
    beam.addColorStop(1, 'rgba(255,232,160,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 7); ctx.lineTo(lx - 340, ly + 26); ctx.lineTo(lx - 340, ly + 104);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(lx, ly - 7, 6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawWater(ctx, w, sky) {
  const g = ctx.createLinearGradient(0, HORIZON, 0, H);
  g.addColorStop(0, rgb(sky.water));
  g.addColorStop(0.35, rgb(sky.water, 1));
  g.addColorStop(1, rgb(sky.deep));
  ctx.fillStyle = g;
  ctx.fillRect(0, HORIZON, W, H - HORIZON);

  // Sun glitter path.
  const sun = sunPos(w.dayT);
  for (let i = 0; i < 46; i++) {
    const y = HORIZON + 8 + i * 10;
    const spread = 26 + i * 4.4;
    const x = sun.x + Math.sin(i * 12.9 + w.time * 1.6) * spread * 0.7;
    ctx.strokeStyle = rgb(sky.sun, clamp(0.5 - i * 0.009, 0.05, 0.5));
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - spread * 0.42, y);
    ctx.lineTo(x + spread * 0.42, y);
    ctx.stroke();
  }

  // Moving wave strokes.
  ctx.lineWidth = 2;
  for (let row = 0; row < 15; row++) {
    const y = HORIZON + 20 + row * 31;
    ctx.strokeStyle = `rgba(255,255,255,${0.05 + row * 0.008})`;
    ctx.beginPath();
    for (let x = 300; x <= W; x += 26) {
      const yy = y + Math.sin(x * 0.02 + w.time * 1.7 + row * 1.3) * 2.6;
      if (x === 300) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // Ambient fish silhouettes cruising under the surface.
  for (const s of w.swimmers) {
    const bob = Math.sin(w.time * 0.9 + s.phase) * 7;
    drawFish(ctx, s.sp, s.x, s.y + bob, s.len, s.dir, w.time + s.phase, { silhouette: true, alpha: 0.8 });
  }

  // Selected spot zone: a soft ring on the water.
  const zone = spotOf(w).zone;
  const pulse = 1 + Math.sin(w.time * 2.2) * 0.03;
  ctx.strokeStyle = 'rgba(255,209,102,0.85)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 9]);
  ctx.beginPath();
  ctx.ellipse(zone.x, zone.y, zone.rx * pulse, zone.ry * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,209,102,0.1)';
  ctx.beginPath();
  ctx.ellipse(zone.x, zone.y, zone.rx, zone.ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSpotScenery(ctx, w) {
  const t = w.time;
  // Reed Shallows: swaying reed beds.
  for (let i = 0; i < 26; i++) {
    const x = 356 + i * 13 + Math.sin(i * 7.3) * 5;
    const baseY = 596 + (i % 4) * 13;
    const sway = Math.sin(t * 1.4 + i * 0.8) * 7;
    const hgt = 86 + (i % 5) * 16;
    ctx.strokeStyle = i % 3 ? '#3d7a4a' : '#57955c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - hgt * 0.6, x + sway, baseY - hgt);
    ctx.stroke();
    if (i % 4 === 0) {
      ctx.fillStyle = '#7a5230';
      ctx.beginPath();
      ctx.ellipse(x + sway, baseY - hgt - 8, 5, 14, sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Lantern Rocks: dark boulders breaking the surface.
  for (const [x, y, r] of [[612, 512, 44], [676, 530, 58], [756, 516, 40], [712, 500, 30]]) {
    ctx.fillStyle = '#46525e';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.52, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d6d7a';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.25, y - r * 0.3, r * 0.55, r * 0.26, -0.2, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y + 3, r * 1.12, r * 0.2, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  // Deep Channel: red-and-white buoys bobbing.
  for (const [x, y] of [[866, 452], [1042, 438]]) {
    const bob = Math.sin(t * 1.8 + x) * 4;
    ctx.fillStyle = '#d94f42';
    ctx.beginPath();
    ctx.moveTo(x - 13, y + bob); ctx.lineTo(x + 13, y + bob); ctx.lineTo(x + 7, y - 24 + bob); ctx.lineTo(x - 7, y - 24 + bob);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4f0e6';
    ctx.fillRect(x - 10, y - 13 + bob, 20, 7);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(x, y - 29 + bob, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  // Sunken Wreck: a tilted mast, broken hull ribs, a crow's nest.
  ctx.save();
  ctx.translate(1136, 566);
  ctx.rotate(0.32);
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(-6, -196, 12, 210);
  ctx.fillRect(-58, -158, 116, 8);
  ctx.fillStyle = 'rgba(232,222,200,0.85)';
  ctx.beginPath();
  ctx.moveTo(-52, -150); ctx.quadraticCurveTo(-6, -96, 46, -148); ctx.quadraticCurveTo(0, -126, -52, -150);
  ctx.fill();
  ctx.strokeStyle = '#3a2a1e';
  ctx.lineWidth = 7;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(-46 + i * 30, 26, 30, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(1136, 574, 96, 15, 0, 0.1, Math.PI - 0.1);
  ctx.stroke();
}

function drawPierAndAngler(ctx, w) {
  const dark = w.dayT < 0.18 || w.dayT > 0.78;
  // Pier deck and posts.
  ctx.fillStyle = '#6e4f33';
  ctx.fillRect(0, 520, PIER_X + 66, 22);
  ctx.fillStyle = '#86633f';
  for (let x = 6; x < PIER_X + 60; x += 44) ctx.fillRect(x, 520, 38, 7);
  ctx.fillStyle = '#543c27';
  for (const x of [36, 128, 220, 306]) ctx.fillRect(x, 542, 18, 190);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  for (const x of [45, 137, 229, 315]) {
    ctx.beginPath();
    ctx.ellipse(x, 668 + Math.sin(w.time * 1.6 + x) * 3, 30, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Crates, a bucket, coiled rope.
  ctx.fillStyle = '#7d5a38';
  ctx.fillRect(52, 478, 46, 42);
  ctx.strokeStyle = '#5c4026'; ctx.lineWidth = 3;
  ctx.strokeRect(52, 478, 46, 42);
  ctx.beginPath(); ctx.moveTo(52, 478); ctx.lineTo(98, 520); ctx.moveTo(98, 478); ctx.lineTo(52, 520); ctx.stroke();
  ctx.fillStyle = '#3f6d8e';
  ctx.beginPath();
  ctx.moveTo(150, 490); ctx.lineTo(186, 490); ctx.lineTo(180, 520); ctx.lineTo(156, 520);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(224, 514, 22, 7, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(224, 508, 16, 5, 0, 0, Math.PI * 2); ctx.stroke();

  // Lantern posts along the pier; they glow at the day's dark ends.
  for (const x of [86, 196, 316]) {
    ctx.fillStyle = '#4a3626';
    ctx.fillRect(x - 4, 404, 8, 118);
    ctx.fillRect(x - 4, 404, 30, 7);
    const lx = x + 24, ly = 430;
    if (dark || w.gear.lantern > 0) {
      const glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, 74 + w.gear.lantern * 16);
      glow.addColorStop(0, 'rgba(255,196,96,0.75)');
      glow.addColorStop(1, 'rgba(255,196,96,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(lx - 100, ly - 100, 200, 200);
    }
    ctx.fillStyle = '#2c3444';
    ctx.fillRect(lx - 10, ly - 15, 20, 30);
    ctx.fillStyle = dark ? '#ffd98a' : '#e8ddba';
    ctx.fillRect(lx - 6, ly - 10, 12, 20);
    ctx.fillStyle = '#2c3444';
    ctx.beginPath();
    ctx.moveTo(lx - 13, ly - 15); ctx.lineTo(lx, ly - 26); ctx.lineTo(lx + 13, ly - 15);
    ctx.closePath(); ctx.fill();
  }

  // The angler: oilskin coat, wide hat, boots — leaning into the fight.
  const lean = w.phase === 'fight' ? clamp((w.fight.tension - 40) / 160, -0.06, 0.3)
    : w.phase === 'charging' ? -0.12 - w.power / 900 : 0.03;
  const ax = PIER_X - 6, ay = 520;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(-lean * 0.55);
  ctx.fillStyle = '#31435c';                                   // legs
  ctx.fillRect(-15, -58, 13, 52);
  ctx.fillRect(3, -58, 13, 52);
  ctx.fillStyle = '#22303f';                                   // boots
  ctx.fillRect(-18, -9, 20, 9);
  ctx.fillRect(1, -9, 20, 9);
  ctx.fillStyle = '#d96f32';                                   // oilskin coat
  ctx.beginPath();
  ctx.moveTo(-21, -118);
  ctx.quadraticCurveTo(0, -130, 22, -116);
  ctx.lineTo(18, -52);
  ctx.quadraticCurveTo(0, -44, -18, -52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b85524';
  ctx.fillRect(-19, -78, 38, 8);                               // belt
  ctx.fillStyle = '#f0c8a0';                                   // head
  ctx.beginPath(); ctx.arc(2, -136, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a30';                                   // beard
  ctx.beginPath(); ctx.arc(8, -128, 9, 0.2, Math.PI * 0.95); ctx.fill();
  ctx.fillStyle = '#e8b84b';                                   // sou'wester hat
  ctx.beginPath(); ctx.ellipse(0, -147, 27, 8, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -149, 15, Math.PI, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Rod: bends with charge power and fight tension.
  const bend = w.phase === 'charging' ? w.power / 100
    : w.phase === 'fight' ? clamp(w.fight.tension / 100, 0, 1.15)
    : w.phase === 'waiting' || w.phase === 'bite' ? 0.22 : 0.08;
  const handX = ax + 26, handY = ay - 96;
  const tipX = ROD_TIP.x + bend * 26, tipY = ROD_TIP.y + bend * 52;
  ctx.strokeStyle = '#5c4026';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ax - 8, ay - 78);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(lerp(handX, tipX, 0.55), lerp(handY, tipY, 0.55) - 16 + bend * 34, tipX, tipY);
  ctx.stroke();
  // Arms to the rod, reel.
  ctx.strokeStyle = '#c45f2a';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(ax + 12, ay - 108);
  ctx.quadraticCurveTo(ax + 30, ay - 104, handX + 6, handY + 4);
  ctx.stroke();
  ctx.fillStyle = '#2c3444';
  ctx.beginPath(); ctx.arc(handX + 12, handY + 12, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9d4dc';
  ctx.beginPath(); ctx.arc(handX + 12, handY + 12, 4, 0, Math.PI * 2); ctx.fill();
  return { tipX, tipY };
}

function drawLineAndBobber(ctx, w, tip) {
  const lineTo = (x, y, sag) => {
    ctx.strokeStyle = 'rgba(244,248,250,0.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo((tip.tipX + x) / 2, Math.max(tip.tipY, y) + sag, x, y);
    ctx.stroke();
  };
  if (w.bobber) {
    const b = w.bobber;
    let by = b.y;
    if (w.phase === 'waiting') {
      by += Math.sin(w.time * 2.4) * 3 - (w.nibbling > 0 ? Math.sin((0.45 - w.nibbling) / 0.45 * Math.PI) * 9 : 0);
    }
    if (w.phase === 'bite') by += 16 + Math.sin(w.time * 26) * 3;
    lineTo(b.x, by - 8, w.phase === 'casting' ? 26 : 8);
    // Bobber: red top, white belly, stem.
    ctx.fillStyle = '#f4f0e6';
    ctx.beginPath(); ctx.arc(b.x, by, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d93b2e';
    ctx.beginPath(); ctx.arc(b.x, by, 11, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(8,30,48,0.4)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(b.x, by, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#2c3444'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(b.x, by - 10); ctx.lineTo(b.x, by - 24); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(b.x, by - 27, 4.5, 0, Math.PI * 2); ctx.fill();
    if (w.phase === 'bite') {
      // The bite must read in a still frame: huge mark, rings, spray.
      const pop = 1 + Math.sin(w.time * 14) * 0.08;
      ctx.save();
      ctx.translate(b.x, by - 74);
      ctx.scale(pop, pop);
      ctx.font = '900 64px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 9;
      ctx.strokeStyle = '#7a1f14';
      ctx.strokeText('!', 0, 0);
      ctx.fillStyle = '#ffd166';
      ctx.fillText('!', 0, 0);
      ctx.restore();
    }
  }
  if (w.phase === 'fight' && w.fight) {
    const f = w.fight;
    const p = fishPoint(w);
    const surface = castPoint(f.dist);
    const len = clamp(120 + f.kg * 26, 130, 330);
    // Underwater shadow + the fish itself, leaping or thrashing at surface.
    ctx.fillStyle = 'rgba(8,30,48,0.3)';
    ctx.beginPath();
    ctx.ellipse(p.x, surface.y + 26, len * 0.42, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    const thrash = p.jump > 0 ? -0.5 + p.jump * 0.4 : Math.sin(w.time * 9) * 0.16;
    ctx.save();
    ctx.translate(p.x, p.jump > 0 ? p.y : surface.y - len * 0.1);
    ctx.rotate(thrash * (f.dir > 0 ? 1 : -1) * 0.6);
    ctx.translate(-p.x, -(p.jump > 0 ? p.y : surface.y - len * 0.1));
    drawFish(ctx, f.sp, p.x, p.jump > 0 ? p.y : surface.y - len * 0.1, len, -1, w.time * 1.6, { bend: 0.6 });
    ctx.restore();
    lineTo(p.x - len * 0.48, (p.jump > 0 ? p.y : surface.y - len * 0.1) - 4, 4);
    // Spray where it thrashes.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 14; i++) {
      const sx = p.x + Math.sin(i * 39.7 + w.time * 7) * len * 0.4;
      const sy = surface.y - Math.abs(Math.sin(i * 17.3 + w.time * 9)) * 26;
      ctx.beginPath(); ctx.arc(sx, sy, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function drawScene(ctx, w) {
  const sky = skyAt(w.dayT);
  drawSky(ctx, w, sky);
  drawWater(ctx, w, sky);
  drawSpotScenery(ctx, w);

  // Ripples and splash particles.
  for (const r of w.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${clamp(r.a, 0, 0.8)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tip = drawPierAndAngler(ctx, w);
  drawLineAndBobber(ctx, w, tip);
  ctx.fillStyle = 'rgba(240,250,255,0.92)';
  for (const p of w.splashes) {
    ctx.globalAlpha = clamp(p.life * 1.8, 0, 1);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Foreground water lip at the very bottom for depth.
  ctx.fillStyle = 'rgba(10,34,56,0.35)';
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 32) {
    ctx.lineTo(x, H - 26 + Math.sin(x * 0.016 + w.time * 1.3) * 7);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
}
