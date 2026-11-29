// ================== Buildings in the valley ==================
// Each minigame happens inside a building: walk into its door to go in.
// A locked gate right after each building only opens once that minigame is done.
const BUILDINGS = [
  { key: 'licao', name: '🏫 Faculdade de Farmácia', at: 106, w: 80, door: 40, draw: drawFaculdade, start: () => startHomework(), done: () => homeworkDone },
  { key: 'academia', name: '💪 Academia', at: 175, w: 80, door: 61, draw: drawAcademia, start: () => startGym(), done: () => gymDone },
  { key: 'carrinho', name: '🚗 Garagem', at: 260, w: 72, door: 54, draw: drawGaragem, start: () => startDrive(), done: () => driveDone },
  { key: 'livros', name: '📚 Biblioteca', at: 341, w: 80, door: 40, draw: drawBiblioteca, start: () => startLibrary(), done: () => libraryDone },
  { key: 'projeto', name: '🏡 Casa', at: 428, w: 64, door: 19, draw: null, start: () => startCraft(), done: () => craftDone, noGate: true },
];

for (const b of BUILDINGS) {
  b.tx = mapX(b.at);
  b.x = b.tx * T;
  b.by = groundTop(b.tx) * T;
  b.doorX = b.x + b.door; // door center
  b.gateTx = b.noGate ? -1 : Math.floor((b.x + b.w) / T) + 1;
  if (b.draw) b.draw(lx, b.x, b.by);
}
// gates are refreshed every frame of play (the *Done flags live in the minigame files, loaded later)
function refreshGates() {
  lockedCols.clear();
  for (const b of BUILDINGS) if (b.gateTx >= 0 && !b.done()) lockedCols.add(b.gateTx);
}

let nearBuilding = null, gateHintCooldown = 0;
function updateBuildings(dt) {
  refreshGates();
  gateHintCooldown = Math.max(0, gateHintCooldown - dt);
  const cx = P.x + P.w / 2;
  // walk into a door -> start that minigame
  for (const b of BUILDINGS) {
    if (b.done() || !P.onGround) continue;
    if (Math.abs(cx - b.doorX) < 6 && P.y + P.h >= b.by - 2) { P.vx = 0; b.start(); return; }
  }
  // building name while nearby
  const near = BUILDINGS.find(b => cx > b.x - 24 && cx < b.x + b.w + 8);
  if (near !== nearBuilding) {
    nearBuilding = near;
    if (near) { hintEl.textContent = near.done() ? `${near.name} ✔` : `${near.name} — entre pela porta`; hintEl.style.display = 'block'; hintTimer = 3; }
  }
  // bumping a locked gate
  for (const b of BUILDINGS) {
    if (b.gateTx < 0 || b.done()) continue;
    if (Math.abs(P.x + P.w - b.gateTx * T) < 2 && gateHintCooldown <= 0) {
      hintEl.textContent = `🔒 Entre na ${b.name.split(' ').slice(1).join(' ')} primeiro!`;
      hintEl.style.display = 'block'; hintTimer = 2.5; gateHintCooldown = 3;
    }
  }
}

