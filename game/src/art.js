// Twinlight Atlas — procedural canvas art.
// Each scene is drawn from one definition; variant 0 is the original picture
// and variant 1 applies that scene's registered differences (scenes.js).
// All drawing happens in panel space: 600x560, origin at the panel corner.

export function rng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function grad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

function rect(ctx, x, y, w, h, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
}

function rr(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function circ(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ell(ctx, x, y, rx, ry, colour, rot = 0) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

function poly(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function line(ctx, x0, y0, x1, y1, colour, width = 2) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

function curve(ctx, x0, y0, cx, cy, x1, y1, colour, width = 2) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();
}

function glow(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function stars(ctx, seed, count, maxY, colour = 'rgba(255,244,214,0.85)') {
  const rand = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * 600;
    const y = rand() * maxY;
    const r = 0.7 + rand() * 1.5;
    circ(ctx, x, y, r, colour);
  }
}

function sparkle(ctx, x, y, r, colour) {
  poly(ctx, [[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28],
    [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], colour);
}

function cloud(ctx, x, y, s, colour) {
  ell(ctx, x, y, 46 * s, 15 * s, colour);
  ell(ctx, x - 30 * s, y + 5 * s, 30 * s, 11 * s, colour);
  ell(ctx, x + 32 * s, y + 5 * s, 32 * s, 12 * s, colour);
  ell(ctx, x + 4 * s, y - 10 * s, 28 * s, 13 * s, colour);
}

function moon(ctx, x, y, r, colour = '#f7e8b8') {
  glow(ctx, x, y, r * 2.6, 'rgba(247,232,184,0.28)');
  circ(ctx, x, y, r, colour);
  circ(ctx, x - r * 0.35, y - r * 0.2, r * 0.16, 'rgba(214,192,140,0.7)');
  circ(ctx, x + r * 0.3, y + r * 0.35, r * 0.12, 'rgba(214,192,140,0.7)');
  circ(ctx, x + r * 0.45, y - r * 0.4, r * 0.09, 'rgba(214,192,140,0.6)');
}

function windows(ctx, x, y, cols, rows, dx, dy, w, h, seed, litRatio = 0.55) {
  const rand = rng(seed);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const lit = rand() < litRatio;
      rr(ctx, x + col * dx, y + row * dy, w, h, 2, lit ? '#ffd98a' : 'rgba(38,42,72,0.85)');
      if (lit) rect(ctx, x + col * dx + w / 2 - 0.75, y + row * dy, 1.5, h, 'rgba(146,96,40,0.55)');
    }
  }
}

function lantern(ctx, x, y, r, colour, glowColour = 'rgba(255,190,90,0.35)') {
  glow(ctx, x, y, r * 2.7, glowColour);
  line(ctx, x, y - r - 7, x, y - r, 'rgba(30,24,40,0.8)', 2);
  ell(ctx, x, y, r * 0.82, r, colour);
  ctx.strokeStyle = 'rgba(90,40,20,0.35)';
  ctx.lineWidth = 1.4;
  for (const k of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, r * 0.82 * (1 - Math.abs(k))), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, x - r * 0.42, y - r - 3, r * 0.84, 5, '#7a3b2e');
  rect(ctx, x - r * 0.42, y + r - 2, r * 0.84, 5, '#7a3b2e');
  line(ctx, x, y + r + 3, x, y + r + 11, '#c94f4f', 2.5);
}

function lampPost(ctx, x, y, h, lit = true) {
  line(ctx, x, y, x, y - h, '#2c2f45', 5);
  line(ctx, x - 9, y, x + 9, y, '#2c2f45', 5);
  if (lit) glow(ctx, x, y - h - 8, 42, 'rgba(255,205,110,0.4)');
  circ(ctx, x, y - h - 8, 9, lit ? '#ffe3a1' : '#5a5e78');
  poly(ctx, [[x - 13, y - h - 14], [x + 13, y - h - 14], [x, y - h - 26]], '#2c2f45');
}

function gull(ctx, x, y, s, colour = 'rgba(250,246,235,0.95)') {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.6 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 13 * s, y);
  ctx.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y - 1 * s);
  ctx.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  ctx.stroke();
  ell(ctx, x, y + 1 * s, 4.5 * s, 2.6 * s, colour);
}

function cat(ctx, x, y, s, coat, patch) {
  // Sitting cat, side view. (x, y) is the ground under its paws.
  ell(ctx, x, y - 16 * s, 15 * s, 17 * s, coat);
  circ(ctx, x + 9 * s, y - 36 * s, 10.5 * s, coat);
  poly(ctx, [[x + 1 * s, y - 43 * s], [x + 3 * s, y - 54 * s], [x + 9 * s, y - 45 * s]], coat);
  poly(ctx, [[x + 11 * s, y - 45 * s], [x + 17 * s, y - 54 * s], [x + 18 * s, y - 42 * s]], coat);
  if (patch) ell(ctx, x - 5 * s, y - 22 * s, 8 * s, 10 * s, patch);
  curve(ctx, x - 13 * s, y - 4 * s, x - 30 * s, y - 2 * s, x - 27 * s, y - 22 * s, coat, 6 * s);
  ell(ctx, x + 8 * s, y - 2 * s, 9 * s, 3.4 * s, coat);
  circ(ctx, x + 13 * s, y - 37 * s, 1.6 * s, '#26222e');
  line(ctx, x + 17 * s, y - 33 * s, x + 24 * s, y - 34 * s, 'rgba(38,34,46,0.6)', 1.2);
  line(ctx, x + 17 * s, y - 31 * s, x + 24 * s, y - 29 * s, 'rgba(38,34,46,0.6)', 1.2);
}

function person(ctx, x, y, s, coat, skin = '#e8b48c', hat = null) {
  // Simple standing figure; (x, y) at the feet.
  line(ctx, x - 4 * s, y, x - 3 * s, y - 26 * s, '#33304a', 5 * s);
  line(ctx, x + 5 * s, y, x + 3 * s, y - 26 * s, '#33304a', 5 * s);
  rr(ctx, x - 9 * s, y - 52 * s, 18 * s, 29 * s, 6 * s, coat);
  line(ctx, x - 9 * s, y - 46 * s, x - 15 * s, y - 28 * s, coat, 5.5 * s);
  line(ctx, x + 9 * s, y - 46 * s, x + 15 * s, y - 30 * s, coat, 5.5 * s);
  circ(ctx, x, y - 61 * s, 8.5 * s, skin);
  ell(ctx, x, y - 66 * s, 8.5 * s, 5 * s, '#4a3428');
  if (hat) {
    ell(ctx, x, y - 67 * s, 14 * s, 3.4 * s, hat);
    rr(ctx, x - 7 * s, y - 76 * s, 14 * s, 9 * s, 3 * s, hat);
  }
}

