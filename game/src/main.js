// Arunika — boot and loop: creates the state, wires input and sound, runs
// the simulation at a fixed step, and paints every frame. In shot mode
// (`?shot=...&seed=1`) it stages one deterministic state, paints twice, and
// sets window.__shotReady for the capture script.
import { W, H } from './config.js';
import { createState, step, startScan } from './state.js';
import { draw } from './render.js';
import { createInput, attachInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = parseInt(params.get('seed') || '1', 10);

let state = createState();
const input = createInput();
const audio = createAudio();

window.__startGame = () => {
  if (state.screen !== 'title') return;
  state.screen = 'play';
  state.clock = 0;
  audio.unlock();
  audio.chime();
};
window.__restartGame = () => {
  // Mutate the same object the input handlers close over.
  Object.assign(state, createState());
  state.screen = 'play';
  audio.unlock();
};
window.__game = {
  get screen() { return state.screen; },
  get fuel() { return state.fuel; },
  get hull() { return state.hull; },
  get chart() { return state.chart; },
  get triangulation() { return state.triangulation; },
  get discoveries() { return state.discoveries; },
  get log() { return state.log.map((e) => e.text); },
  get ship() { return { x: state.ship.x, y: state.ship.y }; },
  get dockedAt() { return state.dockedAt; },
  get target() { return state.target; },
  state: () => state,
  scan: () => startScan(state),
};

attachInput(input, state, canvas, audio);

if (shot) {
  stageShot(state, shot);
  // Paint twice (fonts, first frame) then signal readiness.
  draw(ctx, state, 1.2, null);
  draw(ctx, state, 1.2, null);
  window.__shotReady = true;
} else {
  let last = performance.now();
  let t = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    if (state.screen === 'play') {
      step(state, dt, input.keys);
      audio.setThrust(state.ship.thrusting);
    } else {
      audio.setThrust(false);
    }
    draw(ctx, state, t, input.hoverSite);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
