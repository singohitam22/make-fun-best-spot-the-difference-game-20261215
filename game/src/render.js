// Twinlight Atlas — all screen drawing: header HUD, the twin panels,
// markers, particles, footer controls and overlays. Canvas is 1280x800.
import { SCENES } from './scenes.js';
import { remaining, accuracy, starRating } from './state.js';
import { drawScene } from './art.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANELS = [
  { x: 24, y: 118, w: 600, h: 560, label: 'ORIGINAL' },
  { x: 656, y: 118, w: 600, h: 560, label: 'THE TWIN' },
];

const INK = '#f6ecd9';
const MUTED = '#b8b3d9';
const GOLD = '#ffd166';
const LIME = '#7bf1a8';

export function footerButtons(game, muted) {
  const buttons = [
    { id: 'hint', x: 24, y: 716, w: 196, h: 48, label: `Hint (H) · ${game.hintsLeft} left`, disabled: game.hintsLeft <= 0 || game.status !== 'playing' },
    { id: 'restart', x: 234, y: 716, w: 160, h: 48, label: 'Restart (R)' },
    { id: 'mute', x: 408, y: 716, w: 170, h: 48, label: muted ? 'Sound: off (M)' : 'Sound: on (M)' },
  ];
  if (game.status === 'levelComplete') {
    buttons.push({ id: 'next', x: 592, y: 716, w: 230, h: 48, label: 'Next scene (Enter) ▸', primary: true });
  }
  return buttons;
}

export function overlayButton(game) {
  if (game.status === 'title') return { id: 'start', x: 490, y: 560, w: 300, h: 62, label: 'Start the atlas ▸' };
  if (game.status === 'levelComplete') return { id: 'next', x: 490, y: 520, w: 300, h: 62, label: 'Next scene ▸' };
  if (game.status === 'win') return { id: 'again', x: 490, y: 566, w: 300, h: 58, label: 'Play again (R)' };
  if (game.status === 'lose') return { id: 'retry', x: 490, y: 540, w: 300, h: 62, label: 'Try this scene again' };
  return null;
}

