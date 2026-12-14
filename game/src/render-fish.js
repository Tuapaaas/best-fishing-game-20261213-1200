// Procedural fish art. Every species is drawn from its parameters in
// species.js — body proportions, tail style, pattern and colours — with a
// swimming wiggle, so a pike never looks like a bream and the legendary
// Lanternjaw glows. No images anywhere; this is all canvas paths.
//
// drawFish(ctx, species, x, y, length, dir, t, opts)
//   dir: 1 faces right, -1 faces left. opts: { alpha, silhouette, bend }

export function drawFish(ctx, sp, x, y, length, dir, t, opts = {}) {
  const { ratio, tail, pattern } = sp.shape;
  const h = length / ratio;
  const wig = Math.sin(t * 7 + x * 0.01) * length * 0.045;
  const bend = (opts.bend ?? 0) * length * 0.1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = opts.alpha ?? 1;
  const body = opts.silhouette ? 'rgba(10,34,54,0.55)' : sp.colors.body;
  const belly = opts.silhouette ? 'rgba(10,34,54,0.35)' : sp.colors.belly;
  const fin = opts.silhouette ? 'rgba(10,34,54,0.5)' : sp.colors.fin;
  const mark = opts.silhouette ? 'rgba(10,34,54,0.6)' : sp.colors.mark;

  // Tail first, behind the body, sweeping with the wiggle.
  ctx.fillStyle = fin;
  ctx.beginPath();
  const tx = -length * 0.42, tw = length * 0.3;
  if (tail === 'fork') {
    ctx.moveTo(tx, 0);
    ctx.quadraticCurveTo(tx - tw * 0.7, -h * 0.75 + wig, tx - tw, -h * 0.95 + wig);
    ctx.quadraticCurveTo(tx - tw * 0.45, wig * 0.6, tx - tw, h * 0.95 + wig);
    ctx.quadraticCurveTo(tx - tw * 0.7, h * 0.75 + wig, tx, 0);
  } else if (tail === 'fan' || tail === 'round') {
    const spread = tail === 'fan' ? 1.15 : 0.85;
    ctx.moveTo(tx, 0);
    ctx.quadraticCurveTo(tx - tw, -h * spread + wig, tx - tw * 1.05, wig);
    ctx.quadraticCurveTo(tx - tw, h * spread + wig, tx, 0);
  } else if (tail === 'shark') {
    ctx.moveTo(tx, 0);
    ctx.quadraticCurveTo(tx - tw * 0.5, -h * 1.25 + wig, tx - tw * 1.1, -h * 1.35 + wig);
    ctx.quadraticCurveTo(tx - tw * 0.55, -h * 0.15 + wig, tx - tw * 0.8, h * 0.55 + wig);
    ctx.quadraticCurveTo(tx - tw * 0.3, h * 0.35, tx, 0);
  } else if (tail === 'ribbon') {
    ctx.moveTo(tx, -h * 0.3);
    ctx.quadraticCurveTo(tx - tw * 1.4, -h * 0.5 + wig * 1.6, tx - tw * 1.9, wig * 1.8);
    ctx.quadraticCurveTo(tx - tw * 1.4, h * 0.5 + wig * 1.6, tx, h * 0.3);
  } else { // square
    ctx.moveTo(tx, -h * 0.28);
    ctx.lineTo(tx - tw * 0.85, -h * 0.8 + wig);
    ctx.lineTo(tx - tw * 0.85, h * 0.8 + wig);
    ctx.lineTo(tx, h * 0.28);
  }
  ctx.closePath();
  ctx.fill();

  // Dorsal fin (the Sailfin's is huge and violet).
  const sail = sp.id === 'sailfin';
  ctx.beginPath();
  ctx.moveTo(-length * 0.22, -h * 0.42);
  ctx.quadraticCurveTo(-length * 0.02, -h * (sail ? 1.7 : 0.95), length * 0.16, -h * 0.4);
  ctx.quadraticCurveTo(-length * 0.04, -h * 0.52, -length * 0.22, -h * 0.42);
  ctx.fill();

  // Body: a plump teardrop, nose at +x.
  const bodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(length * 0.5, bend * 0.3);
    ctx.bezierCurveTo(length * 0.34, -h * 0.62, -length * 0.1, -h * 0.58, -length * 0.44, -h * 0.1 + wig * 0.4);
    ctx.bezierCurveTo(-length * 0.3, h * 0.34 + wig * 0.3, length * 0.05, h * 0.58, length * 0.34, h * 0.34);
    ctx.quadraticCurveTo(length * 0.5, h * 0.16, length * 0.5, bend * 0.3);
    ctx.closePath();
  };
  const grad = ctx.createLinearGradient(0, -h * 0.6, 0, h * 0.6);
  grad.addColorStop(0, body);
  grad.addColorStop(0.62, body);
  grad.addColorStop(1, belly);
  bodyPath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(8,30,48,0.35)';
  ctx.lineWidth = Math.max(1.5, length * 0.012);
  ctx.stroke();

  // Pattern, clipped inside the body.
  ctx.save();
  bodyPath();
  ctx.clip();
  ctx.fillStyle = mark;
  ctx.strokeStyle = mark;
  if (pattern === 'bands') {
    for (let i = 0; i < 5; i++) {
      const bx = length * (0.3 - i * 0.17);
      ctx.globalAlpha *= 0.75;
      ctx.beginPath();
      ctx.ellipse(bx, 0, length * 0.045, h * 0.62, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha /= 0.75;
    }
  } else if (pattern === 'stripe') {
    ctx.globalAlpha *= 0.8;
    ctx.fillRect(-length * 0.45, -h * 0.12, length * 0.95, h * 0.2);
    ctx.globalAlpha /= 0.8;
  } else if (pattern === 'spots' || pattern === 'speckle') {
    const n = pattern === 'spots' ? 16 : 30;
    for (let i = 0; i < n; i++) {
      const px = length * (0.38 - ((i * 37) % 80) / 100);
      const py = Math.sin(i * 2.39) * h * 0.34;
      ctx.beginPath();
      ctx.arc(px, py, length * (pattern === 'spots' ? 0.028 : 0.014), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pattern === 'patches') {
    const blobs = [[0.3, -0.18, 0.13], [0.02, 0.14, 0.16], [-0.28, -0.1, 0.12], [0.16, 0.3, 0.09]];
    for (const [bx, by, br] of blobs) {
      ctx.beginPath();
      ctx.ellipse(length * bx, h * by, length * br, h * br * 1.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pattern === 'scales' || pattern === 'plates') {
    ctx.lineWidth = Math.max(1, length * 0.008);
    ctx.globalAlpha *= 0.45;
    const rows = pattern === 'plates' ? 3 : 4;
    for (let r = 0; r < rows; r++) {
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(length * (0.36 - i * 0.12), -h * 0.3 + r * h * 0.2, length * 0.055, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
    }
    ctx.globalAlpha /= 0.45;
  } else if (pattern === 'glow') {
    // A row of lantern dots along the flank.
    for (let i = 0; i < 7; i++) {
      const px = length * (0.36 - i * 0.12);
      const py = Math.sin(i * 1.1 + t * 3) * h * 0.08;
      const glow = ctx.createRadialGradient(px, py, 0, px, py, length * 0.07);
      glow.addColorStop(0, 'rgba(255,225,150,0.95)');
      glow.addColorStop(1, 'rgba(255,225,150,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py, length * 0.07, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = mark;
    }
  }
  ctx.restore();

  // Pectoral fin, gill curve, eye, mouth.
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(length * 0.16, h * 0.12);
  ctx.quadraticCurveTo(length * 0.02, h * 0.62, -length * 0.08, h * 0.5);
  ctx.quadraticCurveTo(length * 0.04, h * 0.2, length * 0.16, h * 0.12);
  ctx.fill();
  if (!opts.silhouette) {
    ctx.strokeStyle = 'rgba(8,30,48,0.4)';
    ctx.lineWidth = Math.max(1.5, length * 0.014);
    ctx.beginPath();
    ctx.arc(length * 0.3, 0, h * 0.42, -1.1, 1.1);
    ctx.stroke();
    // Whiskers for the Mudwhisker, a lantern lure for Old Lanternjaw.
    if (sp.id === 'catfish') {
      ctx.strokeStyle = mark;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(length * 0.48, h * 0.08 * s);
        ctx.quadraticCurveTo(length * 0.68, h * 0.3 * s, length * 0.6, h * 0.62 * s);
        ctx.stroke();
      }
    }
    if (sp.id === 'levi') {
      ctx.strokeStyle = '#1c324e';
      ctx.beginPath();
      ctx.moveTo(length * 0.34, -h * 0.5);
      ctx.quadraticCurveTo(length * 0.62, -h * 0.95, length * 0.72, -h * 0.55);
      ctx.stroke();
      const lg = ctx.createRadialGradient(length * 0.72, -h * 0.45, 0, length * 0.72, -h * 0.45, length * 0.16);
      lg.addColorStop(0, 'rgba(255,230,160,1)');
      lg.addColorStop(0.35, 'rgba(255,200,100,0.75)');
      lg.addColorStop(1, 'rgba(255,200,100,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(length * 0.72, -h * 0.45, length * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#10222e';
    ctx.beginPath();
    ctx.arc(length * 0.36, -h * 0.14, Math.max(2, length * 0.032), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(length * 0.37, -h * 0.17, Math.max(1, length * 0.012), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(8,30,48,0.55)';
    ctx.lineWidth = Math.max(1.5, length * 0.012);
    ctx.beginPath();
    ctx.arc(length * 0.46, h * 0.1, length * 0.05, 0.4, 2.2);
    ctx.stroke();
  }
  ctx.restore();
}