function crate(ctx, x, y, w, h, colour = '#9a6a42') {
  rr(ctx, x, y, w, h, 3, colour);
  ctx.strokeStyle = 'rgba(70,44,22,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  line(ctx, x + 2, y + 2, x + w - 2, y + h - 2, 'rgba(70,44,22,0.4)', 2);
  line(ctx, x + w - 2, y + 2, x + 2, y + h - 2, 'rgba(70,44,22,0.4)', 2);
}

function bunting(ctx, x0, y0, x1, y1, sag, colours, opts = {}) {
  const n = opts.count ?? 9;
  curve(ctx, x0, y0, (x0 + x1) / 2, Math.max(y0, y1) + sag * 2, x1, y1, 'rgba(40,34,52,0.75)', 2);
  for (let i = 0; i < n; i++) {
    if (opts.missing === i) continue;
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag * 2) + t * t * y1;
    const colour = opts.override && opts.override.index === i ? opts.override.colour : colours[i % colours.length];
    poly(ctx, [[x - 10, y], [x + 10, y], [x, y + 22]], colour);
  }
}

function stringLights(ctx, x0, y0, x1, y1, sag, count, opts = {}) {
  curve(ctx, x0, y0, (x0 + x1) / 2, Math.max(y0, y1) + sag * 2, x1, y1, 'rgba(35,30,48,0.8)', 2);
  const bulbs = ['#ffd166', '#ff8fa3', '#8ecae6', '#b8f1cc', '#ffb703'];
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag * 2) + t * t * y1;
    const dark = opts.dark === i;
    if (!dark) glow(ctx, x, y + 8, 17, 'rgba(255,205,110,0.32)');
    line(ctx, x, y, x, y + 5, 'rgba(35,30,48,0.8)', 1.6);
    circ(ctx, x, y + 9, 4.6, dark ? '#4c4f66' : bulbs[i % bulbs.length]);
  }
}

function tree(ctx, x, y, s, leaf = '#3e7d4e', dark = '#2f633e') {
  poly(ctx, [[x - 7 * s, y], [x + 7 * s, y], [x + 3 * s, y - 58 * s], [x - 3 * s, y - 58 * s]], '#6b4630');
  line(ctx, x, y - 44 * s, x - 24 * s, y - 72 * s, '#6b4630', 6 * s);
  line(ctx, x, y - 50 * s, x + 25 * s, y - 78 * s, '#6b4630', 6 * s);
  circ(ctx, x, y - 96 * s, 42 * s, dark);
  circ(ctx, x - 34 * s, y - 74 * s, 30 * s, leaf);
  circ(ctx, x + 35 * s, y - 76 * s, 31 * s, leaf);
  circ(ctx, x - 8 * s, y - 112 * s, 30 * s, leaf);
  circ(ctx, x + 18 * s, y - 104 * s, 26 * s, '#4c9159');
  circ(ctx, x - 26 * s, y - 96 * s, 18 * s, '#4c9159');
}

function waterShimmer(ctx, y0, y1, seed, colour = 'rgba(255,214,150,0.35)') {
  const rand = rng(seed);
  for (let i = 0; i < 90; i++) {
    const x = rand() * 600;
    const y = y0 + rand() * (y1 - y0);
    const w = 8 + rand() * 30 * (0.4 + (y - y0) / (y1 - y0));
    line(ctx, x, y, x + w, y, colour, 2);
  }
}

