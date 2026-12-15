// Twin Lanterns — a spot-the-difference game. Two near-identical pictures sit
// side by side; click (or mark with the keyboard reticle) every spot where
// they differ before the lanterns burn down. Three scenes of rising
// difficulty, combo scoring, a handful of hints, and a gentle time pressure.

import { LEVELS, PANEL_W, PANEL_H } from './levels.js';
import { drawScene } from './scenes.js';
import { playFind, playMiss, playHint, playWin, playLose, setMuted, isMuted } from './audio.js';

const W = 1280, H = 720;
const PANEL_Y = 104;
const PANEL_X = [36, 656];
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const state = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  combo: 0,
  lastFindAt: -99,
  mistakes: 0,
  hintsLeft: 3,
  timeLeft: 150,
  phase: 'playing', // playing | won | lost | paused
  elapsed: 0,
  hintId: null,
  hintUntil: 0,
  particles: [],
  floaters: [],
  misses: [],
  toast: '',
  toastUntil: 0,
  reticle: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  hover: null,
  shakeUntil: 0,
};

function level() { return LEVELS[state.levelIndex]; }
function remaining() { return level().diffs.length - state.found.size; }

function announce(text) { statusEl.textContent = text; }
function toast(text, seconds = 2.6) {
  state.toast = text;
  state.toastUntil = state.elapsed + seconds;
}

function startLevel(index, keepScore = false) {
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.found = new Set();
  state.combo = 0;
  state.mistakes = 0;
  state.hintsLeft = level().hints;
  state.timeLeft = level().time;
  state.phase = 'playing';
  state.hintId = null;
  state.particles = [];
  state.floaters = [];
  state.misses = [];
  if (!keepScore) state.score = 0;
  toast(`${level().name} — find ${level().diffs.length} differences`, 3);
  announce(`${level().name}. Find ${level().diffs.length} differences.`);
}

function burst(panelX, x, y) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 40 + Math.random() * 130;
    state.particles.push({
      x: panelX + x, y: PANEL_Y + y,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50,
      life: 0.9, age: 0,
      color: ['#ffd166', '#7fe0d4', '#ff8fa3', '#fdf3e0'][i % 4],
      r: 2 + Math.random() * 3.4,
    });
  }
}

function markAt(panel, x, y) {
  if (state.phase !== 'playing') return;
  const diff = level().diffs.find(d =>
    !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 10);
  if (diff) {
    state.found.add(diff.id);
    const quick = state.elapsed - state.lastFindAt < 9;
    state.combo = quick ? state.combo + 1 : 0;
    state.lastFindAt = state.elapsed;
    const points = 100 + state.combo * 25;
    state.score += points;
    if (state.hintId === diff.id) state.hintId = null;
    for (const px of PANEL_X) burst(px, diff.x, diff.y);
    state.floaters.push({ x: PANEL_X[panel] + diff.x, y: PANEL_Y + diff.y - diff.r - 8,
                          text: `+${points}`, age: 0 });
    playFind(state.combo);
    announce(`Found ${diff.label}. ${remaining()} remain.`);
    if (remaining() === 0) winLevel();
    else if (remaining() === 1) toast('One difference left…', 2);
  } else {
    // Clicking an already-found spot is free; anywhere else costs time.
    const already = level().diffs.some(d =>
      state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 10);
    if (already) return;
    state.mistakes += 1;
    state.combo = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.score = Math.max(0, state.score - 30);
    state.misses.push({ panel, x, y, age: 0 });
    state.shakeUntil = state.elapsed + 0.32;
    playMiss();
    toast('Not there — minus 5 seconds', 1.6);
    announce(`No difference there. ${remaining()} remain.`);
    if (state.timeLeft <= 0) loseLevel();
  }
}

function useHint() {
  if (state.phase !== 'playing') return;
  if (state.hintsLeft <= 0) { toast('No hints left', 1.8); return; }
  const open = level().diffs.filter(d => !state.found.has(d.id));
  if (!open.length) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hintId = pick.id;
  state.hintUntil = state.elapsed + 1.8;
  playHint();
  toast('A lantern glows near one difference…', 2);
}

