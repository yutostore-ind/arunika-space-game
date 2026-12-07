// Arunika — game state: the ship, its resources, the log of what was found,
// and the rules that turn a flight into a decision. No drawing here; render.js
// reads this state and paints it.
import { SHIP, START } from './config.js';
import { SITES, siteById } from './world.js';

export function createState() {
  return {
    screen: 'title', // title | play | end | over
    ship: { x: 150, y: 300, vx: 0, vy: 0, angle: -Math.PI / 2, thrusting: false },
    target: null, // site id the autopilot is flying to, or null
    fuel: START.fuel,
    hull: START.hull,
    salvage: START.salvage,
    chart: START.chart,
    triangulation: 0,
    scanned: {}, // site id -> true once its discovery is logged
    log: [], // { text, tone } newest first, capped
    clock: 0, // mission seconds
    scan: null, // { siteId, t, total } while a scan runs
    dockedAt: 'vesta',
    discoveries: 0,
    message: null, // short hint line under the map
    messageUntil: 0,
    rating: null, // set on the ending screen
    endReason: null,
    moves: 0, // flights taken, for the ending screen
  };
}

export function addLog(state, text, tone = 'info') {
  state.log.unshift({ text, tone });
  if (state.log.length > 5) state.log.length = 5;
}

export function say(state, text, seconds = 4) {
  state.message = text;
  state.messageUntil = state.clock + seconds;
}

// Distance between the ship and a site.
export function distTo(state, site) {
  const dx = site.x - state.ship.x;
  const dy = site.y - state.ship.y;
  return Math.hypot(dx, dy);
}

// The nearest site within scan range, if any.
export function nearSite(state) {
  let best = null;
  let bestD = Infinity;
  for (const s of SITES) {
    const d = distTo(state, s);
    if (d < bestD) {
      bestD = d;
      best = s;
    }
  }
  return bestD <= SHIP.scanRange ? best : null;
}

// Fly to a site: the autopilot steers, the player watches the fuel gauge.
export function setCourse(state, siteId) {
  const site = siteById(siteId);
  if (!site || state.screen !== 'play') return false;
  state.target = siteId;
  state.moves += 1;
  state.dockedAt = null;
  say(state, `Course set: ${site.name}. Watch the fuel.`, 3);
  return true;
}

// One simulation step (dt seconds). Thrust, drift, fuel, docking, scanning.
export function step(state, dt, keys) {
  if (state.screen !== 'play') return;
  state.clock += dt;
  const ship = state.ship;

  // Manual thrust (WASD / arrows) cancels the autopilot.
  let ax = 0;
  let ay = 0;
  if (keys.up) ay -= 1;
  if (keys.down) ay += 1;
  if (keys.left) ax -= 1;
  if (keys.right) ax += 1;
  if (ax !== 0 || ay !== 0) {
    state.target = null;
    const len = Math.hypot(ax, ay);
    ax /= len;
    ay /= len;
  } else if (state.target) {
    // Autopilot: thrust toward the target, brake as it closes in.
    const site = siteById(state.target);
    const dx = site.x - ship.x;
    const dy = site.y - ship.y;
    const d = Math.hypot(dx, dy);
    const speed = Math.hypot(ship.vx, ship.vy);
    const brake = Math.min(1, d / 140);
    const want = SHIP.maxSpeed * brake;
    if (speed < want || d > 60) {
      ax = dx / d;
      ay = dy / d;
    } else {
      // Coasting in: damp the velocity so the ship settles at the dock.
      ship.vx *= Math.pow(0.02, dt);
      ship.vy *= Math.pow(0.02, dt);
    }
  }

  ship.thrusting = ax !== 0 || ay !== 0;
  if (ship.thrusting) {
    ship.vx += ax * SHIP.accel * dt;
    ship.vy += ay * SHIP.accel * dt;
    const speed = Math.hypot(ship.vx, ship.vy);
    if (speed > SHIP.maxSpeed) {
      ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
      ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
    }
    ship.angle = Math.atan2(ay, ax);
  }

  // Drift: velocity decays slowly, so thrust is visible and the ship glides.
  const damp = Math.exp(-SHIP.damping * dt);
  ship.vx *= damp;
  ship.vy *= damp;
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // Fuel is spent on the route itself: every pixel flown costs fuel,
  // so a long detour is a decision, not a free wander.
  const speedNow = Math.hypot(ship.vx, ship.vy);
  if (speedNow > 1) state.fuel = Math.max(0, state.fuel - speedNow * dt * SHIP.fuelPerPx);
  // Keep the ship on the map.
  ship.x = Math.max(20, Math.min(1260, ship.x));
  ship.y = Math.max(60, Math.min(540, ship.y));

  // Docking: slow and close to a site counts as docked, and docking
  // latches the ship in place (it stops drifting past the planet).
  const near = nearSite(state);
  if (near && Math.hypot(ship.vx, ship.vy) < 60) {
    if (state.target === near.id) state.target = null;
    // Latch only on the transition into the dock: zeroing the velocity
    // every frame would pin the ship to its home station forever.
    if (state.dockedAt !== near.id) {
      state.dockedAt = near.id;
      ship.vx = 0;
      ship.vy = 0;
    }
  } else if (state.dockedAt) {
    // Leaving the dock clears it: a docked flag must not survive the flight.
    const dockedSite = siteById(state.dockedAt);
    if (dockedSite && distTo(state, dockedSite) > SHIP.scanRange) state.dockedAt = null;
  }

  // Docked at home: tanks fill and the hull is patched at once.
  if (state.dockedAt === 'vesta' && (state.fuel < 100 || state.hull < 100)) {
    state.fuel = 100;
    state.hull = 100;
    addLog(state, 'Docked at Vesta Prime. Tanks full, hull patched.', 'good');
  }

  // Scanning runs on its own clock once started.
  if (state.scan) {
    state.scan.t += dt;
    if (state.scan.t >= state.scan.total) {
      finishScan(state, state.scan.siteId);
      state.scan = null;
    }
  }

  // Stranded: out of fuel and barely moving, away from any station.
  if (state.fuel <= 0 && Math.hypot(ship.vx, ship.vy) < 5 && !nearSite(state) && state.dockedAt !== 'vesta') {
    endGame(state, 'over', 'Out of fuel, adrift between the stars.');
  }
  if (state.hull <= 0) {
    endGame(state, 'over', 'Hull failure. The Arunika is lost.');
  }
}

