// ================== Level ==================
// D = dirt/grass, S = stone pillar, W = one-way wooden platform
// The valley is designed on a 440-column grid, then flat stretches are widened (gaps keep their size).
const BASE_COLS = COLS;
const baseGrid = Array.from({ length: ROWS }, () => Array(BASE_COLS).fill('.'));
function ground(x0, x1, h) { for (let x = x0; x <= x1; x++) for (let y = ROWS - h; y < ROWS; y++) baseGrid[y][x] = 'D'; }
function pillar(x0, x1, top) { for (let x = x0; x <= x1; x++) for (let y = top; y < ROWS; y++) baseGrid[y][x] = 'S'; }
function plat(x0, x1, row) { for (let x = x0; x <= x1; x++) baseGrid[row][x] = 'W'; }

ground(0, 19, 3); ground(10, 13, 4);
ground(22, 49, 3); ground(30, 33, 4); ground(34, 37, 5); ground(38, 41, 4);
plat(43, 46, 6);
plat(51, 53, 8);
ground(55, 79, 3); plat(60, 62, 7); plat(64, 67, 5);
ground(80, 86, 3); pillar(89, 90, 7);
ground(93, 120, 3); plat(97, 100, 6); plat(103, 105, 4); ground(112, 116, 5);
ground(124, 140, 4); plat(141, 143, 7);
ground(144, 160, 3); plat(150, 153, 6);
ground(160, 190, 3);
ground(194, 205, 3); plat(198, 200, 6);
pillar(208, 209, 7); pillar(212, 213, 5);
ground(216, 235, 3); ground(222, 225, 5); plat(229, 232, 6);
plat(236, 238, 8);
ground(239, 255, 4); plat(244, 247, 5); plat(250, 252, 3);
ground(258, 290, 3);
ground(294, 310, 3); plat(300, 303, 6); plat(306, 308, 4);
pillar(313, 314, 6);
ground(317, 335, 4); ground(325, 328, 6); plat(331, 334, 4);
plat(336, 338, 8);
ground(339, 385, 3);
ground(389, 439, 3); plat(392, 395, 6); ground(405, 409, 5); plat(414, 417, 6); plat(420, 422, 4);

// duplicate every other column in the middle of flat ground (same as both neighbours)
const colKey = x => baseGrid.map(r => r[x]).join('');
const xMap = [], srcCols = [];
for (let x = 0; x < BASE_COLS; x++) {
  xMap.push(srcCols.length); srcCols.push(x);
  const k = colKey(x);
  if (x > 0 && x < BASE_COLS - 1 && x % 2 === 0 && k.includes('D') && k === colKey(x - 1) && k === colKey(x + 1)) srcCols.push(x);
}
COLS = srcCols.length;
const grid = Array.from({ length: ROWS }, (_, y) => srcCols.map(x => baseGrid[y][x]));
// designed column -> stretched column
const mapX = tx => xMap[clamp(Math.round(tx), 0, BASE_COLS - 1)];

let curGrid = grid, curCols = COLS; // active collision map (level or arena)
const lockedCols = new Set(); // columns blocked by closed gates (filled in buildings.js)
function tileAt(tx, ty) {
  if (tx < 0 || tx >= curCols) return 'X';
  if (ty < 0 || ty >= ROWS) return '.';
  if (curGrid === grid && lockedCols.has(tx)) return 'S';
  return curGrid[ty][tx];
}
const isSolid = (tx, ty) => { const c = tileAt(tx, ty); return c === 'D' || c === 'S' || c === 'X'; };
const isOneWay = (tx, ty) => tileAt(tx, ty) === 'W';
function groundTop(tx) {
  for (let y = 0; y < ROWS; y++) if (tileAt(tx, y) === 'D') return y;
  return ROWS;
}

// ================== Pre-rendered level ==================
const lvl = document.createElement('canvas');
lvl.width = COLS * T; lvl.height = ROWS * T;
const lx = lvl.getContext('2d');

const OUTLINE = '#3a1f1d';