function winLevel() {
  state.phase = 'won';
  const bonus = Math.round(state.timeLeft) * 5;
  state.score += bonus;
  playWin();
  announce(`${level().name} complete. Time bonus ${bonus}. Score ${state.score}.`);
}

function loseLevel() {
  state.phase = 'lost';
  state.timeLeft = 0;
  playLose();
  announce(`Time up. ${remaining()} differences remained.`);
}

function stars() {
  if (state.mistakes === 0 && state.timeLeft > level().time * 0.35) return 3;
  if (state.mistakes <= 3) return 2;
  return 1;
}

/* ---------------- drawing ---------------- */

function rr(x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function text(str, x, y, size, color, align = 'left', weight = '600') {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

const buttons = [];
function button(id, x, y, w, h, label, opts = {}) {
  buttons.push({ id, x, y, w, h });
  rr(x, y, w, h, h / 2, opts.fill || 'rgba(255,244,220,0.10)');
  ctx.strokeStyle = opts.stroke || 'rgba(255,217,140,0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 17, opts.color || '#f7ead2', 'center');
}

function drawHeader() {
  text('🏮 Twin Lanterns', 36, 34, 34, '#ffe9b0', 'left', '700');
  text(`${level().name} · ${level().subtitle}`, 38, 68, 17, '#c9bce0');

  // the counter: found, total, and how many remain, with a pip per difference
  const total = level().diffs.length;
  rr(432, 14, 416, 66, 18, 'rgba(255,244,220,0.08)');
  ctx.strokeStyle = 'rgba(255,217,140,0.4)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(432, 14, 416, 66, 18); ctx.stroke();
  text(`${state.found.size} of ${total} found`, 640, 38, 27, '#fdf3e0', 'center', '700');
  text(remaining() === 0 ? 'every difference found!' : `${remaining()} still to find`,
       640, 66, 16, '#ffd166', 'center');
  const pipW = Math.min(26, 380 / total);
  const pipX = 640 - (total * pipW) / 2;
  level().diffs.forEach((d, i) => {
    ctx.beginPath();
    ctx.arc(pipX + pipW * (i + 0.5), 87, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = state.found.has(d.id) ? '#ffd166' : 'rgba(255,244,220,0.22)';
    ctx.fill();
  });

  const secs = Math.max(0, Math.ceil(state.timeLeft));
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  const urgent = state.phase === 'playing' && state.timeLeft < 30;
  text('TIME', 1096, 26, 13, '#c9bce0', 'right');
  text(clock, 1096, 54, 34, urgent && Math.sin(state.elapsed * 6) > 0 ? '#ff8fa3' : '#fdf3e0', 'right', '700');
  text('SCORE', 1244, 26, 13, '#c9bce0', 'right');
  text(String(state.score), 1244, 54, 30, '#ffd166', 'right', '700');
  if (state.combo > 0 && state.phase === 'playing') {
    text(`combo ×${state.combo + 1}`, 1244, 82, 16, '#7fe0d4', 'right');
  }

  // time bar across the top of the pictures
  const frac = Math.max(0, state.timeLeft / level().time);
  rr(36, 96, 1208, 5, 2.5, 'rgba(255,244,220,0.14)');
  if (frac > 0) rr(36, 96, 1208 * frac, 5, 2.5, urgent ? '#ff6b7a' : '#ffd166');
}

function drawPanel(panel, t) {
  const x = PANEL_X[panel];
  ctx.save();
  rr(x - 4, PANEL_Y - 4, PANEL_W + 8, PANEL_H + 8, 14, '#2b2448');
  ctx.strokeStyle = 'rgba(255,217,140,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x - 4, PANEL_Y - 4, PANEL_W + 8, PANEL_H + 8, 14); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(x, PANEL_Y, PANEL_W, PANEL_H, 10); ctx.clip();
  ctx.translate(x, PANEL_Y);
  const changed = panel === 1 ? new Set(level().diffs.map(d => d.id)) : new Set();
  drawScene(ctx, level().id, changed, t);

  // markers on every difference found, in both pictures
  for (const d of level().diffs) {
    if (state.found.has(d.id)) {
      const pulse = 1 + 0.05 * Math.sin(t * 3 + d.x);
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * pulse + 5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,209,102,0.45)'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(d.x + d.r * 0.72, d.y - d.r * 0.72, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#2a9d8f'; ctx.fill();
      ctx.strokeStyle = '#fdf3e0'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(d.x + d.r * 0.72 - 5, d.y - d.r * 0.72);
      ctx.lineTo(d.x + d.r * 0.72 - 1, d.y - d.r * 0.72 + 4);
      ctx.lineTo(d.x + d.r * 0.72 + 6, d.y - d.r * 0.72 - 5);
      ctx.stroke();
    } else if (state.phase === 'lost') {
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.strokeStyle = '#ff6b7a'; ctx.lineWidth = 3.5;
      ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([]);
    }
  }

  // hint glow
  if (state.hintId && state.elapsed < state.hintUntil) {
    const d = level().diffs.find(v => v.id === state.hintId);
    if (d) {
      const k = (state.hintUntil - state.elapsed) / 1.8;
      const r = d.r + 26 * (1 - k) + 6 * Math.sin(t * 10);
      ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(127,224,212,${0.35 + 0.5 * k})`; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.arc(d.x, d.y, r + 12, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(127,224,212,${0.25 * k})`; ctx.lineWidth = 3; ctx.stroke();
    }
  }

  // miss marks fade out
  for (const m of state.misses) {
    if (m.panel !== panel) continue;
    const a = Math.max(0, 1 - m.age / 0.9);
    ctx.strokeStyle = `rgba(255,107,122,${a})`; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 11, m.y - 11); ctx.lineTo(m.x + 11, m.y + 11);
    ctx.moveTo(m.x + 11, m.y - 11); ctx.lineTo(m.x - 11, m.y + 11);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFooter() {
  LEVELS.forEach((lv, i) => {
    const active = i === state.levelIndex;
    button(`level-${i}`, 36 + i * 172, 606, 158, 44,
           `${i + 1} · ${['Harbor Dawn', 'Night Market', 'Observatory'][i]}`,
           { fill: active ? 'rgba(255,209,102,0.22)' : 'rgba(255,244,220,0.07)',
             color: active ? '#ffe9b0' : '#c9bce0', size: 16 });
  });
  text('Click a difference in either picture · arrows + Enter · H hint · R restart · P pause',
       640, 672, 16, '#a99cc4', 'center');
  button('hint', 806, 606, 128, 44, `💡 Hint ×${state.hintsLeft}`);
  button('restart', 948, 606, 128, 44, '↺ Restart');
  button('pause', 1090, 606, 154, 44, state.phase === 'paused' ? '▶ Resume' : '⏸ Pause');
  if (state.toast && state.elapsed < state.toastUntil) {
    const a = Math.min(1, (state.toastUntil - state.elapsed) / 0.5);
    ctx.globalAlpha = a;
    const w = ctx.measureText(state.toast).width;
    rr(640 - w / 2 - 90, 586, w + 180, 34, 17, 'rgba(23,18,38,0.82)');
    text(state.toast, 640, 604, 17, '#ffe9b0', 'center');
    ctx.globalAlpha = 1;
  }
}

function drawOverlay() {
  if (state.phase === 'playing') return;
  ctx.fillStyle = 'rgba(18,13,34,0.62)';
  ctx.fillRect(0, 0, W, H);
  rr(390, 196, 500, 308, 24, '#241d42');
  ctx.strokeStyle = 'rgba(255,217,140,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(390, 196, 500, 308, 24); ctx.stroke();
  if (state.phase === 'paused') {
    text('Paused', 640, 268, 44, '#ffe9b0', 'center', '700');
    text('The lanterns wait for you.', 640, 316, 19, '#c9bce0', 'center');
    button('resume', 520, 356, 240, 54, '▶ Resume', { size: 20 });
  } else if (state.phase === 'won') {
    const n = stars();
    text('★'.repeat(n) + '☆'.repeat(3 - n), 640, 252, 46, '#ffd166', 'center');
    text(`${level().name} complete!`, 640, 306, 36, '#ffe9b0', 'center', '700');
    text(`All ${level().diffs.length} differences found · ${state.mistakes} miss${state.mistakes === 1 ? '' : 'es'} · score ${state.score}`,
         640, 348, 18, '#e8dcf4', 'center');
    if (state.levelIndex < LEVELS.length - 1) {
      button('next', 500, 386, 280, 54, `Next: ${LEVELS[state.levelIndex + 1].name} →`, { size: 19 });
    } else {
      text('You lit every lantern. Play again?', 640, 404, 19, '#7fe0d4', 'center');
      button('again', 520, 428, 240, 50, '↺ Play again', { size: 19 });
    }
  } else {
    text('The lanterns burned down', 640, 262, 36, '#ff8fa3', 'center', '700');
    text(`${remaining()} difference${remaining() === 1 ? '' : 's'} remained — circled in red.`,
         640, 312, 19, '#e8dcf4', 'center');
    text(`Score ${state.score}`, 640, 348, 19, '#ffd166', 'center');
    button('retry', 520, 386, 240, 54, '↺ Try again', { size: 20 });
  }
}

function draw(t) {
  buttons.length = 0;
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1d1736'); bg.addColorStop(1, '#2c2148');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // faint paper lanterns drifting in the backdrop
  for (let i = 0; i < 9; i++) {
    const x = 70 + i * 145 + 18 * Math.sin(t * 0.4 + i * 2.1);
    const y = 640 + 26 * Math.sin(t * 0.6 + i * 1.3);
    ctx.beginPath(); ctx.ellipse(x, y, 13, 17, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,179,107,0.13)'; ctx.fill();
  }
  ctx.save();
  if (state.elapsed < state.shakeUntil) {
    const k = (state.shakeUntil - state.elapsed) / 0.32;
    ctx.translate(Math.sin(state.elapsed * 90) * 5 * k, 0);
  }
  drawHeader();
  drawPanel(0, t);
  drawPanel(1, t);
  ctx.restore();

  // hover / keyboard reticle
  const focus = state.hover || (state.reticle.visible ? state.reticle : null);
  if (focus && state.phase === 'playing') {
    const cx = PANEL_X[focus.panel] + focus.x;
    const cy = PANEL_Y + focus.y;
    ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(253,243,224,0.9)'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166'; ctx.fill();
  }

  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / 1.1);
    text(f.text, f.x, f.y - f.age * 42, 24, '#ffd166', 'center', '700');
  }
  ctx.globalAlpha = 1;

  drawFooter();
  drawOverlay();
}

/* ---------------- input ---------------- */

function toGame(event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - r.left) / r.width * W,
    y: (event.clientY - r.top) / r.height * H,
  };
}
function panelAt(x, y) {
  for (let panel = 0; panel < 2; panel++) {
    const px = x - PANEL_X[panel], py = y - PANEL_Y;
    if (px >= 0 && px <= PANEL_W && py >= 0 && py <= PANEL_H) return { panel, x: px, y: py };
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  const p = toGame(event);
  state.hover = panelAt(p.x, p.y);
});
canvas.addEventListener('pointerleave', () => { state.hover = null; });
canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const p = toGame(event);
  const hit = buttons.find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (hit) { pressButton(hit.id); return; }
  const spot = panelAt(p.x, p.y);
  if (spot) {
    state.reticle = { ...spot, visible: false };
    markAt(spot.panel, spot.x, spot.y);
  }
});

