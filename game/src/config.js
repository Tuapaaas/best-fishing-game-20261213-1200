// Lantern Cove — shared constants: canvas geometry, the four fishing spots,
// the tackle shop catalogue, and the dawn-to-dusk colour script.

export const W = 1280;
export const H = 800;
export const HORIZON = 332;          // where sky meets water
export const PIER_X = 268;           // end of the pier / angler stands here
export const ROD_TIP = { x: 356, y: 318 };
export const DAY_SECONDS = 540;      // one full dawn-to-dusk day of play

// Each spot is a different bet: what lives there, how deep it runs, how
// likely the line is to snag, and the hours its fish feed hardest.
// hours: [from, to] in day fraction (0 = 06:00, 1 = 20:00).
export const SPOTS = [
  {
    id: 'reeds', name: 'Reed Shallows', key: '1', depth: '1–3 m', snag: 0.04,
    blurb: 'Warm shallows. Small fish, fast bites, dawn feeders.',
    zone: { x: 470, y: 520, rx: 150, ry: 46 }, hours: [0, 0.34],
  },
  {
    id: 'rocks', name: 'Lantern Rocks', key: '2', depth: '3–6 m', snag: 0.09,
    blurb: 'Rocky ledges under the lanterns. Steady mid-size fish.',
    zone: { x: 700, y: 486, rx: 160, ry: 44 }, hours: [0.18, 0.72],
  },
  {
    id: 'channel', name: 'Deep Channel', key: '3', depth: '8–14 m', snag: 0.02,
    blurb: 'The cold channel. Slow bites, heavy fish, needs a long cast.',
    zone: { x: 950, y: 446, rx: 175, ry: 40 }, hours: [0.34, 0.86],
  },
  {
    id: 'wreck', name: 'Sunken Wreck', key: '4', depth: '5–9 m', snag: 0.17,
    blurb: 'A drowned hull full of treasure fish — and snags. Dusk magic.',
    zone: { x: 1128, y: 548, rx: 128, ry: 52 }, hours: [0.62, 1],
  },
];

// Tackle: four upgrade tracks, three tiers each. Prices are in coins earned
// from selling the day's catch.
export const GEAR = [
  {
    id: 'rod', name: 'Rod', icon: 'rod',
    tiers: ['Bamboo Rod', 'Cedar Rod', 'Lanternwood Rod', 'Stormglass Rod'],
    prices: [0, 60, 160, 340],
    blurb: 'Longer casts reach deeper, richer water.',
  },
  {
    id: 'line', name: 'Line', icon: 'line',
    tiers: ['Twine Line', 'Braided Line', 'Silksteel Line', 'Moonthread Line'],
    prices: [0, 50, 140, 300],
    blurb: 'Forgives more tension before it snaps.',
  },
  {
    id: 'lure', name: 'Lure & Bait', icon: 'lure',
    tiers: ['Bread Crumb', 'Glow Grub', 'Ember Moth', 'Starlight Lure'],
    prices: [0, 45, 130, 290],
    blurb: 'Faster bites, rarer fish, wider hook window.',
  },
  {
    id: 'lantern', name: 'Lantern', icon: 'lantern',
    tiers: ['Candle Jar', 'Oil Lantern', 'Twin Lantern', 'Aurora Lantern'],
    prices: [0, 40, 120, 260],
    blurb: 'Draws fish at dawn/dusk; +value at dark.',
  },
];

// Sky script: keyframes across the day. Colours are [r,g,b] triples the
// renderer blends between, so the cove visibly changes mood as hours pass.
export const SKY_KEYS = [
  { t: 0.00, top: [43, 52, 96], mid: [196, 106, 92], low: [255, 183, 107], water: [38, 74, 104], deep: [16, 42, 66], sun: [255, 190, 110] },
  { t: 0.16, top: [74, 128, 190], mid: [168, 196, 224], low: [255, 222, 168], water: [44, 110, 150], deep: [20, 66, 102], sun: [255, 224, 150] },
  { t: 0.46, top: [62, 140, 214], mid: [150, 204, 238], low: [224, 242, 248], water: [36, 128, 168], deep: [18, 78, 118], sun: [255, 244, 200] },
  { t: 0.74, top: [84, 116, 188], mid: [232, 164, 120], low: [255, 196, 122], water: [42, 96, 140], deep: [20, 56, 94], sun: [255, 205, 120] },
  { t: 0.92, top: [44, 44, 92], mid: [172, 84, 104], low: [255, 138, 92], water: [34, 62, 102], deep: [14, 36, 64], sun: [255, 150, 90] },
  { t: 1.00, top: [24, 28, 64], mid: [84, 58, 104], low: [196, 96, 92], water: [24, 48, 84], deep: [10, 28, 52], sun: [255, 120, 80] },
];

export function skyAt(dayT) {
  const keys = SKY_KEYS;
  let a = keys[0], b = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) {
    if (dayT >= keys[i].t && dayT <= keys[i + 1].t) { a = keys[i]; b = keys[i + 1]; break; }
  }
  const span = Math.max(0.0001, b.t - a.t);
  const f = Math.max(0, Math.min(1, (dayT - a.t) / span));
  const mix = (ca, cb) => ca.map((v, i) => Math.round(v + (cb[i] - v) * f));
  return {
    top: mix(a.top, b.top), mid: mix(a.mid, b.mid), low: mix(a.low, b.low),
    water: mix(a.water, b.water), deep: mix(a.deep, b.deep), sun: mix(a.sun, b.sun),
  };
}

export const rgb = (c, alpha = 1) => `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;

// Day fraction -> "07:42" style clock (06:00 to 20:00).
export function clockText(dayT) {
  const mins = 360 + Math.round(dayT * 840);
  const hh = String(Math.floor(mins / 60)).padStart(2, '0');
  const mm = String(mins % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function phaseName(dayT) {
  if (dayT < 0.14) return 'Dawn';
  if (dayT < 0.36) return 'Morning';
  if (dayT < 0.58) return 'Midday';
  if (dayT < 0.8) return 'Afternoon';
  if (dayT < 0.95) return 'Dusk';
  return 'Last light';
}