// ---------------------------------------------------------------- harbor ---
function drawHarbor(ctx, v, t) {
  rect(ctx, 0, 0, 600, 560, grad(ctx, 0, 380, [[0, '#232252'], [0.45, '#5b3a6e'], [0.78, '#c65d63'], [1, '#f2a65a']]));
  stars(ctx, 11, 70, 170);
  if (v === 0) { // bright-star difference at (81, 76)
    glow(ctx, 81, 76, 30, 'rgba(255,240,190,0.55)');
    sparkle(ctx, 81, 76, 15, '#fff3c4');
  }
  moon(ctx, 415, 62, 21);
  cloud(ctx, 190, 84, 0.9, 'rgba(88,62,110,0.75)');
  cloud(ctx, 330, 140, 0.7, 'rgba(120,72,104,0.65)');
  cloud(ctx, 70, 168, 0.65, 'rgba(140,80,100,0.55)');
  // Sun sinking on the horizon.
  glow(ctx, 300, 368, 120, 'rgba(255,170,90,0.5)');
  circ(ctx, 300, 368, 34, '#ffb26b');
  // Far headland.
  poly(ctx, [[0, 372], [90, 318], [190, 340], [280, 372]], '#3d2c55');
  poly(ctx, [[330, 372], [430, 330], [520, 352], [600, 372]], '#46325e');
  // Quay houses, left.
  const houses = [
    [18, 268, 62, 112, '#7a4a5e'], [74, 238, 66, 142, '#8a5a52'],
    [134, 282, 58, 98, '#6e4a68'], [186, 300, 52, 80, '#7d5560'],
  ];
  houses.forEach(([x, y, w, h, c], i) => {
    rect(ctx, x, y, w, h, c);
    poly(ctx, [[x - 5, y], [x + w + 5, y], [x + w / 2, y - 26]], '#46304e');
    windows(ctx, x + 10, y + 14, 2, Math.floor(h / 34), 26, 32, 13, 17, 40 + i, 0.6);
  });
  // lit-window difference: one window of the tall house at (105, 249).
  rr(ctx, 98, 240, 14, 18, 2, v === 0 ? '#ffe6a3' : '#2c2c4e');
  if (v === 0) glow(ctx, 105, 249, 24, 'rgba(255,220,140,0.45)');
  // Lighthouse on its rocks, right. Stripe band centred (501, 168).
  poly(ctx, [[438, 392], [478, 348], [532, 348], [572, 392], [560, 412], [452, 412]], '#4a3a58');
  poly(ctx, [[470, 392], [492, 360], [528, 366], [544, 392]], '#5b4870');
  poly(ctx, [[480, 352], [486, 128], [516, 128], [522, 352]], '#f3ead8');
  const stripe = v === 0 ? '#d64550' : '#1f9e8f';
  poly(ctx, [[484, 196], [485, 150], [517, 150], [518, 196]], stripe);
  poly(ctx, [[482, 292], [483, 248], [519, 248], [520, 292]], '#d64550');
  rect(ctx, 494, 208, 13, 18, '#3a3a5e');
  rect(ctx, 495, 312, 12, 22, '#5a3b30');
  rect(ctx, 478, 118, 46, 12, '#3c3352');
  glow(ctx, 501, 104, 58, 'rgba(255,226,150,0.55)');
  rr(ctx, 488, 90, 26, 28, 3, '#ffe9a8');
  line(ctx, 501, 90, 501, 118, '#3c3352', 3);
  poly(ctx, [[482, 90], [520, 90], [501, 70]], '#d64550');
  // Light beam sweeping the water.
  poly(ctx, [[492, 104], [210, 392], [330, 412]], 'rgba(255,232,170,0.13)');
  // Lantern string across the quay; middle lantern (300, 115) is a difference.
  curve(ctx, 26, 66, 250, 150, 474, 58, 'rgba(30,24,48,0.85)', 2.2);
  const lanternAt = [[70, 84], [130, 102], [195, 114], [300, 115], [368, 104], [428, 84]];
  lanternAt.forEach(([x, y], i) => {
    const sway = Math.sin(t * 1.3 + i * 1.7) * 1.6;
    const colour = i === 3 && v === 1 ? '#9b5de5' : ['#ffb703', '#ff8fa3', '#ffd166'][i % 3];
    lantern(ctx, x + sway, y + 16, 13, colour);
  });
  gull(ctx, 252, 66, 0.85);
  if (v === 0) gull(ctx, 369, 87, 1.15); // gull difference
  gull(ctx, 448, 132, 0.8, 'rgba(240,230,220,0.8)');
  gull(ctx, 150, 150, 0.7, 'rgba(240,230,220,0.75)');
  // Water.
  rect(ctx, 0, 380, 600, 180, grad(ctx, 380, 560, [[0, '#7a4a63'], [0.25, '#3d3a6b'], [1, '#1d2a52']]));
  waterShimmer(ctx, 392, 548, 77, 'rgba(255,190,120,0.4)');
  waterShimmer(ctx, 400, 540, 78, 'rgba(160,200,255,0.22)');
  // Sun path on the water.
  for (let i = 0; i < 16; i++) {
    const y = 392 + i * 10;
    const w = 26 + i * 5 + Math.sin(t * 2 + i) * 6;
    line(ctx, 300 - w / 2, y, 300 + w / 2, y, 'rgba(255,178,107,0.5)', 3);
  }
  // Big sailboat; flag at the masthead (177, 316) is a difference.
  const bob = Math.sin(t * 1.6) * 2;
  line(ctx, 177, 316 + bob, 177, 452 + bob, '#4a3428', 5);
  poly(ctx, [[183, 330 + bob], [183, 438 + bob], [252, 438 + bob]], '#f6ecd9');
  poly(ctx, [[171, 344 + bob], [171, 438 + bob], [112, 438 + bob]], '#e8dcc4');
  poly(ctx, [[183, 330 + bob], [252, 438 + bob], [183, 438 + bob]], 'rgba(214,196,160,0.5)');
  if (v === 0) poly(ctx, [[177, 304 + bob], [177, 322 + bob], [204, 313 + bob]], '#e63946');
  line(ctx, 177, 322 + bob, 258, 444 + bob, 'rgba(50,40,60,0.6)', 1.6);
  line(ctx, 177, 330 + bob, 104, 444 + bob, 'rgba(50,40,60,0.6)', 1.6);
  poly(ctx, [[96, 444 + bob], [264, 444 + bob], [240, 476 + bob], [122, 476 + bob]], '#b03a48');
  rect(ctx, 96, 444 + bob, 168, 7, '#7d2836');
  circ(ctx, 150, 460 + bob, 5, '#ffe3a1'); circ(ctx, 185, 460 + bob, 5, '#ffe3a1'); circ(ctx, 220, 460 + bob, 5, '#ffe3a1');
  ell(ctx, 180, 484 + bob, 86, 7, 'rgba(20,26,54,0.45)');
  // Small fishing boat, right.
  const bob2 = Math.sin(t * 1.9 + 2) * 2;
  poly(ctx, [[452, 486 + bob2], [568, 486 + bob2], [546, 512 + bob2], [472, 512 + bob2]], '#2e6f73');
  rect(ctx, 452, 486 + bob2, 116, 6, '#1f4c4f');
  line(ctx, 510, 486 + bob2, 510, 434 + bob2, '#4a3428', 4);
  lantern(ctx, 510, 448 + bob2, 10, '#ffd166');
  crate(ctx, 472, 464 + bob2, 26, 22);
  ell(ctx, 510, 520 + bob2, 60, 6, 'rgba(20,26,54,0.4)');
  // Buoy difference at (411, 465) — wait, keep clear of the boat: drawn left of it.
  const buoyColour = v === 0 ? '#e63946' : '#2ec4b6';
  ell(ctx, 411, 470, 17, 5, 'rgba(20,26,54,0.4)');
  poly(ctx, [[398, 468], [424, 468], [418, 444], [404, 444]], buoyColour);
  rect(ctx, 402, 454, 18, 6, '#f6ecd9');
  circ(ctx, 411, 440, 4.5, '#ffe3a1');
  glow(ctx, 411, 440, 16, 'rgba(255,227,161,0.5)');
  // Dock foreground.
  poly(ctx, [[0, 560], [0, 508], [150, 492], [210, 560]], '#4c3a34');
  for (let i = 0; i < 5; i++) line(ctx, 4, 516 + i * 11, 168 - i * 8, 500 + i * 12, 'rgba(30,20,16,0.5)', 2.5);
  crate(ctx, 22, 470, 38, 38); crate(ctx, 64, 482, 30, 30); crate(ctx, 30, 438, 30, 30);
  ell(ctx, 118, 492, 15, 19, '#7a5238'); rect(ctx, 104, 480, 28, 4, '#5a3b28'); rect(ctx, 104, 498, 28, 4, '#5a3b28');
  lampPost(ctx, 150, 506, 78);
  person(ctx, 96, 500, 0.95, '#31556e', '#e8b48c', '#e9c46a');
  person(ctx, 262, 402, 0.8, '#6e3155');
  person(ctx, 284, 404, 0.75, '#315e46');
}

// ---------------------------------------------------------------- market ---
function stall(ctx, x, awningA, awningB, seed) {
  // Posts, counter and striped awning. Stall spans x..x+170, awning top y=170.
  line(ctx, x + 8, 500, x + 8, 196, '#5a4030', 7);
  line(ctx, x + 162, 500, x + 162, 196, '#5a4030', 7);
  rect(ctx, x, 392, 170, 108, '#6e4a34');
  rect(ctx, x, 392, 170, 12, '#8a5f42');
  for (let i = 0; i < 5; i++) line(ctx, x + 8 + i * 38, 412, x + 8 + i * 38, 494, 'rgba(46,30,18,0.45)', 3);
  // Awning with scalloped edge.
  for (let i = 0; i < 8; i++) {
    const sx = x - 8 + i * 23.25;
    poly(ctx, [[sx, 212], [sx + 23.25, 212], [sx + 17, 168], [sx + 6, 168]], i % 2 ? awningB : awningA);
    ell(ctx, sx + 11.6, 212, 11.6, 8, i % 2 ? awningB : awningA);
  }
  rect(ctx, x - 2, 160, 174, 9, '#4c3423');
  // Goods silhouettes behind the counter.
  const rand = rng(seed);
  for (let i = 0; i < 7; i++) {
    const gx = x + 16 + i * 22;
    rr(ctx, gx, 356 - rand() * 14, 16, 38, 4, ['#a85751', '#588157', '#bc6c25', '#606c38'][i % 4]);
  }
}

