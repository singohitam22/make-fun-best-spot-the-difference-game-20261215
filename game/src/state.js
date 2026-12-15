// Twinlight Atlas — pure game logic (no DOM), so it can be unit-tested in Node.
import { SCENES, PANEL_W, PANEL_H } from './scenes.js';

export const HINTS_PER_SCENE = 3;
export const FIND_POINTS = 100;
export const COMBO_STEP = 20;
export const MISS_POINTS = 25;
export const MISS_SECONDS = 5;
export const HINT_POINTS = 50;

export function createGame() {
  return {
    status: 'title', // title | playing | levelComplete | win | lose
    sceneIndex: 0,
    found: [], // difference ids found in the current scene
    score: 0,
    combo: 0,
    bestCombo: 0,
    hintsLeft: HINTS_PER_SCENE,
    hintId: null,
    timeLeft: SCENES[0].seconds,
    totalTime: 0,
    clicks: 0,
    misses: 0,
    finds: 0,
    hintsUsed: 0,
    lastEvent: null,
  };
}

export function scene(game) {
  return SCENES[game.sceneIndex];
}

export function remaining(game) {
  return scene(game).diffs.length - game.found.length;
}

export function startScene(game, index) {
  game.sceneIndex = index;
  game.found = [];
  game.combo = 0;
  game.hintsLeft = HINTS_PER_SCENE;
  game.hintId = null;
  game.timeLeft = SCENES[index].seconds;
  game.status = 'playing';
  game.lastEvent = { type: 'scene', index };
  return game;
}

export function startGame(game) {
  const fresh = createGame();
  Object.assign(game, fresh);
  return startScene(game, 0);
}

function distPx(diff, x, y) {
  const dx = (diff.x - x) * PANEL_W;
  const dy = (diff.y - y) * PANEL_H;
  return Math.hypot(dx, dy);
}

/**
 * Register a click at normalised panel coordinates (either panel — the two
 * pictures share one coordinate space). Returns an event describing what
 * happened: found / already / miss / ignored.
 */
export function clickAt(game, x, y) {
  if (game.status !== 'playing') return { type: 'ignored' };
  game.clicks += 1;
  const diffs = scene(game).diffs;
  // Nearest difference whose tolerance circle contains the click wins.
  let best = null;
  let bestDist = Infinity;
  for (const diff of diffs) {
    const d = distPx(diff, x, y);
    if (d <= diff.r && d < bestDist) {
      best = diff;
      bestDist = d;
    }
  }
  if (best && game.found.includes(best.id)) {
    game.lastEvent = { type: 'already', diff: best, x, y };
    return game.lastEvent;
  }
  if (best) {
    game.found.push(best.id);
    game.finds += 1;
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const points = FIND_POINTS + (game.combo - 1) * COMBO_STEP;
    game.score += points;
    if (game.hintId === best.id) game.hintId = null;
    const complete = remaining(game) === 0;
    let bonus = 0;
    if (complete) {
      bonus = Math.ceil(game.timeLeft) * 2;
      game.score += bonus;
      game.status = game.sceneIndex === SCENES.length - 1 ? 'win' : 'levelComplete';
    }
    game.lastEvent = { type: 'found', diff: best, points, bonus, complete, x, y };
    return game.lastEvent;
  }
  game.misses += 1;
  game.combo = 0;
  game.score = Math.max(0, game.score - MISS_POINTS);
  game.timeLeft = Math.max(0, game.timeLeft - MISS_SECONDS);
  if (game.timeLeft <= 0) game.status = 'lose';
  game.lastEvent = { type: 'miss', x, y, points: -MISS_POINTS, seconds: -MISS_SECONDS };
  return game.lastEvent;
}

/** Spend a hint: points at the first still-unfound difference. */
export function useHint(game) {
  if (game.status !== 'playing') return { type: 'ignored' };
  if (game.hintsLeft <= 0) {
    game.lastEvent = { type: 'noHints' };
    return game.lastEvent;
  }
  const target = scene(game).diffs.find((d) => !game.found.includes(d.id));
  if (!target) return { type: 'ignored' };
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.combo = 0;
  game.score = Math.max(0, game.score - HINT_POINTS);
  game.hintId = target.id;
  game.lastEvent = { type: 'hint', diff: target, points: -HINT_POINTS };
  return game.lastEvent;
}

export function nextScene(game) {
  if (game.status !== 'levelComplete') return game;
  return startScene(game, game.sceneIndex + 1);
}

export function tick(game, dt) {
  if (game.status !== 'playing') return game;
  game.totalTime += dt;
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.status = 'lose';
    game.lastEvent = { type: 'timeout' };
  }
  return game;
}

export function accuracy(game) {
  if (game.clicks === 0) return 1;
  return game.finds / game.clicks;
}

export function starRating(game) {
  const acc = accuracy(game);
  if (game.status !== 'win') return 0;
  if (acc >= 0.9 && game.hintsUsed <= 2) return 3;
  if (acc >= 0.7) return 2;
  return 1;
}