function rr(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function text(ctx, str, x, y, font, colour, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawHeader(ctx, game) {
  const g = ctx.createLinearGradient(0, 0, 0, 108);
  g.addColorStop(0, '#241f4d');
  g.addColorStop(1, '#171233');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 108);
  ctx.fillStyle = 'rgba(255,209,102,0.85)';
  ctx.fillRect(0, 106, VIEW_W, 2);

  text(ctx, 'Twinlight Atlas', 28, 34, '700 34px Georgia, "Times New Roman", serif', INK);
  const sc = SCENES[game.sceneIndex];
  text(ctx, `Chapter ${game.sceneIndex + 1} — ${sc.name}`, 29, 70, '600 18px system-ui, sans-serif', GOLD);
  text(ctx, sc.blurb, 29, 92, 'italic 14px Georgia, serif', MUTED);

  // The counter the whole game hangs on: big, centred, unmissable.
  const left = remaining(game);
  rr(ctx, 452, 14, 376, 80, 18, left === 0 ? '#1d5c3a' : '#312a63');
  ctx.strokeStyle = left === 0 ? LIME : GOLD;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(452, 14, 376, 80, 18);
  ctx.stroke();
  text(ctx, left === 0 ? 'All differences found!' : `Differences left: ${left}`,
    640, 44, '800 34px system-ui, sans-serif', left === 0 ? LIME : '#ffffff', 'center');
  // Found pips under the counter.
  const total = sc.diffs.length;
  for (let i = 0; i < total; i++) {
    const x = 640 + (i - (total - 1) / 2) * 26;
    ctx.beginPath();
    ctx.arc(x, 76, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < game.found.length ? LIME : 'rgba(255,255,255,0.18)';
    ctx.fill();
    if (i < game.found.length) {
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x - 4, 76);
      ctx.lineTo(x - 1, 79.5);
      ctx.lineTo(x + 4.5, 72);
      ctx.stroke();
    }
  }

  // Score / timer / hints, right side.
  text(ctx, 'SCORE', 1168, 24, '700 12px system-ui, sans-serif', MUTED, 'right');
  text(ctx, String(game.score), 1168, 50, '800 32px system-ui, sans-serif', '#ffffff', 'right');
  if (game.combo >= 2) text(ctx, `combo x${game.combo}`, 1168, 78, '700 15px system-ui, sans-serif', GOLD, 'right');
  const urgent = game.timeLeft <= 20 && game.status === 'playing';
  text(ctx, 'TIME', 1252, 24, '700 12px system-ui, sans-serif', MUTED, 'right');
  text(ctx, fmtTime(game.timeLeft), 1252, 50, '800 32px system-ui, sans-serif', urgent ? '#ff8fa3' : '#ffffff', 'right');
  const frac = Math.max(0, Math.min(1, game.timeLeft / sc.seconds));
  rr(ctx, 1184, 70, 68, 8, 4, 'rgba(255,255,255,0.16)');
  if (frac > 0) rr(ctx, 1184, 70, 68 * frac, 8, 4, urgent ? '#ff5d73' : '#2ec4b6');
  text(ctx, `hints ${'●'.repeat(game.hintsLeft)}${'○'.repeat(3 - game.hintsLeft)}`,
    1252, 94, '600 14px system-ui, sans-serif', MUTED, 'right');
}

function drawMarker(ctx, x, y, t, index) {
  const pulse = 1 + Math.sin(t * 3.2 + index) * 0.07;
  const r = 31 * pulse;
  ctx.beginPath();
  ctx.arc(x, y, r + 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20,40,26,0.85)';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = LIME;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r - 6, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Number badge so the pair of rings is easy to match across panels.
  ctx.beginPath();
  ctx.arc(x + r * 0.72, y - r * 0.72, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#14532d';
  ctx.fill();
  ctx.strokeStyle = LIME;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, String(index + 1), x + r * 0.72, y - r * 0.72 + 1, '800 14px system-ui, sans-serif', '#ffffff', 'center');
}

function drawHintRing(ctx, game, panel, t) {
  if (!game.hintId) return;
  const diff = SCENES[game.sceneIndex].diffs.find((d) => d.id === game.hintId);
  if (!diff) return;
  // Coarse area only: the ring is offset from the true spot, never centred.
  let hash = 0;
  for (const ch of diff.id) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  const angle = (hash / 997) * Math.PI * 2;
  const cx = panel.x + diff.x * panel.w + Math.cos(angle) * 34;
  const cy = panel.y + diff.y * panel.h + Math.sin(angle) * 34;
  const r = 92 + Math.sin(t * 4) * 6;
  ctx.save();
  ctx.beginPath();
  ctx.rect(panel.x, panel.y, panel.w, panel.h);
  ctx.clip();
  ctx.setLineDash([12, 9]);
  ctx.lineDashOffset = -t * 30;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20,50,60,0.8)';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#4ce0e6';
  ctx.lineWidth = 4.5;
  ctx.stroke();
  ctx.setLineDash([]);
  rr(ctx, cx - 34, cy - r - 16, 68, 26, 13, '#0e4a52');
  text(ctx, 'HINT', cx, cy - r - 2, '800 15px system-ui, sans-serif', '#a5f3fc', 'center');
  ctx.restore();
}