function fruitPile(ctx, x, y, colour, leaf = '#588157') {
  const rows = [5, 4, 3];
  rows.forEach((n, row) => {
    for (let i = 0; i < n; i++) {
      const fx = x + (i - (n - 1) / 2) * 19;
      const fy = y - row * 16;
      circ(ctx, fx, fy, 10, colour);
      circ(ctx, fx - 3, fy - 3, 3, 'rgba(255,255,255,0.35)');
    }
  });
  ell(ctx, x + 4, y - 46, 8, 4, leaf, -0.5);
}

function drawMarket(ctx, v, t) {
  rect(ctx, 0, 0, 600, 560, grad(ctx, 0, 560, [[0, '#1d1b3d'], [0.5, '#35254f'], [1, '#4a2c4d']]));
  stars(ctx, 23, 60, 150);
  moon(ctx, 64, 58, 19);
  // Backdrop rooftops.
  const blocks = [[0, 120, 110, 240], [104, 92, 96, 268], [196, 128, 120, 232], [312, 88, 104, 272], [412, 122, 92, 238], [500, 96, 100, 264]];
  blocks.forEach(([x, y, w, h], i) => {
    rect(ctx, x, y, w, h, i % 2 ? '#2c2145' : '#33264f');
    poly(ctx, [[x - 4, y], [x + w + 4, y], [x + w / 2, y - 24]], '#241a3a');
    windows(ctx, x + 14, y + 22, Math.floor(w / 30), 5, 30, 40, 13, 18, 90 + i, 0.5);
  });
  // Bunting, top-left; flag index 2 near (93, 98) is a difference.
  bunting(ctx, 8, 44, 300, 30, 26, ['#ff8fa3', '#ffd166', '#8ecae6', '#b8f1cc'],
    v === 1 ? { count: 9, missing: 2 } : { count: 9 });
  bunting(ctx, 310, 26, 596, 48, 24, ['#ffd166', '#b8f1cc', '#ff8fa3', '#8ecae6'], { count: 9 });
  // Paper lanterns; the one at (447, 106) is a difference.
  lantern(ctx, 150, 128, 15, '#ff8fa3', 'rgba(255,143,163,0.35)');
  lantern(ctx, 352, 116, 14, '#ffd166');
  if (v === 0) lantern(ctx, 447, 106, 16, '#ff9770', 'rgba(255,151,112,0.4)');
  lantern(ctx, 548, 130, 14, '#8ecae6', 'rgba(142,202,230,0.35)');
  stringLights(ctx, 20, 150, 580, 138, 30, 15);
  // Stalls. Middle awning stripes are a difference (centre 300, 188).
  stall(ctx, 24, '#c94f4f', '#f3e5cf', 31);
  stall(ctx, 215, v === 0 ? '#c94f4f' : '#1f9e8f', '#f3e5cf', 32);
  stall(ctx, 406, '#e9a13b', '#f3e5cf', 33);
  // Vendors peeking over counters.
  person(ctx, 108, 408, 0.9, '#31556e');
  person(ctx, 300, 408, 0.9, '#6e3155', '#c98a5e', '#e9c46a');
  person(ctx, 492, 408, 0.9, '#315e46');
  // Fruit piles; left pile at (123, 356) is a difference.
  fruitPile(ctx, 123, 384, v === 0 ? '#d64550' : '#f4842c');
  fruitPile(ctx, 62, 388, '#e9c46a');
  fruitPile(ctx, 258, 386, '#8ecae6');
  fruitPile(ctx, 448, 386, '#b565a7');
  // Spice jars on the middle-right counter; jar at (375, 370) is a difference.
  const jarColours = ['#e76f51', '#e9c46a', v === 0 ? '#2a9d8f' : '#9b5de5', '#bc6c25'];
  jarColours.forEach((c, i) => {
    const jx = 330 + i * 30;
    rr(ctx, jx, 356, 22, 36, 5, 'rgba(230,225,210,0.9)');
    rr(ctx, jx + 3, 366, 16, 23, 4, c);
    rect(ctx, jx + 2, 350, 18, 8, '#7a5238');
  });
  // Hanging shop sign at (507, 235): star emblem vs crescent.
  line(ctx, 568, 196, 522, 214, '#4c3423', 4);
  line(ctx, 507, 214, 507, 224, '#4c3423', 3);
  rr(ctx, 480, 224, 54, 46, 7, '#31556e');
  ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(484, 228, 46, 38, 5); ctx.stroke();
  if (v === 0) sparkle(ctx, 507, 247, 13, '#ffd166');
  else { circ(ctx, 507, 247, 12, '#ffd166'); circ(ctx, 513, 243, 10, '#31556e'); }
  // Crates, sacks and the market cat at (216, 448).
  crate(ctx, 176, 452, 52, 48); crate(ctx, 372, 458, 46, 42); crate(ctx, 520, 452, 50, 48);
  ell(ctx, 96, 486, 24, 17, '#a98a5f'); ell(ctx, 140, 492, 20, 14, '#8a6f4a');
  fruitPile(ctx, 545, 444, '#d64550');
  cat(ctx, 216, 452, 1.05, v === 0 ? '#e08a3c' : '#5a5e78', v === 0 ? '#f6e3c8' : '#3c3f55');
  // Cobbles and rugs.
  rect(ctx, 0, 500, 600, 60, '#3a2a44');
  const rand = rng(55);
  for (let i = 0; i < 60; i++) {
    ell(ctx, rand() * 600, 506 + rand() * 48, 14 + rand() * 12, 5 + rand() * 3, 'rgba(120,96,140,0.35)');
  }
  poly(ctx, [[196, 560], [240, 512], [368, 512], [416, 560]], '#7d3b54');
  poly(ctx, [[224, 560], [258, 522], [352, 522], [388, 560]], '#a85751');
  lampPost(ctx, 580, 516, 92);
  lampPost(ctx, 18, 516, 92);
}