// dynamic parts: gates and the bouncing arrow over open doors
function drawBuildings() {
  for (const b of BUILDINGS) {
    if (b.x > camX + W + 40 || b.x + b.w < camX - 40) continue;
    if (!b.done()) { // bouncing arrow above the door
      const ay = b.by - 40 + Math.round(Math.sin(time * 5) * 2), ax = b.doorX;
      ctx.fillStyle = OUTLINE; ctx.fillRect(ax - 4, ay - 1, 9, 4); ctx.fillRect(ax - 3, ay + 3, 7, 2); ctx.fillRect(ax - 1, ay + 5, 3, 2);
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(ax - 3, ay, 7, 3); ctx.fillRect(ax - 2, ay + 3, 5, 1); ctx.fillRect(ax - 1, ay + 4, 3, 1); ctx.fillRect(ax, ay + 5, 1, 1);
    }
    if (b.gateTx < 0) continue;
    const gx = b.gateTx * T, by = b.by;
    // posts
    for (const px of [gx - 2, gx + T - 3]) {
      ctx.fillStyle = OUTLINE; ctx.fillRect(px, by - 26, 5, 26);
      ctx.fillStyle = '#9a7448'; ctx.fillRect(px + 1, by - 25, 3, 25);
      ctx.fillStyle = '#c8a070'; ctx.fillRect(px + 1, by - 25, 1, 25);
    }
    if (!b.done()) { // closed gate with a padlock
      ctx.fillStyle = OUTLINE; ctx.fillRect(gx + 2, by - 22, T - 4, 20);
      ctx.fillStyle = '#c8a070';
      for (let i = 0; i < 3; i++) ctx.fillRect(gx + 3 + i * 4, by - 21, 2, 18);
      ctx.fillRect(gx + 3, by - 18, T - 6, 2); ctx.fillRect(gx + 3, by - 8, T - 6, 2);
      ctx.fillStyle = OUTLINE; ctx.fillRect(gx + 5, by - 16, 6, 6);
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(gx + 6, by - 14, 4, 3);
      ctx.fillStyle = OUTLINE; ctx.fillRect(gx + 6, by - 17, 1, 3); ctx.fillRect(gx + 9, by - 17, 1, 3); ctx.fillRect(gx + 6, by - 18, 4, 1);
    } else { // open gate swung to the side
      ctx.fillStyle = OUTLINE; ctx.fillRect(gx + T - 3, by - 22, 4, 20);
      ctx.fillStyle = '#c8a070'; ctx.fillRect(gx + T - 2, by - 21, 2, 18);
    }
  }
}

// ---------- static building art (drawn once into the level canvas) ----------
function drawFaculdade(g, x, by) {
  const r = (c, X, Y, w, h) => { g.fillStyle = c; g.fillRect(x + X, by + Y, w, h); };
  // steps
  r(OUTLINE, 0, -6, 80, 6); r('#c4c6d0', 1, -5, 78, 2); r('#9a9ca6', 1, -3, 78, 3);
  // walls
  r(OUTLINE, 3, -48, 74, 43); r('#f4ead8', 4, -47, 72, 41); r('#d8cbb4', 4, -47, 72, 3); r('#e6dcc8', 4, -10, 72, 4);
  // pediment roof
  for (let i = 0; i < 16; i++) {
    const half = Math.round(6 + i * 2.5), y = -64 + i;
    r(OUTLINE, 40 - half - 1, y, half * 2 + 2, 1);
    r(i % 5 === 0 ? '#5aa8b8' : '#3f8a9a', 40 - half, y, half * 2, 1);
  }
  r(OUTLINE, -2, -49, 84, 3); r('#e6dcc8', -1, -48, 82, 1);
  // green cross sign
  pixelCircle(g, x + 40, by - 56, 6, OUTLINE); pixelCircle(g, x + 40, by - 56, 5, '#ffffff');
  r('#2f9a5a', 39, -60, 3, 9); r('#2f9a5a', 36, -57, 9, 3); r('#7fe0a0', 39, -60, 1, 3);
  // columns
  for (const cx of [8, 22, 52, 66]) {
    r(OUTLINE, cx - 1, -46, 8, 40);
    r('#ffffff', cx, -45, 6, 38); r('#cfd6de', cx + 4, -45, 2, 38); r('#e6eaf0', cx + 2, -45, 1, 38);
    r(OUTLINE, cx - 2, -46, 10, 3); r('#e6dcc8', cx - 1, -45, 8, 1);
    r(OUTLINE, cx - 2, -9, 10, 3); r('#e6dcc8', cx - 1, -8, 8, 1);
  }
  // windows between the columns
  for (const wx of [15, 59]) {
    r(OUTLINE, wx - 1, -38, 7, 14); r('#9fd8f5', wx, -37, 5, 12); r('#e6f6ff', wx, -37, 1, 4); r('#f4ead8', wx, -31, 5, 1);
  }
  // door with transom
  r(OUTLINE, 32, -34, 17, 28);
  r('#9fd8f5', 33, -33, 15, 4); r('#e6f6ff', 34, -33, 3, 1);
  r('#8a5530', 33, -29, 15, 23); r('#6b3a1a', 40, -29, 1, 23); r('#a86b3a', 33, -29, 1, 23);
  r('#ffd23f', 38, -18, 1, 2); r('#ffd23f', 42, -18, 1, 2);
}