// Start a scan of the site the ship is near. The signal needs triangulation.
export function startScan(state) {
  if (state.screen !== 'play' || state.scan) return false;
  const site = nearSite(state);
  if (!site) {
    say(state, 'Nothing in scan range. Fly closer to a planet or a station.', 3);
    return false;
  }
  if (site.needsTriangulation && state.triangulation < site.needsTriangulation) {
    say(state, `${site.name} is locked: triangulation ${state.triangulation}/${site.needsTriangulation}. Scan other sites first.`, 4);
    return false;
  }
  if (state.scanned[site.id] && site.id !== 'vesta') {
    say(state, `${site.name} is already charted.`, 3);
    return false;
  }
  state.scan = { siteId: site.id, t: 0, total: SHIP.scanSeconds };
  return true;
}

// A scan finished: log the discovery, apply its effect, count the chart.
export function finishScan(state, siteId) {
  const site = siteById(siteId);
  if (!site) return;
  if (siteId === 'vesta') {
    state.fuel = 100;
    state.hull = 100;
    addLog(state, site.discovery, 'good');
    if (!state.scanned.vesta) {
      state.scanned.vesta = true;
      state.chart += site.chart;
      state.discoveries += 1;
    }
    return;
  }
  if (state.scanned[siteId]) return;
  state.scanned[siteId] = true;
  state.discoveries += 1;
  state.chart = Math.min(100, state.chart + site.chart);
  addLog(state, site.discovery, site.effect.win ? 'win' : 'good');
  const e = site.effect;
  if (e.fuel) state.fuel = Math.min(100, state.fuel + e.fuel);
  if (e.salvage) state.salvage += e.salvage;
  if (e.hull) state.hull = Math.max(0, state.hull + e.hull);
  if (e.triangulate) {
    state.triangulation += e.triangulate;
    addLog(state, `Triangulation ${state.triangulation}/3 — the signal is getting closer.`, 'info');
  }
  if (e.win) {
    endGame(state, 'end', 'The Nusa, found.');
  }
}

// Ending screen: a rating from time and chart, so a fast full survey scores best.
export function endGame(state, screen, reason) {
  state.screen = screen;
  state.endReason = reason;
  state.scan = null;
  state.target = null;
  if (screen === 'end') {
    const minutes = state.clock / 60;
    state.rating = state.chart >= 100 && minutes < 6 ? 'S' : state.chart >= 100 && minutes < 10 ? 'A' : state.chart >= 90 ? 'B' : 'C';
  }
}