function drawTree(g, x, by) {
  const OUT = '#1f3a1c';
  // trunk with bark and roots
  g.fillStyle = OUTLINE; g.fillRect(x - 4, by - 30, 8, 30); g.fillRect(x - 8, by - 4, 16, 4);
  g.fillStyle = '#7a4e2e'; g.fillRect(x - 3, by - 30, 6, 29); g.fillRect(x - 7, by - 3, 14, 3);
  g.fillStyle = '#5b3a22'; g.fillRect(x + 1, by - 30, 2, 29); g.fillRect(x + 3, by - 3, 4, 3);
  g.fillStyle = '#9a6a40'; g.fillRect(x - 2, by - 28, 1, 22);
  g.fillStyle = '#4a2e1a'; g.fillRect(x - 1, by - 22, 1, 3); g.fillRect(x, by - 13, 1, 3); g.fillRect(x - 2, by - 8, 1, 2);
  // canopy: outlined leaf clusters, shaded from the top-left
  const cl = [[0, -46, 15], [-13, -38, 11], [13, -38, 11], [-6, -55, 9], [7, -53, 9], [0, -33, 12]];
  for (const [dx, dy, r] of cl) pixelCircle(g, x + dx, by + dy, r + 1, OUT);
  for (const [dx, dy, r] of cl) pixelCircle(g, x + dx, by + dy, r, '#2f6b2a');
  for (const [dx, dy, r] of cl) pixelCircle(g, x + dx - 1, by + dy - 2, r - 2, '#3f8a32');
  for (const [dx, dy, r] of cl) pixelCircle(g, x + dx - 3, by + dy - 4, Math.max(2, r - 7), '#56a83f');
  g.fillStyle = '#24561f';
  for (let i = 0; i < 12; i++) g.fillRect(x - 16 + (rnd() * 32 | 0), by - 56 + (rnd() * 30 | 0), 1, 1);
  g.fillStyle = '#8fd86a';
  for (let i = 0; i < 10; i++) g.fillRect(x - 15 + (rnd() * 22 | 0), by - 62 + (rnd() * 22 | 0), 2, 1);
  if (rnd() < 0.45) { // pink blossoms
    for (let i = 0; i < 7; i++) {
      const bx = x - 13 + (rnd() * 26 | 0), byy = by - 58 + (rnd() * 26 | 0);
      g.fillStyle = '#ff9ec0'; g.fillRect(bx, byy, 2, 2);
      g.fillStyle = '#ffffff'; g.fillRect(bx, byy, 1, 1);
    }
  }
}

function drawDirt(g, x, y, tx, ty) {
  g.fillStyle = '#8a5a35'; g.fillRect(x, y, T, T);
  for (let i = 0; i < 10; i++) {
    g.fillStyle = rnd() < 0.5 ? '#74482a' : '#9b6a40';
    g.fillRect(x + (rnd() * 15 | 0), y + (rnd() * 15 | 0), rnd() < 0.3 ? 2 : 1, 1);
  }
  if (rnd() < 0.15) { // pebble
    const px = x + (rnd() * 11 | 0) + 1, py = y + (rnd() * 11 | 0) + 3;
    g.fillStyle = '#5e3a1f'; g.fillRect(px, py, 4, 3);
    g.fillStyle = '#a3968a'; g.fillRect(px, py, 3, 2);
    g.fillStyle = '#c4b8aa'; g.fillRect(px, py, 1, 1);
  }
  g.fillStyle = '#5e3a1f';
  if (!isSolid(tx - 1, ty)) g.fillRect(x, y, 1, T);
  if (!isSolid(tx + 1, ty)) g.fillRect(x + T - 1, y, 1, T);
}

function drawGrassTop(g, x, y, tx, ty) {
  drawDirt(g, x, y, tx, ty);
  g.fillStyle = '#5fae3e'; g.fillRect(x, y, T, 5);
  for (let i = 0; i < T; i++) {
    const d = rnd() * 3 | 0;
    g.fillStyle = '#4a9232'; g.fillRect(x + i, y + 5, 1, d);
    g.fillStyle = '#2f6b2a'; g.fillRect(x + i, y + 5 + d, 1, 1);
    // blades poking above the surface
    if (rnd() < 0.45) { g.fillStyle = rnd() < 0.5 ? '#5fae3e' : '#4a9232'; g.fillRect(x + i, y - 1, 1, 1); }
    if (rnd() < 0.12) { g.fillStyle = '#86d45e'; g.fillRect(x + i, y - 2, 1, 2); }
  }
  g.fillStyle = '#86d45e';
  for (let i = 0; i < 5; i++) g.fillRect(x + (rnd() * 15 | 0), y + (rnd() * 3 | 0), 2, 1);
  g.fillStyle = '#9fe070';
  for (let i = 0; i < 2; i++) g.fillRect(x + (rnd() * 15 | 0), y, 1, 1);
}