// ------------------------------------------------------------ clocktower ---
function drawClocktower(ctx, v, t) {
  rect(ctx, 0, 0, 600, 560, grad(ctx, 0, 420, [[0, '#7ec8e3'], [0.6, '#bfe6f2'], [1, '#fdf3d8']]));
  glow(ctx, 532, 64, 90, 'rgba(255,230,150,0.65)');
  circ(ctx, 532, 64, 27, '#ffe9a8');
  cloud(ctx, 110, 70, 1, 'rgba(255,255,255,0.92)');
  cloud(ctx, 400, 52, 0.8, 'rgba(255,255,255,0.88)');
  cloud(ctx, 250, 118, 0.6, 'rgba(255,255,255,0.75)');
  gull(ctx, 180, 130, 0.8, 'rgba(70,90,110,0.8)');
  gull(ctx, 440, 150, 0.7, 'rgba(70,90,110,0.7)');
  // Side buildings.
  const left = [[8, 210, 104, 240, '#e8b48c'], [104, 252, 92, 198, '#df9a7a']];
  const right = [[404, 252, 92, 198, '#e5c39a'], [490, 206, 102, 244, '#dba08a']];
  [...left, ...right].forEach(([x, y, w, h, c], i) => {
    rect(ctx, x, y, w, h, c);
    poly(ctx, [[x - 6, y], [x + w + 6, y], [x + w / 2, y - 34]], '#b0552f');
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 2; col++) {
        const wx = x + 16 + col * 44;
        const wy = y + 26 + row * 46;
        rr(ctx, wx, wy, 22, 30, 3, '#7fb3c8');
        rect(ctx, wx + 10, wy, 2, 30, 'rgba(90,60,40,0.6)');
        rect(ctx, wx - 3, wy + 30, 28, 5, '#8a5a42');
      }
    }
    void i;
  });
  // Shutters difference on the left-inner building at (162, 202):
  // a dormer window above its roofline so it reads clearly.
  rect(ctx, 138, 224, 48, 40, '#df9a7a');
  poly(ctx, [[134, 224], [190, 224], [162, 202]], '#b0552f');
  rr(ctx, 152, 232, 20, 26, 3, '#7fb3c8');
  const shutter = v === 0 ? '#2a9d8f' : '#d64550';
  rect(ctx, 140, 232, 10, 26, shutter);
  rect(ctx, 174, 232, 10, 26, shutter);
  // Clock tower.
  rect(ctx, 252, 150, 96, 300, '#e9d8b8');
  for (let y = 166; y < 444; y += 22) line(ctx, 252, y, 348, y, 'rgba(170,140,100,0.35)', 2);
  rect(ctx, 244, 138, 112, 16, '#c9a876');
  poly(ctx, [[240, 138], [360, 138], [300, 66]], '#4a6b8a');
  line(ctx, 300, 66, 300, 44, '#4a6b8a', 4);
  poly(ctx, [[300, 44], [300, 58], [322, 51]], '#e63946');
  circ(ctx, 300, 66, 5, '#e9c46a');
  // Belfry arch + bell.
  rr(ctx, 282, 168, 36, 52, 16, '#5a4632');
  ell(ctx, 300, 198, 13, 16, '#e9c46a');
  rect(ctx, 288, 210, 24, 6, '#c9a227');
  // Clock face at (300, 137) — hands are a difference.
  circ(ctx, 300, 137, 0, '#000'); // (face drawn below, over the cornice)
  circ(ctx, 300, 112, 30, '#fdf8ea');
  ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(300, 112, 30, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 300 + Math.sin(a) * 23, 112 - Math.cos(a) * 23,
      300 + Math.sin(a) * 27, 112 - Math.cos(a) * 27, '#5a4632', 2.5);
  }
  const hourA = v === 0 ? (10.17 / 12) * Math.PI * 2 : (4.67 / 12) * Math.PI * 2;
  const minA = v === 0 ? (10 / 60) * Math.PI * 2 : (40 / 60) * Math.PI * 2;
  line(ctx, 300, 112, 300 + Math.sin(hourA) * 15, 112 - Math.cos(hourA) * 15, '#33304a', 5);
  line(ctx, 300, 112, 300 + Math.sin(minA) * 22, 112 - Math.cos(minA) * 22, '#33304a', 3.5);
  circ(ctx, 300, 112, 4, '#b0552f');
  // Tower door + windows.
  rr(ctx, 280, 384, 40, 66, 18, '#6e4a34');
  circ(ctx, 312, 418, 3.5, '#e9c46a');
  rr(ctx, 288, 248, 24, 36, 10, '#7fb3c8');
  rr(ctx, 288, 310, 24, 36, 10, '#7fb3c8');
  // Ground: lawn, paths.
  rect(ctx, 0, 450, 600, 110, grad(ctx, 450, 560, [[0, '#7fb069'], [1, '#588157']]));
  poly(ctx, [[262, 560], [286, 450], [314, 450], [340, 560]], '#e6d3ac');
  poly(ctx, [[0, 520], [600, 500], [600, 528], [0, 548]], 'rgba(230,211,172,0.65)');
  // Apple tree at (93, 263); apples are a difference.
  tree(ctx, 93, 452, 1.55);
  if (v === 0) {
    const rand = rng(64);
    for (let i = 0; i < 16; i++) {
      const a = rand() * Math.PI * 2;
      const d = 18 + rand() * 52;
      circ(ctx, 93 + Math.cos(a) * d, 300 + Math.sin(a) * d * 0.72, 6, '#d64550');
      circ(ctx, 91 + Math.cos(a) * d, 298 + Math.sin(a) * d * 0.72, 2, 'rgba(255,255,255,0.5)');
    }
  }
  tree(ctx, 528, 452, 1.25, '#4c8a58', '#38684a');
  // Balloon seller, right; top balloon at (489, 202) is a difference.
  person(ctx, 470, 452, 1.05, '#8a4a7d', '#c98a5e', '#f3e5cf');
  const balloons = [[489, 202, v === 0 ? '#e63946' : '#4361ee'], [458, 224, '#ffd166'],
    [516, 228, '#2ec4b6'], [482, 252, '#ff8fa3'], [440, 258, '#9b5de5']];
  balloons.forEach(([x, y, c]) => {
    curve(ctx, 478, 402, (x + 478) / 2 + 6, (y + 402) / 2, x, y + 26, 'rgba(80,70,90,0.65)', 1.6);
    ell(ctx, x, y, 20, 25, c);
    ell(ctx, x - 7, y - 9, 6, 9, 'rgba(255,255,255,0.45)');
    poly(ctx, [[x - 4, y + 24], [x + 4, y + 24], [x, y + 31]], c);
  });
  // Fountain; right jet at (300, 403) area is a difference.
  ell(ctx, 300, 478, 104, 26, '#9db8c4');
  ell(ctx, 300, 470, 104, 24, '#cfe8f2');
  ell(ctx, 300, 470, 88, 18, '#8ecae6');
  rect(ctx, 290, 420, 20, 48, '#b8ccd4');
  ell(ctx, 300, 424, 34, 10, '#cfe8f2');
  circ(ctx, 300, 404, 8, '#b8ccd4');
  const jet = 'rgba(140,205,240,0.85)';
  curve(ctx, 300, 400, 252, 372, 232, 462, jet, 4);
  if (v === 0) curve(ctx, 300, 400, 348, 372, 368, 462, jet, 4);
  curve(ctx, 300, 398, 300, 356, 300, 420, jet, 3.5);
  for (let i = 0; i < 10; i++) {
    circ(ctx, 238 + i * 3, 452 + (i % 3) * 5, 2.4, 'rgba(255,255,255,0.8)');
    if (v === 0) circ(ctx, 362 - i * 3, 452 + (i % 3) * 5, 2.4, 'rgba(255,255,255,0.8)');
  }
  // Benches, lamps, flower beds.
  [[128, 492], [420, 492]].forEach(([x, y]) => {
    rect(ctx, x, y, 62, 7, '#8a5a42'); rect(ctx, x, y - 16, 62, 6, '#8a5a42');
    line(ctx, x + 6, y + 7, x + 6, y + 20, '#5a4632', 4);
    line(ctx, x + 56, y + 7, x + 56, y + 20, '#5a4632', 4);
  });
  lampPost(ctx, 210, 496, 84, false);
  lampPost(ctx, 392, 496, 84, false);
  const bed = (x, y, colour) => {
    ell(ctx, x, y, 58, 17, '#6e4a34');
    const rand = rng(x);
    for (let i = 0; i < 22; i++) {
      const fx = x - 48 + rand() * 96;
      const fy = y - 6 + rand() * 12;
      line(ctx, fx, fy + 8, fx, fy, '#3e7d4e', 2);
      circ(ctx, fx, fy - 2, 5, colour);
      circ(ctx, fx, fy - 2, 2, '#fff3c4');
    }
  };
  bed(86, 522, '#ff8fa3');
  bed(510, 448 + 62, v === 0 ? '#ff8fa3' : '#ffd166'); // flower-bed difference (510, 448)+62
  // Pigeons; one at (399, 473) is a difference.
  const pigeon = (x, y, flip = 1) => {
    ell(ctx, x, y, 13, 8, '#8a93a8');
    circ(ctx, x + 12 * flip, y - 7, 5.5, '#6e7a94');
    poly(ctx, [[x - 12 * flip, y - 2], [x - 24 * flip, y - 8], [x - 22 * flip, y + 3]], '#6e7a94');
    circ(ctx, x + 13 * flip, y - 8, 1.4, '#26222e');
    line(ctx, x - 2, y + 8, x - 2, y + 13, '#c94f4f', 2);
    line(ctx, x + 4, y + 8, x + 4, y + 13, '#c94f4f', 2);
  };
  pigeon(150, 478);
  pigeon(196, 492, -1);
  if (v === 0) pigeon(399, 473);
  pigeon(448, 486, -1);
  person(ctx, 238, 500, 0.95, '#31556e');
  person(ctx, 96, 512, 0.85, '#c94f4f', '#c98a5e');
}

