// Arunika — screenshot staging: `?shot=start|play|scan|end&seed=1` puts the
// game into a deterministic state by playing its own rules (finishScan,
// setCourse), then paints twice and sets window.__shotReady for the capture
// script. Every staged state is one a real player can reach.
import { createState, addLog, setCourse, finishScan } from './state.js';
import { siteById } from './world.js';

function stagePlay(state) {
  state.screen = 'play';
  state.clock = 245;
  // Two sites already charted, through the real scan rules.
  finishScan(state, 'tirta');
  finishScan(state, 'sungai');
  state.fuel = 72;
  state.ship.x = 560;
  state.ship.y = 240;
  state.ship.vx = 120;
  state.ship.vy = -40;
  state.ship.angle = Math.atan2(-40, 120);
  state.ship.thrusting = true;
  setCourse(state, 'nusa');
  addLog(state, 'Course set for Nusa Biru. Ice means fuel.', 'info');
}

function stageScan(state) {
  state.screen = 'play';
  state.clock = 512;
  finishScan(state, 'nusa');
  finishScan(state, 'tirta');
  finishScan(state, 'sungai');
  state.fuel = 58;
  state.hull = 90;
  const kawah = siteById('kawah');
  state.ship.x = kawah.x + 20;
  state.ship.y = kawah.y - 10;
  state.ship.vx = 0;
  state.ship.vy = 0;
  state.ship.angle = Math.PI / 2;
  state.dockedAt = 'kawah';
  // A scan mid-flight, exactly as the game creates one.
  state.scan = { siteId: 'kawah', t: 1.5, total: 2.5 };
}

function stageEnd(state) {
  state.screen = 'play';
  state.clock = 498;
  finishScan(state, 'vesta');
  finishScan(state, 'nusa');
  finishScan(state, 'tirta');
  finishScan(state, 'sungai');
  finishScan(state, 'kawah');
  finishScan(state, 'karang');
  state.fuel = 34;
  state.hull = 85;
  const signal = siteById('signal');
  state.ship.x = signal.x - 40;
  state.ship.y = signal.y - 20;
  state.ship.angle = Math.atan2(20, 40);
  state.dockedAt = 'signal';
  // The final scan, through the real rules: it ends the game.
  finishScan(state, 'signal');
}

export function stageShot(state, shot) {
  if (shot === 'play') stagePlay(state);
  else if (shot === 'scan') stageScan(state);
  else if (shot === 'end') stageEnd(state);
  // 'start' (or anything else) keeps the fresh title screen.
}