function drawStone(g, x, y, top) {
  g.fillStyle = '#8d8f99'; g.fillRect(x, y, T, T);
  g.fillStyle = '#6b6d78';
  g.fillRect(x, y + 7, T, 1); g.fillRect(x, y + 15, T, 1);
  g.fillRect(x + (top ? 4 : 10), y, 1, 7); g.fillRect(x + (top ? 11 : 3), y + 8, 1, 7);
  g.fillStyle = '#a9abb5'; g.fillRect(x, y, T, 1); g.fillRect(x, y + 8, T, 1);
  g.fillStyle = '#4e505a'; g.fillRect(x, y, 1, T); g.fillRect(x + T - 1, y, 1, T);
  if (top) {
    g.fillStyle = '#2f6b2a'; g.fillRect(x, y, T, 4); g.fillRect(x + 2, y + 4, 3, 1); g.fillRect(x + 9, y + 4, 4, 2);
    g.fillStyle = '#5fae3e'; g.fillRect(x, y, T, 3); g.fillRect(x + 2, y + 3, 3, 1); g.fillRect(x + 9, y + 3, 4, 2);
    g.fillStyle = '#86d45e'; g.fillRect(x + 3, y, 3, 1); g.fillRect(x + 10, y + 1, 2, 1);
  }
}

function drawPlank(g, x, y, left, right) {
  g.fillStyle = OUTLINE; g.fillRect(x, y, T, 7);
  g.fillStyle = '#b8783a'; g.fillRect(x, y + 1, T, 4);
  g.fillStyle = '#d4975a'; g.fillRect(x, y + 1, T, 1);
  g.fillStyle = '#8a5530'; g.fillRect(x, y + 4, T, 1);
  g.fillStyle = '#6b3a1a'; g.fillRect(x + 7, y + 1, 1, 4);
  g.fillStyle = '#e8c07a'; g.fillRect(x + 2, y + 2, 1, 1); g.fillRect(x + 12, y + 2, 1, 1);
  g.fillStyle = OUTLINE;
  if (left) { g.fillRect(x, y, 1, 7); g.fillRect(x + 1, y + 6, 3, 4); }
  if (right) { g.fillRect(x + T - 1, y, 1, 7); g.fillRect(x + 12, y + 6, 3, 4); }
  g.fillStyle = '#8a5530';
  if (left) g.fillRect(x + 2, y + 6, 1, 3);
  if (right) g.fillRect(x + 13, y + 6, 1, 3);
}

const FLOWER_COLORS = ['#ff8fb1', '#ffd23f', '#ffffff', '#b48cff', '#ff6b6b', '#7ec8e3'];
function drawFlower(g, x, y) {
  g.fillStyle = '#2f6b2a'; g.fillRect(x, y - 3, 1, 3); g.fillRect(x + 1, y - 2, 1, 1);
  const c = FLOWER_COLORS[rnd() * FLOWER_COLORS.length | 0];
  g.fillStyle = mixColor(c, '#000000', 0.25);
  g.fillRect(x - 1, y - 5, 3, 1); g.fillRect(x, y - 6, 1, 3);
  g.fillStyle = c; g.fillRect(x - 1, y - 6, 1, 1); g.fillRect(x + 1, y - 6, 1, 1); g.fillRect(x, y - 7, 1, 1);
  g.fillStyle = '#ffe066'; g.fillRect(x, y - 5, 1, 1);
}
function drawTuft(g, x, y) {
  g.fillStyle = '#2f6b2a'; g.fillRect(x, y - 2, 1, 2); g.fillRect(x + 2, y - 2, 1, 2);
  g.fillStyle = '#4a9232'; g.fillRect(x + 1, y - 3, 1, 3);
  g.fillStyle = '#86d45e'; g.fillRect(x + 1, y - 4, 1, 1);
}
function drawBush(g, x, y) {
  const cl = [[0, -5, 5], [-5, -3, 4], [5, -3, 4]];
  for (const [dx, dy, r] of cl) pixelCircle(g, x + dx, y + dy, r + 1, '#1f3a1c');
  for (const [dx, dy, r] of cl) pixelCircle(g, x + dx, y + dy, r, '#2f6b2a');
  for (const [dx, dy, r] of cl) pixelCircle(g, x + dx - 1, y + dy - 1, r - 1, '#3f8a32');
  pixelCircle(g, x - 2, y - 7, 2, '#56a83f');
  if (rnd() < 0.5) { g.fillStyle = '#e8364f'; g.fillRect(x - 3, y - 4, 1, 1); g.fillRect(x + 2, y - 6, 1, 1); g.fillRect(x + 5, y - 3, 1, 1); }
}
function drawRock(g, x, y) {
  g.fillStyle = OUTLINE; g.fillRect(x - 3, y - 4, 7, 4); g.fillRect(x - 2, y - 5, 5, 1);
  g.fillStyle = '#9a9ca6'; g.fillRect(x - 2, y - 4, 5, 3);
  g.fillStyle = '#c4c6d0'; g.fillRect(x - 2, y - 4, 2, 1);
  g.fillStyle = '#6b6d78'; g.fillRect(x + 1, y - 2, 2, 1);
}
function drawFence(g, x0, x1, by) {
  for (const ry of [by - 10, by - 5]) {
    g.fillStyle = OUTLINE; g.fillRect(x0, ry - 1, x1 - x0, 4);
    g.fillStyle = '#c8a070'; g.fillRect(x0, ry, x1 - x0, 2);
    g.fillStyle = '#e8c898'; g.fillRect(x0, ry, x1 - x0, 1);
  }
  for (let px = x0; px <= x1 - 4; px += 9) {
    g.fillStyle = OUTLINE; g.fillRect(px, by - 14, 5, 14); g.fillRect(px + 1, by - 15, 3, 1);
    g.fillStyle = '#c8a070'; g.fillRect(px + 1, by - 14, 3, 14);
    g.fillStyle = '#e8c898'; g.fillRect(px + 1, by - 14, 1, 13);
    g.fillStyle = '#9a7448'; g.fillRect(px + 3, by - 13, 1, 13);
  }
}