// -------------------------------------------------------------- rooftops ---
function drawRooftops(ctx, v, t) {
  rect(ctx, 0, 0, 600, 560, grad(ctx, 0, 400, [[0, '#3a2c5e'], [0.45, '#8a4a7d'], [0.8, '#e07a5f'], [1, '#f2cc8f']]));
  stars(ctx, 37, 55, 130);
  glow(ctx, 120, 330, 130, 'rgba(255,170,100,0.55)');
  circ(ctx, 120, 338, 40, '#ffb26b');
  cloud(ctx, 430, 92, 0.9, 'rgba(122,74,110,0.7)');
  cloud(ctx, 210, 140, 0.7, 'rgba(150,84,110,0.6)');
  gull(ctx, 520, 150, 0.85, 'rgba(50,40,70,0.85)');
  gull(ctx, 462, 178, 0.7, 'rgba(50,40,70,0.75)');
  // Far skyline.
  const skyline = [[0, 300, 70], [64, 268, 56], [116, 312, 66], [392, 282, 60], [448, 318, 70], [514, 276, 86]];
  skyline.forEach(([x, y, w], i) => {
    rect(ctx, x, y, w, 560 - y, i % 2 ? '#4a3464' : '#543a6e');
    windows(ctx, x + 10, y + 18, Math.max(1, Math.floor(w / 24)), 6, 24, 34, 10, 14, 120 + i, 0.45);
  });
  // Water tower, back-left.
  line(ctx, 196, 372, 210, 292, '#4a3464', 7);
  line(ctx, 248, 372, 234, 292, '#4a3464', 7);
  rr(ctx, 188, 238, 68, 58, 8, '#6e4a6e');
  poly(ctx, [[184, 240], [260, 240], [222, 208]], '#4a3464');
  rect(ctx, 188, 262, 68, 6, 'rgba(40,28,58,0.5)');
  // Centre tower with weather vane at (300, 98).
  rect(ctx, 258, 196, 84, 364, '#7d4a5e');
  poly(ctx, [[248, 198], [352, 198], [300, 132]], '#46304e');
  windows(ctx, 276, 226, 2, 6, 34, 44, 16, 22, 131, 0.6);
  line(ctx, 300, 132, 300, 84, '#2c2440', 4);
  circ(ctx, 300, 118, 4, '#e9c46a');
  const dir = v === 0 ? 1 : -1;
  line(ctx, 300 - 26 * dir, 98, 300 + 26 * dir, 98, '#e9c46a', 4);
  poly(ctx, [[300 + 26 * dir, 98], [300 + 12 * dir, 90], [300 + 12 * dir, 106]], '#e9c46a');
  poly(ctx, [[300 - 26 * dir, 98], [300 - 14 * dir, 88], [300 - 14 * dir, 108]], '#e63946');
  // Left roof plane + chimney; smoke at (93, 188) is a difference.
  poly(ctx, [[0, 560], [0, 392], [238, 330], [300, 560]], '#8a4a52');
  for (let i = 0; i < 7; i++) line(ctx, 0, 420 + i * 22, 252 + i * 7, 356 + i * 26, 'rgba(90,44,52,0.5)', 3);
  rect(ctx, 72, 238, 42, 96, '#a85751');
  rect(ctx, 66, 228, 54, 14, '#7d3b44');
  rect(ctx, 78, 248, 30, 8, 'rgba(90,44,52,0.6)');
  if (v === 0) {
    const puff = (x, y, r, a) => circ(ctx, x, y, r, `rgba(240,230,235,${a})`);
    puff(93, 210, 12, 0.65); puff(86, 188, 16, 0.52); puff(96, 162, 21, 0.38); puff(82, 134, 26, 0.26);
  }
  // Second chimney with steady smoke, for company.
  rect(ctx, 168, 282, 34, 70, '#9a5a52');
  rect(ctx, 163, 274, 44, 12, '#7d3b44');
  circ(ctx, 185, 256, 11, 'rgba(240,230,235,0.75)');
  circ(ctx, 178, 234, 15, 'rgba(240,230,235,0.5)');
  circ(ctx, 188, 210, 19, 'rgba(240,230,235,0.32)');
  // Laundry line; shirt at (180, 168) is a difference.
  line(ctx, 44, 300, 44, 138, '#3c2c48', 5);
  line(ctx, 316, 268, 316, 128, '#3c2c48', 5);
  curve(ctx, 44, 142, 180, 196, 316, 132, 'rgba(40,32,56,0.85)', 2.2);
  const shirt = (x, y, colour) => {
    poly(ctx, [[x - 17, y], [x + 17, y], [x + 24, y + 16], [x + 15, y + 20], [x + 15, y + 44],
      [x - 15, y + 44], [x - 15, y + 20], [x - 24, y + 16]], colour);
    line(ctx, x - 8, y - 4, x - 8, y + 3, '#e9c46a', 3);
    line(ctx, x + 8, y - 4, x + 8, y + 3, '#e9c46a', 3);
  };
  shirt(96, 158, '#f3e5cf');
  shirt(180, 168, v === 0 ? '#2ec4b6' : '#e6398a');
  shirt(262, 150, '#ffd166');
  // Towel + socks.
  rect(ctx, 122, 168, 30, 40, '#ff8fa3');
  rect(ctx, 122, 168, 30, 7, '#f3e5cf');
  rr(ctx, 288, 140, 10, 20, 4, '#8ecae6');
  rr(ctx, 302, 138, 10, 20, 4, '#8ecae6');
  // Right roof + attic window at (513, 384).
  poly(ctx, [[600, 560], [600, 360], [372, 316], [316, 560]], '#7d4356');
  for (let i = 0; i < 7; i++) line(ctx, 600, 392 + i * 24, 360 + i * 4, 344 + i * 28, 'rgba(80,38,52,0.5)', 3);
  rect(ctx, 452, 330, 122, 230, '#8a5560');
  poly(ctx, [[444, 332], [582, 332], [513, 282]], '#46304e');
  rr(ctx, 498, 368, 30, 34, 14, v === 1 ? '#ffe6a3' : '#3a3a5e');
  if (v === 1) glow(ctx, 513, 385, 34, 'rgba(255,220,140,0.5)');
  line(ctx, 513, 368, 513, 402, 'rgba(90,60,40,0.7)', 3);
  windows(ctx, 470, 428, 3, 2, 36, 48, 18, 24, 141, 0.55);
  // String bulbs across the right roof; bulb index 3 near (393, 176) is a difference.
  line(ctx, 352, 150, 352, 330, '#3c2c48', 5);
  stringLights(ctx, 352, 156, 596, 196, 34, 7, v === 1 ? { dark: 1 } : {});
  // Rooftop cat at (432, 316).
  if (v === 0) cat(ctx, 432, 322, 1.25, '#e08a3c', '#f6e3c8');
  // Terrace garden: flower pots at (327, 423) are a difference.
  poly(ctx, [[238, 560], [262, 446], [452, 446], [486, 560]], '#6e4a52');
  for (let i = 0; i < 5; i++) line(ctx, 258 + i * 4, 468 + i * 20, 460 + i * 6, 468 + i * 20, 'rgba(52,34,44,0.45)', 3);
  const pot = (x, y, flower) => {
    poly(ctx, [[x - 17, y], [x + 17, y], [x + 12, y + 30], [x - 12, y + 30]], '#b0552f');
    rect(ctx, x - 19, y - 6, 38, 9, '#8a4226');
    for (let i = -2; i <= 2; i++) {
      line(ctx, x, y - 6, x + i * 9, y - 26 - Math.abs(i) * -3, '#3e7d4e', 3);
      circ(ctx, x + i * 10, y - 30 + Math.abs(i) * 4, 7, flower);
      circ(ctx, x + i * 10, y - 30 + Math.abs(i) * 4, 2.6, '#fff3c4');
    }
    ell(ctx, x - 12, y - 16, 9, 4.5, '#4c9159', -0.6);
    ell(ctx, x + 12, y - 16, 9, 4.5, '#4c9159', 0.6);
  };
  pot(327, 452, v === 0 ? '#ff8fa3' : '#6ea8fe');
  pot(392, 458, '#ffd166');
  pot(272, 462, '#b565a7');
  // Table, chairs, watering can, antenna.
  ell(ctx, 440, 512, 34, 9, '#f3e5cf');
  line(ctx, 440, 512, 440, 544, '#5a4632', 5);
  circ(ctx, 428, 500, 6, '#e63946'); circ(ctx, 452, 500, 6, '#2ec4b6');
  poly(ctx, [[352, 528], [382, 528], [378, 552], [356, 552]], '#2a9d8f');
  curve(ctx, 382, 534, 402, 522, 406, 508, '#2a9d8f', 5);
  line(ctx, 540, 282, 540, 196, '#2c2440', 4);
  line(ctx, 516, 214, 564, 214, '#2c2440', 3);
  line(ctx, 522, 232, 558, 232, '#2c2440', 3);
  pigeonsOnWire(ctx);
  void t;
}

