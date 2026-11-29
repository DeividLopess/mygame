// ================== Yarn balls (collectibles) ==================

const YARN_COLORS = ['#f27aa6', '#b48cff', '#6fd3b0', '#ffd23f', '#6fb4f2', '#ff8a6b'];
function makeYarn(base) {
  const c = document.createElement('canvas');
  c.width = 11; c.height = 11;
  const g = c.getContext('2d');
  const dark = mixColor(base, '#3a1530', 0.45), light = mixColor(base, '#ffffff', 0.5), line = mixColor(base, '#3a1530', 0.2);
  const inside = (x, y) => (x - 5) ** 2 + (y - 5) ** 2 <= 18;
  for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) {
    if (!inside(x, y)) continue;
    let col = base;
    if (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)) col = dark;
    else if (x < 5 ? (x + y) % 3 === 0 : (x - y + 30) % 3 === 0) col = line; // wrapped strands
    if ((x - 3) ** 2 + (y - 3) ** 2 <= 1 && col !== dark) col = light;
    g.fillStyle = col; g.fillRect(x, y, 1, 1);
  }
  // loose thread tail
  g.fillStyle = dark; g.fillRect(9, 8, 1, 1); g.fillRect(10, 9, 1, 1); g.fillRect(9, 10, 1, 1);
  return c;
}
const yarnSprites = YARN_COLORS.map(makeYarn);

// [tile x, row]
const YARN_POS = [ // spread out: the 10th one sits around the middle of the valley
  [9, 8], [21, 6], [35, 6], [45, 5], [52, 6], [61, 6], [66, 4], [76, 8], [89, 6], [99, 5],
  [104, 3], [114, 6], [122, 6], [130, 7], [138, 6], [142, 6], [151, 5], [158, 8], [166, 8], [172, 7],
  [178, 8], [186, 8], [192, 6], [199, 5], [208, 6], [212, 4], [224, 6], [230, 5], [237, 7], [245, 4],
  [251, 2], [262, 8], [270, 8], [280, 8], [292, 6], [301, 5], [307, 3], [313, 5], [320, 7], [326, 5],
  [332, 3], [337, 7], [350, 8], [362, 8], [372, 8], [387, 6], [394, 5], [407, 6], [421, 3], [429, 8],
];
const yarns = YARN_POS.map(([tx, r], i) => ({ x: mapX(tx) * T + 3, y: r * T + 4, w: 10, h: 10, got: false, ph: rnd() * 6, spr: yarnSprites[i % yarnSprites.length] }));
let yarnCount = 0;

document.getElementById('yarnIcon').getContext('2d').drawImage(yarnSprites[0], 0, 0);
const yarnCountEl = document.getElementById('yarnCount'), yarnPill = document.getElementById('yarnPill');
function updateHud() { yarnCountEl.textContent = `${yarnCount}/${yarns.length}`; }
updateHud();

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
}
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function updateYarns() {
  for (const y of yarns) {
    if (y.got || !overlap(P, y)) continue;
    y.got = true;
    yarnCount++;
    updateHud();
    yarnPill.classList.remove('pop'); void yarnPill.offsetWidth; yarnPill.classList.add('pop');
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * Math.PI * 2, s = 30 + Math.random() * 50;
      particles.push({ x: y.x + 5, y: y.y + 5, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: 0.5, max: 0.5, c: i % 2 ? '#ffffff' : YARN_COLORS[yarns.indexOf(y) % YARN_COLORS.length] });
    }
    sfxPickup();
    if (yarnCount % CONFIG.checkpointACada === 0) setCheckpoint();
  }
}

// ================== Checkpoints ==================
const checkpoints = [];
function setCheckpoint() {
  spawn.x = P.safeX; spawn.y = P.safeY;
  checkpoints.push({ x: Math.round(P.safeX + P.w / 2), y: Math.round(P.safeY + P.h), t: 0 });
  hintEl.textContent = 'Checkpoint salvo! 🚩';
  hintEl.style.display = 'block';
  hintTimer = 2.5;
  tone(659, 0, 0.1, 0.05); tone(880, 0.1, 0.1, 0.05); tone(1175, 0.2, 0.25, 0.05);
}
function drawCheckpoints() {
  for (const c of checkpoints) {
    c.t = Math.min(1, c.t + 1 / 60);
    const top = c.y - 22, flagY = Math.round(c.y - 8 - c.t * 12);
    ctx.fillStyle = '#6b3a1a'; ctx.fillRect(c.x, top, 1, 22);
    ctx.fillStyle = '#e8c07a'; ctx.fillRect(c.x - 1, top - 1, 3, 2);
    const wave = Math.round(Math.sin(time * 6) * 0.8);
    ctx.fillStyle = '#e8708a';
    for (let i = 0; i < 5; i++) ctx.fillRect(c.x + 1, flagY + i, 7 - Math.abs(i - 2) * 2 + (i === 2 ? wave : 0), 1);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(c.x + 2, flagY + 2, 1, 1);
  }
}

function drawYarns() {
  for (const y of yarns) {
    if (y.got) continue;
    ctx.drawImage(y.spr, Math.round(y.x), Math.round(y.y + Math.sin(time * 3 + y.ph) * 1.5));
  }
}

// ================== Particles ==================
const particles = [];
function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.vy += 200 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
}
function drawParticles() {
  for (const p of particles) {
    ctx.globalAlpha = p.life / p.max;
    ctx.fillStyle = p.c;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
  }
  ctx.globalAlpha = 1;
}

