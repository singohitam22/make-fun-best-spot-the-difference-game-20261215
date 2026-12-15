// Twinlight Atlas — input, game loop and deterministic screenshot modes.
// Screenshot states: ?shot=cover|hint|scene2|win&seed=1 freezes a prepared
// mid-game frame (markers placed, counter showing) so shots are reproducible.
import { SCENES } from './scenes.js';
import { createGame, startGame, startScene, clickAt, useHint, nextScene, tick, remaining } from './state.js';
import { draw, PANELS, footerButtons, overlayButton } from './render.js';
import { sounds, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = createGame();
const ui = {
  t: 0,
  message: '',
  messageKind: '',
  particles: [],
  misses: [],
  cursor: { panel: 0, x: 0.5, y: 0.5, visible: false },
  muted: false,
  lastBonus: 0,
};
let hintTimer = 0;
let frozen = false;

function burst(panel, nx, ny, colour = '#7bf1a8') {
  const cx = panel.x + nx * panel.w;
  const cy = panel.y + ny * panel.h;
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 40 + Math.random() * 110;
    ui.particles.push({
      x: cx, y: cy,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 30,
      r: 2 + Math.random() * 3.4,
      age: 0, life: 0.7 + Math.random() * 0.5,
      colour: i % 3 === 0 ? '#ffd166' : colour,
    });
  }
}

function burstBoth(diff) {
  for (const panel of PANELS) burst(panel, diff.x, diff.y);
}

function say(message, kind = '') {
  ui.message = message;
  ui.messageKind = kind;
}

function handleClickResult(ev, panelIndex, nx, ny) {
  if (ev.type === 'found') {
    burstBoth(ev.diff);
    sounds.find(game.combo);
    if (ev.complete) {
      ui.lastBonus = ev.bonus;
      if (game.status === 'win') {
        sounds.win();
        say(`Final difference found — ${ev.diff.label}!`, 'good');
      } else {
        sounds.levelComplete();
        say(`Scene complete! Time bonus +${ev.bonus}.`, 'good');
      }
    } else {
      say(`Spotted! ${capitalise(ev.diff.label)} (+${ev.points}) · ${remaining(game)} left`, 'good');
    }
  } else if (ev.type === 'already') {
    sounds.already();
    say('Already found that one — keep scanning.');
  } else if (ev.type === 'miss') {
    ui.misses.push({ panel: panelIndex, x: nx, y: ny, age: 0 });
    sounds.miss();
    if (game.status === 'lose') {
      sounds.lose();
      say('Out of time!', 'bad');
    } else {
      say(`Not there — ${ev.points} points, ${ev.seconds}s. ${remaining(game)} still hiding.`, 'bad');
    }
  }
}

function capitalise(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function doHint() {
  const ev = useHint(game);
  if (ev.type === 'hint') {
    hintTimer = 3.2;
    sounds.hint();
    say(`Hint: something changed inside the ring (${ev.points} points).`);
  } else if (ev.type === 'noHints') {
    say('No hints left in this scene.', 'bad');
  }
}

function doButton(id) {
  sounds.click();
  if (id === 'start' || id === 'again') {
    startGame(game);
    ui.particles = []; ui.misses = [];
    say(`Find ${SCENES[0].diffs.length} differences in ${SCENES[0].name}.`);
  } else if (id === 'next') {
    nextScene(game);
    ui.particles = []; ui.misses = [];
    say(`Find ${SCENES[game.sceneIndex].diffs.length} differences in ${SCENES[game.sceneIndex].name}.`);
  } else if (id === 'retry') {
    startScene(game, game.sceneIndex);
    ui.misses = [];
    say('Same pictures, fresh clock. You know where some of them hide…');
  } else if (id === 'restart') {
    startGame(game);
    ui.particles = []; ui.misses = [];
    say(`Back to ${SCENES[0].name}. Find ${SCENES[0].diffs.length} differences.`);
  } else if (id === 'hint') {
    doHint();
  } else if (id === 'mute') {
    ui.muted = setMuted(!isMuted());
    say(ui.muted ? 'Sound off.' : 'Sound on.');
  }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function inside(btn, x, y) {
  return btn && x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h;
}

canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  if (frozen) return;
  const { x, y } = canvasPoint(event);
  const overlay = overlayButton(game);
  if (overlay && inside(overlay, x, y)) { doButton(overlay.id); return; }
  if (overlay) return; // modal overlays swallow panel clicks
  for (const btn of footerButtons(game, ui.muted)) {
    if (inside(btn, x, y) && !btn.disabled) { doButton(btn.id); return; }
  }
  if (game.status !== 'playing') return;
  PANELS.forEach((panel, i) => {
    if (x >= panel.x && x <= panel.x + panel.w && y >= panel.y && y <= panel.y + panel.h) {
      const nx = (x - panel.x) / panel.w;
      const ny = (y - panel.y) / panel.h;
      ui.cursor = { panel: i, x: nx, y: ny, visible: false };
      handleClickResult(clickAt(game, nx, ny), i, nx, ny);
    }
  });
});