function pigeonsOnWire(ctx) {
  curve(ctx, 352, 120, 470, 152, 600, 118, 'rgba(40,32,56,0.7)', 2);
  [[420, 134], [452, 140], [540, 128]].forEach(([x, y]) => {
    ell(ctx, x, y, 10, 7, '#4a4258');
    circ(ctx, x + 9, y - 6, 4.5, '#4a4258');
    poly(ctx, [[x - 9, y], [x - 19, y - 5], [x - 17, y + 4]], '#4a4258');
  });
}

// ----------------------------------------------------------------- canal ---
function firework(ctx, x, y, r, colour, seed) {
  glow(ctx, x, y, r * 1.15, 'rgba(255,220,160,0.18)');
  const rand = rng(seed);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + rand() * 0.12;
    const len = r * (0.72 + rand() * 0.32);
    const x1 = x + Math.cos(a) * len;
    const y1 = y + Math.sin(a) * len + len * 0.14;
    line(ctx, x + Math.cos(a) * r * 0.18, y + Math.sin(a) * r * 0.18, x1, y1, colour, 3);
    circ(ctx, x1, y1, 3.2, colour);
  }
  circ(ctx, x, y, 5, '#fff8e6');
  sparkle(ctx, x, y, 13, 'rgba(255,248,230,0.9)');
}

function canalHouse(ctx, x, y, w, h, colour, seed) {
  rect(ctx, x, y, w, h, colour);
  // Stepped gable.
  poly(ctx, [[x, y], [x + w, y], [x + w, y - 16], [x + w * 0.72, y - 16],
    [x + w * 0.72, y - 32], [x + w * 0.28, y - 32], [x + w * 0.28, y - 16], [x, y - 16]], colour);
  windows(ctx, x + 12, y + 18, Math.max(1, Math.floor((w - 16) / 30)), Math.floor(h / 46), 30, 46, 15, 22, seed, 0.62);
}

