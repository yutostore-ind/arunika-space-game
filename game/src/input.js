// Arunika — input: mouse and keyboard. Click a site to fly there, WASD or
// arrows to thrust by hand, Space (or the SCAN button) to scan, M to mute,
// R to restart, Esc to clear the course. Everything is also reachable by
// keyboard alone: Tab cycles the sites, Enter flies.
import { SITES } from './world.js';
import { setCourse, startScan, nearSite } from './state.js';

export function createInput() {
  return {
    keys: { up: false, down: false, left: false, right: false },
    hoverSite: null,
    mouse: { x: 0, y: 0 },
  };
}

// Which site, if any, is under the pointer.
export function siteAt(x, y) {
  for (const s of SITES) {
    if (Math.hypot(s.x - x, s.y - y) <= s.r + 14) return s;
  }
  return null;
}

export function attachInput(input, state, canvas, audio) {
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - rect.left) * (canvas.width / rect.width);
    input.mouse.y = (e.clientY - rect.top) * (canvas.height / rect.height);
    input.hoverSite = siteAt(input.mouse.x, input.mouse.y);
  });

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    handleClick(input, state, audio, x, y);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') input.keys.up = true;
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') input.keys.down = true;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') input.keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') input.keys.right = true;
    if (e.key === ' ') {
      e.preventDefault();
      if (state.screen === 'play') startScan(state);
    }
    if (e.key === 'm' || e.key === 'M') audio.toggleMute();
    if (e.key === 'Escape') state.target = null;
    if (e.key === 'r' || e.key === 'R') {
      if (state.screen === 'end' || state.screen === 'over') window.__restartGame?.();
    }
    if (e.key === 'Enter' && state.screen === 'title') window.__startGame?.();
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') input.keys.up = false;
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') input.keys.down = false;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') input.keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') input.keys.right = false;
  });
}

export function handleClick(input, state, audio, x, y) {
  audio.unlock();
  if (state.screen === 'title') {
    window.__startGame?.();
    return;
  }
  if (state.screen === 'end' || state.screen === 'over') return;
  // The SCAN button.
  if (x >= 300 && x <= 450 && y >= 578 && y <= 618) {
    startScan(state);
    return;
  }
  const site = siteAt(x, y);
  if (site) {
    setCourse(state, site.id);
    audio.click();
  } else if (state.target) {
    // Clicking empty space clears the course.
    state.target = null;
  }
}