function pressButton(id) {
  if (id.startsWith('level-')) startLevel(Number(id.slice(6)));
  else if (id === 'hint') useHint();
  else if (id === 'restart' || id === 'retry') startLevel(state.levelIndex, true);
  else if (id === 'pause') togglePause();
  else if (id === 'resume') togglePause();
  else if (id === 'next') startLevel(state.levelIndex + 1, true);
  else if (id === 'again') startLevel(0);
}
function togglePause() {
  if (state.phase === 'playing') state.phase = 'paused';
  else if (state.phase === 'paused') state.phase = 'playing';
}

canvas.addEventListener('keydown', (event) => {
  const key = event.key;
  const step = event.shiftKey ? 42 : 14;
  const r = state.reticle;
  if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
    r.visible = true; state.hover = null;
    if (key === 'ArrowLeft') r.x -= step;
    if (key === 'ArrowRight') r.x += step;
    if (key === 'ArrowUp') r.y -= step;
    if (key === 'ArrowDown') r.y += step;
    if (r.x < 0 && r.panel === 1) { r.panel = 0; r.x += PANEL_W; }
    if (r.x > PANEL_W && r.panel === 0) { r.panel = 1; r.x -= PANEL_W; }
    r.x = Math.max(0, Math.min(PANEL_W, r.x));
    r.y = Math.max(0, Math.min(PANEL_H, r.y));
    event.preventDefault();
  } else if (key === 'Enter' || key === ' ') {
    if (state.phase === 'won') pressButton(state.levelIndex < LEVELS.length - 1 ? 'next' : 'again');
    else if (state.phase === 'lost') pressButton('retry');
    else if (state.phase === 'paused') togglePause();
    else { r.visible = true; markAt(r.panel, r.x, r.y); }
    event.preventDefault();
  } else if (key === 'h' || key === 'H') useHint();
  else if (key === 'r' || key === 'R') startLevel(state.levelIndex, true);
  else if (key === 'p' || key === 'P' || key === 'Escape') togglePause();
  else if (key === 'm' || key === 'M') {
    setMuted(!isMuted());
    toast(isMuted() ? 'Sound off' : 'Sound on', 1.4);
  } else if (key >= '1' && key <= '3') startLevel(Number(key) - 1);
});