function drawCanal(ctx, v, t) {
  rect(ctx, 0, 0, 600, 560, grad(ctx, 0, 400, [[0, '#141433'], [0.6, '#2c2450'], [1, '#4a3464']]));
  stars(ctx, 71, 90, 210);
  moon(ctx, 522, 66, 24);
  // Fireworks; the big burst at (144, 95) is a difference.
  firework(ctx, 144, 95, 62, v === 0 ? '#ffd166' : '#ef476f', 201);
  firework(ctx, 348, 72, 42, '#2ec4b6', 202);
  firework(ctx, 452, 150, 34, '#8ecae6', 203);
  firework(ctx, 64, 190, 30, '#ff8fa3', 204);
  // Canal houses, both banks.
  canalHouse(ctx, -6, 238, 82, 190, '#6e4a5e', 211);
  canalHouse(ctx, 72, 268, 74, 160, '#7d5560', 212);
  canalHouse(ctx, 454, 268, 74, 160, '#75506a', 213);
  canalHouse(ctx, 524, 232, 82, 196, '#66465e', 214);
  // canal-window difference at (81, 258) on the left bank.
  rr(ctx, 73, 246, 16, 24, 3, v === 0 ? '#ffe6a3' : '#2c2c4e');
  if (v === 0) glow(ctx, 81, 258, 26, 'rgba(255,220,140,0.45)');
  line(ctx, 81, 246, 81, 270, 'rgba(90,60,40,0.6)', 2);
  // Distant rooftops behind the bridge.
  poly(ctx, [[140, 330], [210, 268], [280, 330]], '#3a2c55');
  poly(ctx, [[320, 330], [392, 262], [462, 330]], '#42325e');
  windows(ctx, 196, 306, 3, 1, 30, 40, 12, 16, 221, 0.7);
  windows(ctx, 356, 302, 3, 1, 30, 40, 12, 16, 222, 0.7);
  // Bunting from the right bank; flag index 1 near (465, 160) is a difference.
  bunting(ctx, 356, 118, 592, 196, 30, ['#ff8fa3', '#ffd166', '#2ec4b6', '#8ecae6'],
    v === 1 ? { count: 8, override: { index: 3, colour: '#ef476f' } } : { count: 8 });
  bunting(ctx, 8, 196, 244, 118, 30, ['#ffd166', '#2ec4b6', '#ff8fa3', '#8ecae6'], { count: 8 });
  // Bridge with arch, railing and lamps; centre lamp (300, 244) is a difference.
  poly(ctx, [[128, 428], [128, 372], [200, 330], [400, 330], [472, 372], [472, 428],
    [398, 428], [398, 392], [360, 362], [240, 362], [202, 392], [202, 428]], '#7d5560');
  for (let i = 0; i < 12; i++) {
    const x = 150 + i * 27;
    const y = 352 - Math.sin((i / 11) * Math.PI) * 20;
    line(ctx, x, y, x, y - 26, '#4a3464', 4);
  }
  curve(ctx, 140, 330, 300, 296, 460, 330, '#4a3464', 5);
  lampPost(ctx, 196, 352, 58);
  lampPost(ctx, 404, 352, 58);
  // Centre lamp drawn taller so its globe sits at (300, 244).
  line(ctx, 300, 330, 300, 258, '#2c2f45', 5);
  if (v === 0) glow(ctx, 300, 244, 46, 'rgba(255,205,110,0.45)');
  circ(ctx, 300, 244, 11, v === 0 ? '#ffe3a1' : '#5a5e78');
  poly(ctx, [[286, 238], [314, 238], [300, 222]], '#2c2f45');
  person(ctx, 238, 334, 0.82, '#31556e');
  person(ctx, 262, 330, 0.78, '#c94f4f', '#c98a5e');
  person(ctx, 352, 332, 0.8, '#315e46', '#e8b48c', '#e9c46a');
  // Water.
  rect(ctx, 0, 428, 600, 132, grad(ctx, 428, 560, [[0, '#33295c'], [1, '#1a2048']]));
  rect(ctx, 0, 420, 150, 12, '#5a4258');
  rect(ctx, 450, 420, 150, 12, '#5a4258');
  waterShimmer(ctx, 440, 550, 231, 'rgba(255,205,140,0.32)');
  waterShimmer(ctx, 446, 548, 232, 'rgba(150,190,255,0.2)');
  // Firework reflections.
  for (let i = 0; i < 8; i++) {
    line(ctx, 110 + (i % 3) * 26, 446 + i * 13, 150 + (i % 3) * 26, 446 + i * 13,
      v === 0 ? 'rgba(255,209,102,0.4)' : 'rgba(239,71,111,0.4)', 3);
  }
  // Moon reflection at (507, 473) is a difference.
  if (v === 0) {
    for (let i = 0; i < 7; i++) {
      const y = 448 + i * 13;
      const w = 18 + i * 6 + Math.sin(t * 2.2 + i) * 5;
      line(ctx, 507 - w / 2, y, 507 + w / 2, y, 'rgba(247,232,184,0.55)', 3.5);
    }
  }
  // Festival boat under the bridge; its lantern (300, 372) is a difference.
  const bob = Math.sin(t * 1.7) * 2;
  poly(ctx, [[206, 452 + bob], [394, 452 + bob], [362, 488 + bob], [238, 488 + bob]], '#8a4a3a');
  rect(ctx, 206, 452 + bob, 188, 8, '#6e3a2e');
  for (let i = 0; i < 6; i++) circ(ctx, 238 + i * 26, 470 + bob, 5, '#ffe3a1');
  line(ctx, 300, 452 + bob, 300, 388 + bob, '#4a3428', 5);
  lantern(ctx, 300, 372 + bob, 15, v === 0 ? '#ffb703' : '#2ec46e',
    v === 0 ? 'rgba(255,190,90,0.45)' : 'rgba(80,230,150,0.45)');
  stringLights(ctx, 214, 446 + bob, 386, 446 + bob, 16, 7);
  person(ctx, 252, 452 + bob, 0.85, '#31556e');
  person(ctx, 348, 452 + bob, 0.85, '#8a4a7d', '#c98a5e');
  ell(ctx, 300, 498 + bob, 100, 7, 'rgba(14,18,44,0.5)');
  // Small rowboat, left bank.
  poly(ctx, [[34, 492], [128, 492], [110, 514], [52, 514]], '#2e6f73');
  line(ctx, 80, 492, 80, 452, '#4a3428', 4);
  lantern(ctx, 80, 464, 9, '#ffd166');
  // Duck at (180, 476) is a difference.
  if (v === 0) {
    ell(ctx, 180, 488, 26, 5, 'rgba(160,200,255,0.3)');
    ell(ctx, 180, 478, 19, 11, '#f3e5cf');
    poly(ctx, [[164, 472], [148, 462], [162, 482]], '#e6d3ac');
    circ(ctx, 196, 466, 8.5, '#2a9d8f');
    poly(ctx, [[203, 465], [216, 468], [203, 472]], '#f4842c');
    circ(ctx, 198, 464, 1.6, '#26222e');
    ell(ctx, 178, 478, 11, 6, '#d9c9a8', -0.2);
  }
  // Bank lanterns.
  lantern(ctx, 158, 402, 11, '#ff8fa3', 'rgba(255,143,163,0.35)');
  lantern(ctx, 442, 402, 11, '#ffd166');
  lampPost(ctx, 36, 428, 66);
  lampPost(ctx, 564, 428, 66);
}

const PAINTERS = {
  harbor: drawHarbor,
  market: drawMarket,
  clocktower: drawClocktower,
  rooftops: drawRooftops,
  canal: drawCanal,
};

export function drawScene(ctx, sceneId, variant, t = 0) {
  const paint = PAINTERS[sceneId];
  if (!paint) throw new Error(`unknown scene ${sceneId}`);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 600, 560);
  ctx.clip();
  paint(ctx, variant, t);
  ctx.restore();
}