canvas.addEventListener('keydown', (event) => {
  if (frozen) return;
  const key = event.key;
  const step = event.shiftKey ? 0.012 : 0.035;
  if (key.startsWith('Arrow')) {
    event.preventDefault();
    ui.cursor.visible = true;
    if (key === 'ArrowLeft') ui.cursor.x = Math.max(0, ui.cursor.x - step);
    if (key === 'ArrowRight') ui.cursor.x = Math.min(1, ui.cursor.x + step);
    if (key === 'ArrowUp') ui.cursor.y = Math.max(0, ui.cursor.y - step);
    if (key === 'ArrowDown') ui.cursor.y = Math.min(1, ui.cursor.y + step);
  } else if (key === 'Tab') {
    event.preventDefault();
    ui.cursor.visible = true;
    ui.cursor.panel = 1 - ui.cursor.panel;
  } else if (key === 'Enter' || key === ' ') {
    event.preventDefault();
    if (game.status === 'playing' && ui.cursor.visible) {
      handleClickResult(clickAt(game, ui.cursor.x, ui.cursor.y), ui.cursor.panel, ui.cursor.x, ui.cursor.y);
    } else {
      const overlay = overlayButton(game);
      if (overlay) doButton(overlay.id);
    }
  } else if (key === 'h' || key === 'H') {
    doHint();
  } else if (key === 'r' || key === 'R') {
    doButton('restart');
  } else if (key === 'm' || key === 'M') {
    doButton('mute');
  } else if (key === 'n' || key === 'N') {
    if (game.status === 'levelComplete') doButton('next');
  }
});

// ------------------------------------------------------- screenshot modes ---
function prepareShot(name) {
  frozen = true;
  ui.t = 1.25;
  if (name === 'cover') {
    startGame(game);
    const diffs = SCENES[0].diffs;
    game.found = [diffs[0].id, diffs[3].id];
    game.finds = 2; game.clicks = 2; game.combo = 2; game.bestCombo = 2;
    game.score = 220;
    game.timeLeft = 127;
    say(`Spotted! ${capitalise(diffs[3].label)} (+120) · ${remaining(game)} left`, 'good');
    seedParticles(diffs[3]);
  } else if (name === 'hint') {
    startGame(game);
    startScene(game, 1);
    const diffs = SCENES[1].diffs;
    game.found = [diffs[1].id, diffs[4].id];
    game.finds = 9; game.clicks = 10; game.combo = 2; game.bestCombo = 4;
    game.score = 1180;
    game.timeLeft = 104;
    game.hintsLeft = 2;
    game.hintId = diffs[0].id;
    say('Hint: something changed inside the ring (-50 points).');
    seedParticles(diffs[4]);
  } else if (name === 'scene2') {
    startGame(game);
    startScene(game, 2);
    const diffs = SCENES[2].diffs;
    game.found = [diffs[0].id, diffs[2].id, diffs[5].id];
    game.finds = 17; game.clicks = 19; game.combo = 3; game.bestCombo = 5;
    game.score = 2310;
    game.timeLeft = 88;
    say(`Spotted! ${capitalise(diffs[5].label)} (+140) · ${remaining(game)} left`, 'good');
    seedParticles(diffs[5]);
  } else if (name === 'win') {
    startGame(game);
    startScene(game, SCENES.length - 1);
    game.found = SCENES[4].diffs.map((d) => d.id);
    game.status = 'win';
    game.finds = 35; game.clicks = 38; game.misses = 3;
    game.bestCombo = 7; game.hintsUsed = 1;
    game.score = 4860;
    game.totalTime = 612;
    game.timeLeft = 64;
    say('Final difference found — a duck paddled away!', 'good');
  } else if (name === 'roof' || name === 'canal') {
    // Extra preview states (not in shots.json) for checking the last scenes.
    const index = name === 'roof' ? 3 : 4;
    startGame(game);
    startScene(game, index);
    const diffs = SCENES[index].diffs;
    game.found = [diffs[0].id, diffs[1].id];
    game.finds = 2; game.clicks = 2; game.combo = 2; game.bestCombo = 2;
    game.score = 220;
    game.timeLeft = 127;
    say(`Spotted! ${capitalise(diffs[1].label)} (+120) · ${remaining(game)} left`, 'good');
    seedParticles(diffs[1]);
  }
}

function seedParticles(diff) {
  // Deterministic sparkle ring around the most recent find, both panels.
  for (const panel of PANELS) {
    const cx = panel.x + diff.x * panel.w;
    const cy = panel.y + diff.y * panel.h;
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const d = 34 + (i % 3) * 13;
      ui.particles.push({
        x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d,
        vx: 0, vy: 0, r: 2.4 + (i % 3), age: 0.18, life: 1,
        colour: i % 3 === 0 ? '#ffd166' : '#7bf1a8',
      });
    }
  }
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) prepareShot(shot);

// ------------------------------------------------------------------- loop ---
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) {
    ui.t += dt;
    const wasPlaying = game.status === 'playing';
    tick(game, dt);
    if (wasPlaying && game.status === 'lose') {
      sounds.lose();
      say('Out of time!', 'bad');
    }
    if (hintTimer > 0) {
      hintTimer -= dt;
      if (hintTimer <= 0) game.hintId = null;
    }
    for (const p of ui.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 190 * dt;
    }
    ui.particles = ui.particles.filter((p) => p.age < p.life);
    for (const fx of ui.misses) fx.age += dt;
    ui.misses = ui.misses.filter((fx) => fx.age < 0.9);
  }
  draw(ctx, game, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
canvas.focus();
