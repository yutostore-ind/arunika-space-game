// Arunika — the world: the star map's sites, the starfield, and the story
// each site tells when it is scanned. Every name, place and discovery here is
// original to this game.
import { mulberry32 } from './random.js';

// A site: where it sits on the map, how it looks, what scanning it finds.
// `effect` is what the discovery does (applied once, on the first scan).
// chart: survey percent the site is worth. hazard: hull lost on arrival.
export const SITES = [
  {
    id: 'vesta',
    name: 'Vesta Prime',
    kind: 'station',
    x: 150, y: 300,
    r: 30,
    color: '#ffb454',
    blurb: 'Home station. Dock here to refuel and repair.',
    discovery: 'Docked at Vesta Prime. Tanks full, hull patched, coffee hot.',
    effect: { refuel: true, repair: true },
    chart: 8,
  },
  {
    id: 'nusa',
    name: 'Nusa Biru',
    kind: 'ocean',
    x: 420, y: 170,
    r: 34,
    color: '#4aa8ff',
    blurb: 'An ocean world. Its ice can be cracked for fuel.',
    discovery: 'Water ice on Nusa Biru, cracked for fuel. +25 fuel.',
    effect: { fuel: 25 },
    chart: 12,
  },
  {
    id: 'tirta',
    name: 'Tirta',
    kind: 'ice',
    x: 700, y: 130,
    r: 26,
    color: '#bfe8ff',
    blurb: 'A frozen world. Something glints under the ice.',
    discovery: 'A survey cache under Tirta’s ice: old charts — and a relay fix. Triangulation +1.',
    effect: { salvage: 15, triangulate: 1 },
    chart: 12,
  },
  {
    id: 'sungai',
    name: 'Sungai Station',
    kind: 'derelict',
    x: 1010, y: 210,
    r: 28,
    color: '#c98a3a',
    blurb: 'A derelict station, dark for forty years. Its tanks may hold fuel.',
    discovery: 'Sungai Station’s reserve tanks: +40 fuel. And a relay log.',
    effect: { fuel: 40, triangulate: 1 },
    chart: 12,
  },
  {
    id: 'kawah',
    name: 'Kawah',
    kind: 'volcanic',
    x: 350, y: 460,
    r: 32,
    color: '#ff6b4a',
    blurb: 'A volcanic world. Rich ore — and heat that bites the hull.',
    discovery: 'Thermal ore on Kawah, hauled through the heat. +30 salvage, −10 hull.',
    effect: { salvage: 30, hull: -10 },
    chart: 12,
  },
  {
    id: 'karang',
    name: 'Batu Karang',
    kind: 'asteroids',
    x: 760, y: 430,
    r: 30,
    color: '#9aa7c7',
    blurb: 'An asteroid field. Ore drifts between the rocks — and the rocks drift too.',
    discovery: 'Ore pulled from Batu Karang — and a relay beacon in the rocks. +25 salvage, −5 hull, triangulation +1.',
    effect: { salvage: 25, hull: -5, triangulate: 1 },
    chart: 12,
  },
  {
    id: 'signal',
    name: 'Arunika Signal',
    kind: 'signal',
    x: 1130, y: 440,
    r: 30,
    color: '#5ee6c8',
    blurb: 'The lost colony ship Nusa, calling for forty years. Needs triangulation 3/3 to lock on.',
    discovery: 'The Nusa, found. Forty years of silence, answered. Survey complete.',
    effect: { win: true },
    chart: 32,
    needsTriangulation: 3,
  },
];

// The story the title screen tells, in two lines.
export const STORY = [
  'Forty years ago the colony ship Nusa vanished in the Arunika Reach.',
  'You are the cartographer sent to chart the sector — and answer its signal.',
];

// The starfield: seeded positions, sizes and brightness, so it never changes.
export function makeStars(seed, count, w, h) {
  const rnd = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rnd() * w,
      y: rnd() * h,
      r: 0.5 + rnd() * 1.6,
      a: 0.35 + rnd() * 0.65,
      tw: rnd() * Math.PI * 2,
    });
  }
  return stars;
}

// Nebula blobs: seeded soft ellipses painted behind the map.
export function makeNebulae(seed) {
  const rnd = mulberry32(seed + 7);
  const blobs = [];
  const colors = ['#1b2a52', '#3a1f4d', '#123a3a'];
  for (let i = 0; i < 5; i++) {
    blobs.push({
      x: 100 + rnd() * 1080,
      y: 60 + rnd() * 460,
      rx: 140 + rnd() * 180,
      ry: 60 + rnd() * 110,
      color: colors[i % colors.length],
      a: 0.16 + rnd() * 0.1,
    });
  }
  return blobs;
}

export function siteById(id) {
  return SITES.find((s) => s.id === id);
}