function drawAcademia(g, x, by) {
  const r = (c, X, Y, w, h) => { g.fillStyle = c; g.fillRect(x + X, by + Y, w, h); };
  // walls + parapet
  r(OUTLINE, 2, -50, 76, 50); r('#c8ccd4', 3, -49, 74, 49);
  for (let yy = -45; yy < -2; yy += 6) r('#b4b8c2', 3, yy, 74, 1);
  r('#5a5470', 3, -49, 74, 5); r('#e8708a', 3, -44, 74, 2); r('#7a7490', 3, -49, 74, 1);
  // sign board with a dumbbell
  r(OUTLINE, 24, -61, 32, 12); r('#3a3550', 25, -60, 30, 10);
  r('#ffd23f', 31, -56, 18, 2); r('#ffd23f', 28, -59, 3, 8); r('#ffd23f', 49, -59, 3, 8); r('#ffd23f', 26, -57, 2, 4); r('#ffd23f', 52, -57, 2, 4);
  // big window showing a treadmill and weights
  r(OUTLINE, 7, -38, 40, 26); r('#9fd8f5', 8, -37, 38, 24); r('#c4ecff', 8, -37, 38, 6);
  r('#5a5470', 12, -18, 18, 3); r('#5a5470', 27, -30, 2, 13); r('#5a5470', 25, -31, 6, 2); r('#7fe07a', 26, -31, 2, 1);
  for (let i = 0; i < 3; i++) { r('#5a5470', 34 + i * 4, -22, 1, 4); r('#e8364f', 33 + i * 4, -21, 1, 2); r('#e8364f', 35 + i * 4, -21, 1, 2); }
  r('#e6f6ff', 10, -35, 3, 1); r('#e6f6ff', 11, -34, 3, 1);
  // glass door
  r(OUTLINE, 53, -30, 17, 30); r('#9aa8b4', 54, -29, 15, 29); r('#9fd8f5', 56, -27, 11, 25); r('#c4ecff', 56, -27, 2, 25);
  r('#5a5470', 61, -27, 1, 25); r(OUTLINE, 59, -15, 1, 5); r(OUTLINE, 63, -15, 1, 5);
  r('#5a5470', 52, -2, 19, 2);
}

