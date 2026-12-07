// Arunika — configuration: canvas size, colours, tuning. One place for the
// numbers the rest of the game reads, so balancing is an edit here, not a hunt.
export const W = 1280;
export const H = 720;
export const TOP_BAR = 46; // y of the map's top edge
export const MAP_BOTTOM = 556; // y of the map's bottom edge
export const MAP_H = MAP_BOTTOM - TOP_BAR;

// Colours: deep space, warm amber for the ship and UI, teal for the log.
export const COLORS = {
  space0: '#05070f',
  space1: '#0b1226',
  nebulaA: '#1b2a52',
  nebulaB: '#3a1f4d',
  grid: 'rgba(120,160,255,0.07)',
  amber: '#ffb454',
  amberDim: '#c98a3a',
  teal: '#5ee6c8',
  lime: '#b8e62e',
  red: '#ff6b5e',
  white: '#eef2ff',
  muted: '#93a0c4',
  panel: 'rgba(10,16,34,0.88)',
  panelLine: 'rgba(140,170,255,0.28)',
};

// Ship tuning.
export const SHIP = {
  accel: 340, // px/s^2 of thrust
  maxSpeed: 260, // px/s
  damping: 0.4, // 1/s velocity decay (drift you can see, but it settles)
  radius: 14,
  fuelPerPx: 0.03, // fuel burned per pixel flown: a full tour costs ~60, so the route is a decision
  dockRadius: 46, // distance at which the ship is docked at a site
  scanRange: 78, // distance at which scanning is offered
  scanSeconds: 2.5,
};

// Starting resources.
export const START = {
  fuel: 100,
  hull: 100,
  salvage: 0,
  chart: 0,
};