function drawPanels(ctx, game, ui) {
  const sc = SCENES[game.sceneIndex];
  PANELS.forEach((panel, variant) => {
    // Frame + drop shadow.
    rr(ctx, panel.x - 5, panel.y - 5, panel.w + 10, panel.h + 10, 16, 'rgba(0,0,0,0.45)');
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 12);
    ctx.clip();
    ctx.translate(panel.x, panel.y);
    drawScene(ctx, sc.id, variant, ui.t);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,209,102,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 12);
    ctx.stroke();
    // Panel tag.
    rr(ctx, panel.x + 12, panel.y + 12, variant === 0 ? 112 : 92, 28, 14, 'rgba(16,12,40,0.78)');
    text(ctx, panel.label, panel.x + 12 + (variant === 0 ? 56 : 46), panel.y + 27,
      '800 14px system-ui, sans-serif', GOLD, 'center');
    // Found markers appear on BOTH pictures.
    game.found.forEach((id, i) => {
      const diff = sc.diffs.find((d) => d.id === id);
      if (diff) drawMarker(ctx, panel.x + diff.x * panel.w, panel.y + diff.y * panel.h, ui.t, i);
    });
    drawHintRing(ctx, game, panel, ui.t);
    // Recent misclick X.
    for (const fx of ui.misses) {
      if (fx.panel !== variant) continue;
      const a = Math.max(0, 1 - fx.age / 0.9);
      const x = panel.x + fx.x * panel.w;
      const y = panel.y + fx.y * panel.h;
      ctx.strokeStyle = `rgba(255,77,94,${a})`;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y + 15);
      ctx.moveTo(x + 15, y - 15); ctx.lineTo(x - 15, y + 15);
      ctx.stroke();
    }
    // Keyboard cursor.
    if (ui.cursor.visible && ui.cursor.panel === variant && game.status === 'playing') {
      const x = panel.x + ui.cursor.x * panel.w;
      const y = panel.y + ui.cursor.y * panel.h;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 28, y); ctx.lineTo(x - 10, y);
      ctx.moveTo(x + 10, y); ctx.lineTo(x + 28, y);
      ctx.moveTo(x, y - 28); ctx.lineTo(x, y - 10);
      ctx.moveTo(x, y + 10); ctx.lineTo(x, y + 28);
      ctx.stroke();
    }
  });
  // Centre divider medallion.
  ctx.beginPath();
  ctx.arc(640, 398, 27, 0, Math.PI * 2);
  ctx.fillStyle = '#241f4d';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text(ctx, 'vs', 640, 399, 'italic 700 20px Georgia, serif', GOLD, 'center');
  // Particles (sparkles where a difference was found, both panels).
  for (const p of ui.particles) {
    const a = Math.max(0, 1 - p.age / p.life);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFooter(ctx, game, ui) {
  ctx.fillStyle = '#171233';
  ctx.fillRect(0, 690, VIEW_W, 110);
  for (const btn of footerButtons(game, ui.muted)) {
    rr(ctx, btn.x, btn.y, btn.w, btn.h, 14,
      btn.primary ? '#1d7a4a' : btn.disabled ? 'rgba(255,255,255,0.07)' : '#312a63');
    ctx.strokeStyle = btn.primary ? LIME : 'rgba(255,209,102,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 14);
    ctx.stroke();
    text(ctx, btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, '700 18px system-ui, sans-serif',
      btn.disabled ? 'rgba(246,236,217,0.4)' : '#ffffff', 'center');
  }
  // Status message / instructions on the right.
  const msg = ui.message || 'Click a difference in either picture.';
  text(ctx, msg, 1252, 724, '700 19px system-ui, sans-serif',
    ui.messageKind === 'bad' ? '#ff8fa3' : ui.messageKind === 'good' ? LIME : INK, 'right');
  text(ctx, 'Arrows + Enter mark · Tab switches picture · H hint · R restart · M mute',
    1252, 752, '500 15px system-ui, sans-serif', MUTED, 'right');
  text(ctx, `Scene ${game.sceneIndex + 1} of ${SCENES.length} · found ${game.found.length}/${SCENES[game.sceneIndex].diffs.length} here`,
    28, 700, '600 14px system-ui, sans-serif', MUTED);
}

function drawOverlayShell(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(13,9,36,0.72)';
  ctx.fillRect(0, 108, VIEW_W, 582);
  rr(ctx, 340, 168, 600, 470, 24, 'rgba(28,22,64,0.97)');
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(340, 168, 600, 470, 24);
  ctx.stroke();
  text(ctx, title, 640, 226, '700 44px Georgia, "Times New Roman", serif', INK, 'center');
  if (subtitle) text(ctx, subtitle, 640, 266, 'italic 19px Georgia, serif', GOLD, 'center');
}

function drawOverlayButton(ctx, game) {
  const btn = overlayButton(game);
  if (!btn) return;
  rr(ctx, btn.x, btn.y, btn.w, btn.h, 16, '#1d7a4a');
  ctx.strokeStyle = LIME;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 16);
  ctx.stroke();
  text(ctx, btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, '800 22px system-ui, sans-serif', '#ffffff', 'center');
}