function drawGaragem(g, x, by) {
  const r = (c, X, Y, w, h) => { g.fillStyle = c; g.fillRect(x + X, by + Y, w, h); };
  // walls + flat roof
  r(OUTLINE, 2, -42, 68, 42); r('#e8dcc8', 3, -41, 66, 41);
  for (let yy = -37; yy < -2; yy += 5) r('#d8cbb4', 3, yy, 66, 1);
  r(OUTLINE, 0, -46, 72, 5); r('#5a5470', 1, -45, 70, 3); r('#7a7490', 1, -45, 70, 1);
  // roll-up door
  r(OUTLINE, 6, -33, 36, 33); r('#a9abb5', 7, -32, 34, 32);
  for (let yy = -30; yy < 0; yy += 3) r('#8d8f99', 7, yy, 34, 1);
  r('#6b6d78', 22, -4, 4, 2);
  // "P" parking sign
  r(OUTLINE, 47, -40, 13, 13); r('#3f6fc0', 48, -39, 11, 11);
  r('#ffffff', 51, -37, 2, 7); r('#ffffff', 53, -37, 3, 1); r('#ffffff', 56, -36, 1, 2); r('#ffffff', 53, -34, 3, 1);
  // side door (where she goes in)
  r(OUTLINE, 47, -25, 15, 25); r('#8a5530', 48, -24, 13, 24); r('#a86b3a', 48, -24, 1, 24);
  r(OUTLINE, 50, -22, 9, 6); r('#ffe9a0', 51, -21, 7, 4); r('#ffd23f', 58, -12, 1, 2);
  // the black car parked in front (side view)
  r(OUTLINE, 8, -15, 30, 10); r(OUTLINE, 13, -21, 18, 7);
  r('#2b2b33', 9, -14, 28, 8); r('#2b2b33', 14, -20, 16, 6);
  r('#9fd8f5', 15, -19, 6, 4); r('#9fd8f5', 23, -19, 6, 4); r('#e6f6ff', 15, -19, 1, 2);
  r('#45454f', 9, -14, 28, 1); r('#fff3a0', 35, -12, 2, 2); r('#e8364f', 9, -12, 1, 2);
  for (const wx of [14, 30]) { pixelCircle(g, x + wx, by - 5, 4, OUTLINE); pixelCircle(g, x + wx, by - 5, 3, '#1e1e26'); pixelCircle(g, x + wx, by - 5, 1, '#9aa8b4'); }
}

function drawBiblioteca(g, x, by) {
  const r = (c, X, Y, w, h) => { g.fillStyle = c; g.fillRect(x + X, by + Y, w, h); };
  // steps
  r(OUTLINE, 26, -5, 28, 5); r('#c4c6d0', 27, -4, 26, 2); r('#9a9ca6', 27, -2, 26, 2);
  // brick walls
  r(OUTLINE, 3, -46, 74, 42); r('#b8604a', 4, -45, 72, 41);
  for (let yy = -42, k = 0; yy < -4; yy += 4, k++) {
    r('#8a4434', 4, yy, 72, 1);
    for (let bx = 4 + (k % 2) * 4; bx < 76; bx += 8) r('#8a4434', bx, yy - 3, 1, 3);
  }
  r('#d47a62', 4, -45, 72, 1);
  r('#e6dcc8', 4, -8, 72, 3); r(OUTLINE, 3, -9, 74, 1);
  // roof
  for (let i = 0; i < 18; i++) {
    const half = Math.round(8 + i * 2.2), y = -64 + i;
    r(OUTLINE, 40 - half - 1, y, half * 2 + 2, 1);
    r(i % 4 === 0 ? '#5a8a7a' : i % 4 === 3 ? '#2a4a40' : '#3f6a5a', 40 - half, y, half * 2, 1);
  }
  // open-book sign
  r(OUTLINE, 29, -57, 22, 11); r('#fff8e8', 30, -56, 9, 9); r('#fff8e8', 41, -56, 9, 9); r('#c8506e', 39, -56, 2, 9);
  for (let ly = -54; ly < -48; ly += 2) { r('#c9b8a0', 32, ly, 5, 1); r('#c9b8a0', 43, ly, 5, 1); }
  // arched windows with warm light
  for (const wx of [10, 58]) {
    r(OUTLINE, wx - 1, -36, 14, 24); r('#e6dcc8', wx, -35, 12, 22);
    r('#ffe9a0', wx + 2, -32, 8, 18); r('#ffe9a0', wx + 3, -33, 6, 1);
    r('#e6dcc8', wx + 5, -32, 2, 18); r('#e6dcc8', wx + 2, -24, 8, 1); r('#fff6cc', wx + 2, -31, 2, 1);
  }
  // arched door
  r(OUTLINE, 32, -32, 17, 27); r('#6b3a1a', 33, -30, 15, 25); r('#6b3a1a', 35, -31, 11, 1);
  r('#8a5530', 34, -29, 6, 24); r('#8a5530', 41, -29, 6, 24); r('#a86b3a', 34, -29, 1, 24);
  r('#ffd23f', 38, -17, 1, 2); r('#ffd23f', 42, -17, 1, 2);
}
