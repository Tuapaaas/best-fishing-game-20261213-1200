// The fish of Lantern Cove: twelve original species, each with its own
// silhouette, colours, pattern, temperament and price. The renderer draws
// every one from these parameters, so what you hook is what you see.
//
// spots: relative abundance per spot id. hours: feeding window (day
// fraction). fight: how hard it runs (0 gentle .. 1 brutal).
// shape: body length/height ratio, tail style, pattern style.

export const SPECIES = [
  {
    id: 'minnow', name: 'Ember Minnow', rarity: 'Common', kg: [0.08, 0.4],
    coins: 4, fight: 0.12, spots: { reeds: 10, rocks: 4, channel: 1, wreck: 2 },
    hours: [0, 0.5], shape: { ratio: 3.4, tail: 'fork', pattern: 'stripe' },
    colors: { body: '#e8843c', belly: '#ffd9a0', fin: '#c45a24', mark: '#8a3c14' },
    note: 'Glows like a coal in the shallows at first light.',
  },
  {
    id: 'perch', name: 'Reed Perch', rarity: 'Common', kg: [0.3, 1.2],
    coins: 9, fight: 0.28, spots: { reeds: 9, rocks: 6, channel: 2, wreck: 3 },
    hours: [0.05, 0.7], shape: { ratio: 2.5, tail: 'round', pattern: 'bands' },
    colors: { body: '#5d9c59', belly: '#e8f0c8', fin: '#d96f32', mark: '#2e5c33' },
    note: 'Striped ambusher that haunts the reed roots.',
  },
  {
    id: 'dace', name: 'Silver Dace', rarity: 'Common', kg: [0.2, 0.9],
    coins: 8, fight: 0.34, spots: { reeds: 6, rocks: 8, channel: 5, wreck: 2 },
    hours: [0.1, 0.85], shape: { ratio: 3.8, tail: 'fork', pattern: 'plain' },
    colors: { body: '#b9cdd6', belly: '#f4f8f8', fin: '#7fa3b5', mark: '#5d7f92' },
    note: 'A flash of tin foil that never stops moving.',
  },
  {
    id: 'bream', name: 'Lantern Bream', rarity: 'Uncommon', kg: [0.8, 2.6],
    coins: 18, fight: 0.42, spots: { reeds: 3, rocks: 9, channel: 4, wreck: 4 },
    hours: [0.15, 0.9], shape: { ratio: 1.9, tail: 'fan', pattern: 'scales' },
    colors: { body: '#d9a441', belly: '#f7e3ae', fin: '#a8742a', mark: '#8a5c1c' },
    note: 'Deep-bodied and gold; circles the lantern light.',
  },
  {
    id: 'pike', name: 'Cove Pike', rarity: 'Uncommon', kg: [1.2, 4.5],
    coins: 26, fight: 0.62, spots: { reeds: 5, rocks: 5, channel: 6, wreck: 3 },
    hours: [0, 0.45], shape: { ratio: 4.6, tail: 'fork', pattern: 'spots' },
    colors: { body: '#4c7a52', belly: '#dfe8c0', fin: '#37593d', mark: '#e8e4b8' },
    note: 'A green torpedo with a duckbill jaw. Dawn hunter.',
  },
  {
    id: 'trout', name: 'Dusk Trout', rarity: 'Uncommon', kg: [0.7, 3.0],
    coins: 24, fight: 0.58, spots: { reeds: 2, rocks: 7, channel: 7, wreck: 2 },
    hours: [0.55, 1], shape: { ratio: 3.2, tail: 'square', pattern: 'speckle' },
    colors: { body: '#7a6a9c', belly: '#f2d8d0', fin: '#c96a7a', mark: '#3c2f56' },
    note: 'Violet flanks, rose cheeks; rises as light fails.',
  },
  {
    id: 'catfish', name: 'Mudwhisker', rarity: 'Rare', kg: [2.0, 7.5],
    coins: 38, fight: 0.7, spots: { reeds: 2, rocks: 3, channel: 7, wreck: 6 },
    hours: [0.6, 1], shape: { ratio: 3.0, tail: 'round', pattern: 'plain' },
    colors: { body: '#5c5a72', belly: '#c9c4d4', fin: '#403e54', mark: '#2e2c40' },
    note: 'Whiskered bottom-dweller; pulls like a sunken log.',
  },
  {
    id: 'koi', name: 'Painted Koi', rarity: 'Rare', kg: [1.0, 4.0],
    coins: 55, fight: 0.5, spots: { reeds: 3, rocks: 4, channel: 2, wreck: 7 },
    hours: [0.2, 0.8], shape: { ratio: 2.7, tail: 'fan', pattern: 'patches' },
    colors: { body: '#f2ede2', belly: '#ffffff', fin: '#e8845c', mark: '#d94f30' },
    note: 'An escaped ornamental, worth a fortune alive.',
  },
  {
    id: 'eel', name: 'Glass Eel', rarity: 'Rare', kg: [0.5, 2.2],
    coins: 44, fight: 0.66, spots: { reeds: 1, rocks: 4, channel: 6, wreck: 8 },
    hours: [0.7, 1], shape: { ratio: 6.2, tail: 'ribbon', pattern: 'glow' },
    colors: { body: '#9fd8d2', belly: '#e6fffa', fin: '#5cb8ae', mark: '#2e8a80' },
    note: 'Translucent ribbon that lights the wreck at dusk.',
  },
  {
    id: 'sturgeon', name: 'Channel Sturgeon', rarity: 'Epic', kg: [5.0, 14.0],
    coins: 95, fight: 0.85, spots: { reeds: 0, rocks: 2, channel: 8, wreck: 3 },
    hours: [0.3, 0.9], shape: { ratio: 4.0, tail: 'shark', pattern: 'plates' },
    colors: { body: '#6a7a86', belly: '#e2e6e2', fin: '#4c5a64', mark: '#39464e' },
    note: 'Armoured giant of the deep channel. Bring strong line.',
  },
  {
    id: 'sailfin', name: 'Sunset Sailfin', rarity: 'Epic', kg: [2.5, 8.0],
    coins: 88, fight: 0.8, spots: { reeds: 0, rocks: 4, channel: 5, wreck: 5 },
    hours: [0.72, 1], shape: { ratio: 2.6, tail: 'fan', pattern: 'bands' },
    colors: { body: '#e86a4c', belly: '#ffd9a8', fin: '#8a3c6e', mark: '#5c2448' },
    note: 'Raises a violet sail and leaps into the sunset.',
  },
  {
    id: 'levi', name: 'Old Lanternjaw', rarity: 'Legendary', kg: [9.0, 22.0],
    coins: 220, fight: 0.97, spots: { reeds: 0, rocks: 1, channel: 3, wreck: 6 },
    hours: [0.82, 1], shape: { ratio: 3.1, tail: 'shark', pattern: 'glow' },
    colors: { body: '#2e4a6e', belly: '#b8d4e2', fin: '#1c324e', mark: '#ffd166' },
    note: 'The cove legend. A lantern glows in its jaw at last light.',
  },
];

export const speciesById = (id) => SPECIES.find((s) => s.id === id);

// Rarity ordering for log display and value tinting.
export const RARITY_RANK = { Common: 0, Uncommon: 1, Rare: 2, Epic: 3, Legendary: 4 };
export const RARITY_COLOR = {
  Common: '#b9cdd6', Uncommon: '#7fd08a', Rare: '#5cb8e8', Epic: '#c792ea', Legendary: '#ffd166',
};