// cozy farmhouse; open = door open (she just ran out)
function drawHouse(g, x, by, open = false) {
  const r = (c, X, Y, w, h) => { g.fillStyle = c; g.fillRect(x + X, by + Y, w, h); };
  // chimney (behind the roof)
  r(OUTLINE, 43, -72, 11, 22);
  r('#a05040', 44, -71, 9, 21);
  for (let yy = -68, k = 0; yy < -52; yy += 3, k++) { r('#7a3a30', 44, yy, 9, 1); r('#7a3a30', 44 + (k % 2 ? 2 : 6), yy + 1, 1, 2); }
  r('#c06a58', 44, -71, 2, 20);
  r(OUTLINE, 42, -74, 13, 3); r('#8d8f99', 43, -73, 11, 1);
  // stone foundation
  r(OUTLINE, 2, -6, 60, 6);
  r('#9a9ca6', 3, -5, 58, 5);
  r('#6b6d78', 3, -3, 58, 1);
  for (let sx = 3, k = 0; sx < 60; sx += 7, k++) { r('#6b6d78', sx + (k % 2 ? 3 : 0), -5, 1, 2); r('#6b6d78', sx + (k % 2 ? 0 : 4), -2, 1, 2); r('#c4c6d0', sx + 1, -5, 2, 1); }
  // wooden siding
  r(OUTLINE, 3, -42, 58, 37);
  for (let i = 0, yy = -41; i < 9; i++, yy += 4) {
    r('#d49a5a', 4, yy, 56, 4);
    r('#e8b878', 4, yy, 56, 1);
    r('#9a6a3a', 4, yy + 3, 56, 1);
    for (let sx = 8 + (i % 2) * 7; sx < 58; sx += 14) r('#b87a40', sx, yy + 1, 1, 2);
  }
  r('#b87a40', 4, -41, 56, 2); // shadow under the eave
  r('#8a5530', 4, -41, 3, 36); r('#8a5530', 57, -41, 3, 36);
  r('#a86b3a', 4, -41, 1, 36); r('#a86b3a', 57, -41, 1, 36);
  // roof: shingles, highlight on top of each band, dark outline
  for (let i = 0; i < 26; i++) {
    const half = Math.round(3 + i * 1.32), left = 32 - half, y = -67 + i, band = i >> 2, rb = i % 4;
    r(OUTLINE, left - 1, y, half * 2 + 2, 1);
    r(rb === 0 ? '#e06a4a' : rb === 3 ? '#8e2f2f' : '#c04838', left, y, half * 2, 1);
    if (rb === 1 || rb === 2) for (let sx = left + 2 + (band % 2) * 3; sx < left + half * 2 - 1; sx += 6) r('#8e2f2f', sx, y, 1, 1);
  }
  r(OUTLINE, -3, -42, 70, 1); r('#7a2a24', -2, -42, 68, 1);
  // round attic window
  pixelCircle(g, x + 32, by - 54, 5, OUTLINE); pixelCircle(g, x + 32, by - 54, 4, '#f4ead8'); pixelCircle(g, x + 32, by - 54, 3, '#ffe9a0');
  r('#f4ead8', 32, -57, 1, 7); r('#f4ead8', 29, -54, 7, 1); r('#fff6cc', 30, -56, 1, 1);
  // door
  r(OUTLINE, 11, -30, 16, 26);
  r('#f4ead8', 12, -29, 14, 25);
  if (open) {
    r('#2e1a10', 14, -27, 10, 23); r('#5a3418', 14, -10, 10, 6);
    r(OUTLINE, 14, -27, 4, 23); r('#8a5530', 14, -27, 3, 23); r('#a86b3a', 14, -27, 1, 23);
  } else {
    r('#8a5530', 14, -27, 10, 23);
    r('#6b3a1a', 17, -27, 1, 23); r('#6b3a1a', 20, -27, 1, 23);
    r('#a86b3a', 14, -27, 1, 23);
    r(OUTLINE, 15, -25, 8, 6); r('#ffe9a0', 16, -24, 6, 4); r('#f4ead8', 18, -24, 1, 4);
    r('#ffd23f', 22, -15, 1, 2);
  }
  // stone step + doormat
  r(OUTLINE, 9, -5, 20, 5); r('#b8bac4', 10, -4, 18, 2); r('#8d8f99', 10, -2, 18, 2);
  r('#e8708a', 13, -5, 12, 1);
  // lantern
  r(OUTLINE, 29, -29, 2, 2); r(OUTLINE, 28, -27, 4, 7); r('#ffd23f', 29, -26, 2, 4); r('#fff6cc', 29, -26, 1, 1);
  // window with curtains + flower box
  r(OUTLINE, 34, -33, 22, 17);
  r('#f4ead8', 35, -32, 20, 15);
  r('#ffe9a0', 37, -30, 16, 11);
  r('#fff6cc', 39, -29, 2, 1); r('#fff6cc', 40, -28, 2, 1);
  r('#f28aa8', 37, -30, 3, 11); r('#f28aa8', 50, -30, 3, 11);
  r('#d4678a', 39, -30, 1, 11); r('#d4678a', 50, -30, 1, 11);
  r('#f4ead8', 44, -30, 2, 11); r('#f4ead8', 37, -25, 16, 1);
  r(OUTLINE, 34, -16, 22, 5); r('#8a5530', 35, -15, 20, 3); r('#a86b3a', 35, -15, 20, 1);
  for (const [fx, c] of [[36, '#ff8fb1'], [40, '#ffd23f'], [44, '#ffffff'], [48, '#ff8fb1'], [52, '#b48cff']]) {
    r('#3f8a32', fx, -17, 2, 2); r(c, fx, -19, 2, 2); r('#ffe066', fx, -19, 1, 1);
  }
}