/* ---------------- screenshot presets & main loop ---------------- */

// ?shot=cover|play|garden|win freezes a representative moment so the maker
// can photograph the game exactly as it plays (see shots.json).
function applyShot(name) {
  const presets = {
    cover:  { level: 1, found: 4, timeLeft: 104, score: 1240, combo: 2, hints: 2 },
    play:   { level: 0, found: 2, timeLeft: 118, score: 450, combo: 1, hints: 3 },
    garden: { level: 2, found: 6, timeLeft: 132, score: 1980, combo: 3, hints: 1 },
    win:    { level: 1, found: 9, timeLeft: 64, score: 2310, combo: 0, hints: 2 },
  };
  const p = presets[name];
  if (!p) return false;
  startLevel(p.level);
  level().diffs.slice(0, p.found).forEach(d => state.found.add(d.id));
  state.timeLeft = p.timeLeft;
  state.score = p.score;
  state.combo = p.combo;
  state.hintsLeft = p.hints;
  state.toast = '';
  if (name === 'win') state.phase = 'won';
  if (name === 'cover') {
    const d = level().diffs[5];
    state.reticle = { panel: 1, x: d.x + 56, y: d.y + 30, visible: true };
  }
  return true;
}

if (!applyShot(shotMode)) {
  const start = Number(params.get('level') || 1);
  startLevel(Number.isFinite(start) ? start - 1 : 0);
}
canvas.focus();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotMode) {
    if (state.phase === 'playing') {
      state.elapsed += dt;
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) loseLevel();
    } else if (state.phase === 'won' || state.phase === 'lost') {
      state.elapsed += dt;
    }
    for (const p of state.particles) {
      p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt;
    }
    state.particles = state.particles.filter(p => p.age < p.life);
    for (const f of state.floaters) f.age += dt;
    state.floaters = state.floaters.filter(f => f.age < 1.1);
    for (const m of state.misses) m.age += dt;
    state.misses = state.misses.filter(m => m.age < 0.9);
  }
  draw(shotMode ? 2.4 : state.elapsed);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