function star(ctx, x, y, r, filled) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? GOLD : 'rgba(255,255,255,0.16)';
  ctx.fill();
  if (filled) {
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawOverlays(ctx, game, ui) {
  if (game.status === 'title') {
    drawOverlayShell(ctx, 'Twinlight Atlas', 'Five places, drawn twice — almost.');
    const lines = [
      'Each scene appears as two near-identical pictures.',
      'Find every difference before the clock runs out.',
      '',
      'Click either picture to mark a difference.',
      'Wrong clicks cost 25 points and 5 seconds.',
      'Hints ring the right neighbourhood (3 per scene).',
      'Streaks of finds earn combo bonuses.',
    ];
    lines.forEach((lineStr, i) => {
      text(ctx, lineStr, 640, 322 + i * 30, '500 20px system-ui, sans-serif', INK, 'center');
    });
    text(ctx, SCENES.map((s) => s.name).join('  ·  '), 640, 532, '600 15px system-ui, sans-serif', MUTED, 'center');
  } else if (game.status === 'levelComplete') {
    const sc = SCENES[game.sceneIndex];
    const next = SCENES[game.sceneIndex + 1];
    drawOverlayShell(ctx, `${sc.name} complete!`, `Every difference found · time bonus +${ui.lastBonus}`);
    text(ctx, `Score ${game.score}`, 640, 348, '800 40px system-ui, sans-serif', '#ffffff', 'center');
    text(ctx, `Accuracy ${Math.round(accuracy(game) * 100)}% · best combo x${game.bestCombo} · hints used ${game.hintsUsed}`,
      640, 398, '500 20px system-ui, sans-serif', MUTED, 'center');
    text(ctx, `Next: ${next.place} — ${next.name}`, 640, 452, 'italic 20px Georgia, serif', GOLD, 'center');
    text(ctx, next.blurb, 640, 482, '500 17px system-ui, sans-serif', INK, 'center');
  } else if (game.status === 'win') {
    drawOverlayShell(ctx, 'The atlas is complete!', 'All five places, every difference found.');
    const stars = starRating(game);
    for (let i = 0; i < 3; i++) star(ctx, 640 + (i - 1) * 92, 348, 40, i < stars);
    text(ctx, `Final score ${game.score}`, 640, 428, '800 42px system-ui, sans-serif', '#ffffff', 'center');
    const mins = Math.floor(game.totalTime / 60);
    const secs = Math.round(game.totalTime % 60);
    text(ctx, `Accuracy ${Math.round(accuracy(game) * 100)}% · best combo x${game.bestCombo} · hints used ${game.hintsUsed}`,
      640, 478, '500 20px system-ui, sans-serif', MUTED, 'center');
    text(ctx, `Time in the atlas ${mins}:${String(secs).padStart(2, '0')} · ${game.finds} differences · ${game.misses} misclicks`,
      640, 512, '500 20px system-ui, sans-serif', MUTED, 'center');
    text(ctx, stars === 3 ? 'A flawless eye — the twin pictures never stood a chance.'
      : stars === 2 ? 'Sharp eyes. The atlas keeper approves.'
        : 'Every last difference, hunted down. Well spotted.',
    640, 540, 'italic 19px Georgia, serif', GOLD, 'center');
  } else if (game.status === 'lose') {
    const sc = SCENES[game.sceneIndex];
    drawOverlayShell(ctx, 'Out of time', `${sc.name} keeps ${remaining(game)} secret${remaining(game) === 1 ? '' : 's'}… for now.`);
    text(ctx, `Found ${game.found.length} of ${sc.diffs.length} · score ${game.score}`,
      640, 360, '700 26px system-ui, sans-serif', '#ffffff', 'center');
    text(ctx, 'The pictures will wait. Your score so far is kept.',
      640, 408, '500 19px system-ui, sans-serif', MUTED, 'center');
    text(ctx, 'Tip: scan in a grid — sky, rooftops, street, water.',
      640, 452, 'italic 19px Georgia, serif', GOLD, 'center');
  } else {
    return;
  }
  drawOverlayButton(ctx, game);
}

export function draw(ctx, game, ui) {
  ctx.fillStyle = '#171233';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawHeader(ctx, game);
  drawPanels(ctx, game, ui);
  drawFooter(ctx, game, ui);
  drawOverlays(ctx, game, ui);
}