function buildLevel() {
  drawHouse(lx, 4, groundTop(1) * T, true);
  drawFence(lx, 70, 106, groundTop(5) * T);
  const home = mapX(428) * T; // back home at the end of the valley
  drawHouse(lx, home, groundTop(mapX(428)) * T);
  drawFence(lx, home + 68, home + 112, groundTop(mapX(433)) * T);
  for (const tx of [7, 28, 57, 76, 96, 118, 132, 147, 166, 186, 201, 218, 241, 280, 297, 320, 360, 372, 398, 412]) {
    drawTree(lx, mapX(tx) * T + 8, groundTop(mapX(tx)) * T);
  }
  for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) {
    const c = grid[ty][tx], x = tx * T, y = ty * T;
    if (c === 'D') {
      if (tileAt(tx, ty - 1) === '.') drawGrassTop(lx, x, y, tx, ty); else drawDirt(lx, x, y, tx, ty);
    } else if (c === 'S') drawStone(lx, x, y, tileAt(tx, ty - 1) !== 'S');
    else if (c === 'W') drawPlank(lx, x, y, !isOneWay(tx - 1, ty), !isOneWay(tx + 1, ty));
  }
  for (let tx = 0; tx < COLS; tx++) {
    const top = groundTop(tx);
    if (top >= ROWS || tileAt(tx, top - 1) !== '.') continue;
    const y = top * T;
    const n = rnd() < 0.5 ? 1 : 2;
    for (let i = 0; i < n; i++) {
      const x = tx * T + 2 + (rnd() * 12 | 0), r = rnd();
      if (r < 0.38) drawFlower(lx, x, y);
      else if (r < 0.74) drawTuft(lx, x, y);
      else if (r < 0.8 && i === 0 && tx > 8 && tx < mapX(425)) drawBush(lx, x + 2, y);
      else if (r < 0.84) drawRock(lx, x, y);
    }
  }
}
buildLevel();

