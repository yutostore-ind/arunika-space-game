// Arunika — rendering: everything the player sees, painted on one canvas.
// Procedural art only (no image files): a seeded starfield, nebulae, planets
// that read as places, a ship silhouette, and a HUD that fits the fiction.
import { W, H, TOP_BAR, MAP_BOTTOM, COLORS, SHIP } from './config.js';
import { SITES, STORY, makeStars, makeNebulae } from './world.js';

const stars = makeStars(1, 220, W, MAP_BOTTOM);
const nebulae = makeNebulae(1);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function bar(ctx, x, y, w, h, frac, color, label, text) {
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  roundRect(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.fillStyle = color;
  if (frac > 0) {
    roundRect(ctx, x, y, Math.max(6, w * frac), h, 4);
    ctx.fill();
  }
  ctx.fillStyle = COLORS.white;
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y - 9);
  ctx.textAlign = 'right';
  ctx.fillText(text, x + w, y - 9);
}

// One planet, drawn by kind: bands for the ocean world, glow for the
// volcanic one, a ring for the ice world, panels for the stations.
function drawSite(ctx, site, t, scanned) {
  const { x, y, r } = site;
  ctx.save();
  ctx.translate(x, y);

  if (site.kind === 'station' || site.kind === 'derelict') {
    // A station: a hub with spokes and blinking lights.
    ctx.strokeStyle = site.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.28, Math.sin(a) * r * 0.28);
      ctx.lineTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62);
      ctx.stroke();
    }
    const blink = Math.sin(t * 3) > 0;
    ctx.fillStyle = blink ? '#ff5e5e' : site.color;
    ctx.beginPath();
    ctx.arc(r * 0.55, -r * 0.4, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (site.kind === 'asteroids') {
    // A field: grey rocks drifting around a centre.
    for (let i = 0; i < 9; i++) {
      const a = (i * 0.7 + t * 0.05) % (Math.PI * 2);
      const d = r * (0.25 + ((i * 37) % 10) / 14);
      const px = Math.cos(a) * d;
      const py = Math.sin(a) * d * 0.8;
      ctx.fillStyle = i % 3 === 0 ? '#c7d0e8' : '#7d8aa8';
      ctx.beginPath();
      ctx.arc(px, py, 3 + ((i * 13) % 5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(154,167,199,0.5)';
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (site.kind === 'signal') {
    // The signal: a pulsing teal beacon with expanding rings.
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    ctx.fillStyle = site.color;
    ctx.globalAlpha = 0.25 + pulse * 0.35;
    ctx.beginPath();
    ctx.arc(0, 0, r * (0.7 + pulse * 0.3), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0b1226';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = site.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(94,230,200,${0.5 - pulse * 0.3})`;
    ctx.beginPath();
    ctx.arc(0, 0, r * (1 + pulse * 0.9), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = site.color;
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('~', 0, 5);
  } else {
    // A planet: a disc with bands, spots and a terminator shadow.
    const g = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
    g.addColorStop(0, site.color);
    g.addColorStop(1, '#0b1226');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    if (site.kind === 'ocean') {
      ctx.fillRect(-r, -r * 0.25, r * 2, r * 0.18);
      ctx.fillRect(-r, r * 0.3, r * 2, r * 0.14);
      ctx.fillStyle = 'rgba(20,60,40,0.5)';
      ctx.beginPath();
      ctx.ellipse(r * 0.3, r * 0.1, r * 0.42, r * 0.2, 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (site.kind === 'volcanic') {
      ctx.fillStyle = 'rgba(255,120,40,0.75)';
      ctx.beginPath();
      ctx.arc(-r * 0.3, r * 0.2, r * 0.16, 0, Math.PI * 2);
      ctx.arc(r * 0.35, -r * 0.25, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,200,90,0.8)';
      ctx.beginPath();
      ctx.arc(-r * 0.3, r * 0.2, r * 0.06, 0, Math.PI * 2);
      ctx.fill();
    } else if (site.kind === 'ice') {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.25, r * 0.3, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(-r, -r * 0.5, r * 2, r * 0.12);
    }
    ctx.fillStyle = 'rgba(5,7,15,0.45)';
    ctx.beginPath();
    ctx.arc(r * 0.55, -r * 0.2, r * 0.95, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // A scanned site wears a small check; the signal wears its lock state.
  if (scanned) {
    ctx.fillStyle = COLORS.lime;
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('✓', r + 2, -r - 2);
  }
  ctx.restore();

  // Name under the site, always readable.
  ctx.fillStyle = COLORS.white;
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(site.name, x, y + r + 6);
}

// The ship: a silhouette you know — a dart with a lit cockpit and an engine
// glow that flares while it thrusts.
function drawShip(ctx, state, t) {
  const ship = state.ship;
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle + Math.PI / 2);
  if (ship.thrusting) {
    const flick = 12 + Math.sin(t * 31) * 4;
    const g = ctx.createRadialGradient(0, 16, 0, 0, 16, flick + 14);
    g.addColorStop(0, 'rgba(255,180,84,0.9)');
    g.addColorStop(1, 'rgba(255,180,84,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-6, 14);
    ctx.lineTo(0, 14 + flick + 12);
    ctx.lineTo(6, 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#dfe6ff';
  ctx.strokeStyle = COLORS.amber;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(10, 12);
  ctx.lineTo(4, 8);
  ctx.lineTo(-4, 8);
  ctx.lineTo(-10, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.amber;
  ctx.beginPath();
  ctx.arc(0, -4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // A soft selection ring when the ship is docked.
  if (state.dockedAt) {
    ctx.strokeStyle = 'rgba(184,230,46,0.7)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(ship.x, ship.y, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

// The scan: a ring that closes on the site while the scan runs.
function drawScan(ctx, state) {
  if (!state.scan) return;
  const site = SITES.find((s) => s.id === state.scan.siteId);
  if (!site) return;
  const p = state.scan.t / state.scan.total;
  ctx.strokeStyle = COLORS.teal;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(site.x, site.y, site.r + 14, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = COLORS.teal;
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SCANNING ${Math.round(p * 100)}%`, site.x, site.y - site.r - 24);
}

export function draw(ctx, state, t, hoverSite) {
  // Space.
  const bg = ctx.createLinearGradient(0, 0, 0, MAP_BOTTOM);
  bg.addColorStop(0, COLORS.space1);
  bg.addColorStop(1, COLORS.space0);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, MAP_BOTTOM);
  for (const n of nebulae) {
    ctx.fillStyle = n.color;
    ctx.globalAlpha = n.a;
    ctx.beginPath();
    ctx.ellipse(n.x, n.y, n.rx, n.ry, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const s of stars) {
    ctx.globalAlpha = s.a * (0.75 + 0.25 * Math.sin(t * 1.5 + s.tw));
    ctx.fillStyle = '#dfe6ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Faint chart grid.
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  for (let x = 80; x < W; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, TOP_BAR);
    ctx.lineTo(x, MAP_BOTTOM);
    ctx.stroke();
  }
  for (let y = TOP_BAR + 60; y < MAP_BOTTOM; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Course line to the autopilot target.
  if (state.target) {
    const site = SITES.find((s) => s.id === state.target);
    if (site) {
      ctx.strokeStyle = 'rgba(255,180,84,0.65)';
      ctx.setLineDash([7, 7]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(state.ship.x, state.ship.y);
      ctx.lineTo(site.x, site.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  for (const site of SITES) {
    drawSite(ctx, site, t, !!state.scanned[site.id]);
  }
  drawScan(ctx, state);
  if (state.screen === 'play' || state.screen === 'end' || state.screen === 'over') {
    drawShip(ctx, state, t);
  }

  // Hovered site: its blurb, so the player can read before flying.
  const show = hoverSite || (state.dockedAt ? SITES.find((s) => s.id === state.dockedAt) : null);
  if (show && state.screen === 'play') {
    const locked = show.needsTriangulation && state.triangulation < show.needsTriangulation;
    const lines = [show.name + (state.scanned[show.id] ? ' — charted ✓' : ''), show.blurb];
    if (locked) lines.push(`Locked: triangulation ${state.triangulation}/${show.needsTriangulation}.`);
    ctx.font = '600 13px system-ui, sans-serif';
    const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 24;
    const h = 22 + lines.length * 18;
    const x = Math.max(8, Math.min(W - w - 8, show.x - w / 2));
    const y = Math.max(TOP_BAR + 8, Math.min(MAP_BOTTOM - h - 8, show.y - show.r - 26 - h));
    ctx.fillStyle = COLORS.panel;
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = COLORS.panelLine;
    ctx.stroke();
    ctx.fillStyle = COLORS.white;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    lines.forEach((l, i) => {
      ctx.fillStyle = i === 0 ? COLORS.amber : COLORS.white;
      ctx.fillText(l, x + 12, y + 10 + i * 18);
    });
  }

  drawTopBar(ctx, state);
  drawBottom(ctx, state, t);
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'end') drawEnding(ctx, state, true);
  if (state.screen === 'over') drawEnding(ctx, state, false);
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(5,7,15,0.82)';
  ctx.fillRect(0, 0, W, TOP_BAR);
  ctx.strokeStyle = COLORS.panelLine;
  ctx.beginPath();
  ctx.moveTo(0, TOP_BAR);
  ctx.lineTo(W, TOP_BAR);
  ctx.stroke();
  ctx.fillStyle = COLORS.amber;
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('ARUNIKA', 16, TOP_BAR / 2 + 1);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '500 12px system-ui, sans-serif';
  ctx.fillText('Survey ship · Arunika Reach', 110, TOP_BAR / 2 + 1);

  // Mission clock and chart, right-aligned.
  const mm = String(Math.floor(state.clock / 60)).padStart(2, '0');
  const ss = String(Math.floor(state.clock % 60)).padStart(2, '0');
  ctx.fillStyle = COLORS.white;
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`T+ ${mm}:${ss}`, W - 16, TOP_BAR / 2 - 8);
  ctx.fillStyle = COLORS.teal;
  ctx.fillText(`CHART ${Math.round(state.chart)}%`, W - 16, TOP_BAR / 2 + 10);
}

function drawBottom(ctx, state, t) {
  ctx.fillStyle = '#070b18';
  ctx.fillRect(0, MAP_BOTTOM, W, H - MAP_BOTTOM);
  ctx.strokeStyle = COLORS.panelLine;
  ctx.beginPath();
  ctx.moveTo(0, MAP_BOTTOM);
  ctx.lineTo(W, MAP_BOTTOM);
  ctx.stroke();

  // Resources, left.
  const bx = 16;
  const by = MAP_BOTTOM + 30;
  bar(ctx, bx, by, 220, 12, state.fuel / 100, state.fuel < 25 ? COLORS.red : COLORS.amber, 'FUEL', `${Math.round(state.fuel)}`);
  bar(ctx, bx, by + 38, 220, 12, state.hull / 100, state.hull < 30 ? COLORS.red : COLORS.teal, 'HULL', `${Math.round(state.hull)}`);
  ctx.fillStyle = COLORS.white;
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SALVAGE  ◈ ${state.salvage}`, bx, by + 66);
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(`TRIANGULATION  ${state.triangulation}/3`, bx + 150, by + 66);

  // The scan button, when a scan is possible.
  const canScan = state.screen === 'play' && !state.scan;
  ctx.fillStyle = canScan ? COLORS.teal : 'rgba(94,230,200,0.25)';
  roundRect(ctx, 300, MAP_BOTTOM + 22, 150, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#06231c';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.scan ? 'SCANNING…' : 'SCAN  [Space]', 375, MAP_BOTTOM + 43);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '500 11px system-ui, sans-serif';
  ctx.fillText('Click a planet to fly · WASD to thrust · M mute', 375, MAP_BOTTOM + 78);

  // The log, right: what was found, newest on top.
  const lx = 500;
  ctx.fillStyle = COLORS.muted;
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LOG — WHAT WAS FOUND', lx, MAP_BOTTOM + 18);
  ctx.font = '500 13px system-ui, sans-serif';
  const maxLogW = W - lx - 16;
  state.log.slice(0, 4).forEach((entry, i) => {
    ctx.fillStyle = entry.tone === 'win' ? COLORS.teal : entry.tone === 'good' ? COLORS.lime : COLORS.white;
    let text = '› ' + entry.text;
    while (text.length > 4 && ctx.measureText(text).width > maxLogW) {
      text = text.slice(0, -2) + '…';
    }
    ctx.fillText(text, lx, MAP_BOTTOM + 42 + i * 24);
  });
  if (state.log.length === 0) {
    ctx.fillStyle = COLORS.muted;
    ctx.fillText('› Nothing found yet. Fly to a planet and scan it.', lx, MAP_BOTTOM + 42);
  }

  // Hint line: a pill at the bottom of the map, clear of the log below.
  if (state.message && state.clock < state.messageUntil) {
    ctx.font = '600 13px system-ui, sans-serif';
    const w = ctx.measureText(state.message).width + 28;
    ctx.fillStyle = 'rgba(5,7,15,0.85)';
    roundRect(ctx, W / 2 - w / 2, MAP_BOTTOM - 30, w, 24, 12);
    ctx.fill();
    ctx.strokeStyle = COLORS.panelLine;
    ctx.stroke();
    ctx.fillStyle = COLORS.amber;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.message, W / 2, MAP_BOTTOM - 17);
  }
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(5,7,15,0.72)';
  ctx.fillRect(0, TOP_BAR, W, MAP_BOTTOM - TOP_BAR);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.amber;
  ctx.font = '700 54px system-ui, sans-serif';
  ctx.fillText('ARUNIKA', W / 2, 210);
  ctx.fillStyle = COLORS.teal;
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillText('— The Last Signal —', W / 2, 248);
  ctx.fillStyle = COLORS.white;
  ctx.font = '500 16px system-ui, sans-serif';
  STORY.forEach((line, i) => ctx.fillText(line, W / 2, 300 + i * 26));
  ctx.fillStyle = COLORS.muted;
  ctx.font = '500 14px system-ui, sans-serif';
  ctx.fillText('Click a planet to fly there. Scan it to learn what it holds.', W / 2, 372);
  ctx.fillText('Fuel is spent on thrust — Vesta Prime refuels you. Triangulate 3 sites to lock the signal.', W / 2, 396);
  ctx.fillStyle = COLORS.amber;
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText('Click anywhere to launch', W / 2, 452);
}

function drawEnding(ctx, state, won) {
  ctx.fillStyle = won ? 'rgba(6,35,28,0.78)' : 'rgba(40,8,8,0.78)';
  ctx.fillRect(0, TOP_BAR, W, MAP_BOTTOM - TOP_BAR);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? COLORS.teal : COLORS.red;
  ctx.font = '700 44px system-ui, sans-serif';
  ctx.fillText(won ? 'SURVEY COMPLETE' : 'MISSION LOST', W / 2, 210);
  ctx.fillStyle = COLORS.white;
  ctx.font = '500 17px system-ui, sans-serif';
  ctx.fillText(state.endReason || '', W / 2, 252);
  const mm = String(Math.floor(state.clock / 60)).padStart(2, '0');
  const ss = String(Math.floor(state.clock % 60)).padStart(2, '0');
  const stats = `Chart ${Math.round(state.chart)}%  ·  Discoveries ${state.discoveries}/7  ·  Salvage ◈ ${state.salvage}  ·  Time T+${mm}:${ss}  ·  Flights ${state.moves}`;
  ctx.fillText(stats, W / 2, 296);
  if (won) {
    ctx.fillStyle = COLORS.amber;
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText(`Survey rating: ${state.rating}`, W / 2, 340);
  }
  ctx.fillStyle = COLORS.muted;
  ctx.font = '500 14px system-ui, sans-serif';
  ctx.fillText('Press R to fly again', W / 2, 396);
}
