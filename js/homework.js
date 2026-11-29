// ================== Homework boss arena ==================
// The player answers by standing on the button of the right answer.
const ARENA_COLS = 20, FLOOR_Y = 10 * T;
const PAD_X = [64, 160, 256];
const PAD_COLORS = ['#f27aa6', '#6fb4f2', '#ffd23f'];
const HOLD_TIME = 0.7;
const BOSS_NAME = 'Lição de Farmácia';

const arenaGrid = Array.from({ length: ROWS }, (_, y) => Array.from({ length: ARENA_COLS }, (_, x) =>
  (x === 0 || x === ARENA_COLS - 1 || y >= 10 || (y === 9 && (x === 6 || x === 13))) ? 'S' : '.'));

const arenaUI = document.getElementById('arenaUI'), arenaQ = document.getElementById('arenaQ');
const arenaMsg = document.getElementById('arenaMsg'), hpFill = document.getElementById('hpFill');
const arenaStamp = document.getElementById('arenaStamp');
const padLabels = PAD_X.map((x, i) => {
  const el = document.getElementById('pl' + i);
  el.style.left = `calc(${x}px * var(--s))`;
  return el;
});

const arena = {
  phase: 'intro', i: 0, opts: [], hold: [0, 0, 0], lock: false, wait: 0, after: null,
  hp: 1, flash: 0, laugh: 0, shake: 0, dead: false, result: [null, null, null], saved: null,
};
let homeworkDone = false;
const PRAISE = ['Isso!', 'Muito bem!', 'Arrasou!', 'Acertou! ✨'];

function sfxRight() { tone(784, 0, 0.1, 0.05); tone(1047, 0.08, 0.18, 0.05); }
function sfxWrong() { tone(196, 0, 0.12, 0.05); tone(156, 0.1, 0.2, 0.05); }
function sfxFanfare() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, i === 3 ? 0.4 : 0.12, 0.05)); }
function sfxHit() { tone(220, 0, 0.08, 0.06); tone(110, 0.05, 0.2, 0.06); }

// ---- arena background (pharmacy lab) ----
const arenaCanvas = document.createElement('canvas');
arenaCanvas.width = ARENA_COLS * T; arenaCanvas.height = ROWS * T;
(function buildArena() {
  const g = arenaCanvas.getContext('2d');
  g.fillStyle = '#1d2b3a'; g.fillRect(0, 0, arenaCanvas.width, arenaCanvas.height);
  g.fillStyle = '#243848';
  for (let x = 0; x < arenaCanvas.width; x += 16) g.fillRect(x, 0, 1, FLOOR_Y);
  for (let y = 0; y < FLOOR_Y; y += 16) g.fillRect(0, y, arenaCanvas.width, 1);
  g.fillStyle = '#2a4152';
  for (let i = 0; i < 18; i++) g.fillRect((rnd() * 19 | 0) * 16 + 1, (rnd() * 9 | 0) * 16 + 1, 15, 15);
  // green cross sign
  g.fillStyle = '#2f8f5a'; g.fillRect(152, 104, 16, 16);
  g.fillStyle = '#7fe0a0'; g.fillRect(158, 106, 4, 12); g.fillRect(154, 110, 12, 4);
  // shelves with potion bottles
  const BOTTLES = ['#f27aa6', '#6fd3b0', '#ffd23f', '#b48cff', '#6fb4f2', '#ff8a6b'];
  for (const [sx, sy] of [[22, 100], [228, 100], [22, 132], [228, 132]]) {
    g.fillStyle = '#6b3a1a'; g.fillRect(sx, sy, 70, 3);
    for (let bx = sx + 3; bx < sx + 64; bx += 9) {
      const h = 6 + (rnd() * 6 | 0), c = BOTTLES[rnd() * BOTTLES.length | 0];
      g.fillStyle = '#cfd8e0'; g.fillRect(bx + 1, sy - h - 2, 2, 2);
      g.fillStyle = c; g.fillRect(bx, sy - h, 4, h);
      g.fillStyle = '#ffffff'; g.fillRect(bx + 1, sy - h + 1, 1, 2);
    }
  }
  // stone walls + dividers
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < ARENA_COLS; x++) {
    if (arenaGrid[y][x] !== 'S' || y >= 10) continue;
    drawStone(g, x * T, y * T, y === 0 || arenaGrid[y - 1][x] !== 'S');
  }
  // checkered floor
  for (let y = FLOOR_Y; y < arenaCanvas.height; y += 8) for (let x = 0; x < arenaCanvas.width; x += 8) {
    g.fillStyle = ((x + y) / 8) % 2 ? '#b9b2cf' : '#d9d4e8';
    g.fillRect(x, y, 8, 8);
  }
  g.fillStyle = '#8f88a8'; g.fillRect(0, FLOOR_Y, arenaCanvas.width, 2);
})();

// ---- boss: a grumpy giant capsule ----
function drawBoss(cx, cy) {
  const white = arena.flash > 0 && Math.floor(arena.flash * 20) % 2 === 0;
  const out = '#3a1530', L = white ? '#ffffff' : '#f27aa6', R = white ? '#ffffff' : '#f4f0f8';
  pixelCircle(ctx, cx - 14, cy, 11, out); pixelCircle(ctx, cx + 14, cy, 11, out);
  ctx.fillStyle = out; ctx.fillRect(cx - 14, cy - 11, 28, 23);
  pixelCircle(ctx, cx - 14, cy, 10, L); pixelCircle(ctx, cx + 14, cy, 10, R);
  ctx.fillStyle = L; ctx.fillRect(cx - 14, cy - 10, 14, 21);
  ctx.fillStyle = R; ctx.fillRect(cx, cy - 10, 14, 21);
  ctx.fillStyle = out; ctx.fillRect(cx, cy - 10, 1, 21);
  ctx.fillStyle = '#ffd0e0'; ctx.fillRect(cx - 20, cy - 6, 5, 2);
  // eyes + angry brows
  ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - 11, cy - 4, 6, 5); ctx.fillRect(cx + 5, cy - 4, 6, 5);
  ctx.fillStyle = out; ctx.fillRect(cx - 12, cy - 4, 8, 1); ctx.fillRect(cx + 4, cy - 4, 8, 1);
  const px = clamp(Math.round((P.x - cx) / 40), -2, 2);
  ctx.fillStyle = '#2b1a12'; ctx.fillRect(cx - 9 + px, cy - 2, 2, 2); ctx.fillRect(cx + 7 + px, cy - 2, 2, 2);
  ctx.fillStyle = out; pixLine(cx - 12, cy - 8, cx - 5, cy - 5); pixLine(cx + 12, cy - 8, cx + 5, cy - 5);
  // mouth
  if (arena.laugh > 0) { ctx.fillRect(cx - 4, cy + 4, 8, 4); ctx.fillStyle = '#e8364f'; ctx.fillRect(cx - 2, cy + 6, 4, 2); }
  else { ctx.fillRect(cx - 4, cy + 5, 8, 1); ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - 3, cy + 6, 2, 1); ctx.fillRect(cx + 1, cy + 6, 2, 1); }
}

// ---- flow ----
function startHomework() {
  homeworkDone = true;
  state = 'homework';
  P.vx = 0;
  showDialog(CONFIG.nome, 'A faculdade! Ah não... eu esqueci da lição de casa de Farmácia! Vou entrar e terminar antes de continuar.',
    () => transitionTo(enterArena));
}

function enterArena() {
  arena.saved = { x: P.x, y: P.y };
  curGrid = arenaGrid; curCols = ARENA_COLS;
  P.x = 30; P.y = FLOOR_Y - P.h; P.vx = P.vy = 0; P.face = 1;
  particles.length = 0;
  Object.assign(arena, { phase: 'intro', i: 0, hp: 1, flash: 0, laugh: 0, shake: 0, dead: false, wait: 0, after: null });
  state = 'arena';
  arenaUI.style.display = 'block';
  hintEl.style.display = 'none'; hintTimer = 0;
  arenaStamp.style.display = 'none';
  arenaQ.textContent = '';
  padLabels.forEach(el => { el.textContent = '?'; el.className = 'padLabel'; });
  hpFill.style.width = '100%';
  arenaMsg.textContent = '';
  startMusic(SONGS.boss);
  showDialog(BOSS_NAME, 'Hahaha! Ninguém passa por mim sem acertar minhas perguntas de Farmácia!', () =>
    showDialog(CONFIG.nome, 'Pode vir! Eu estudei!', () => {
      arenaMsg.textContent = 'Fique em cima do botão da resposta certa!';
      setupQuestion();
      arena.phase = 'quiz';
    }));
}

function setupQuestion() {
  const q = CONFIG.licao[arena.i];
  arenaQ.textContent = q.q;
  // the right answer always lands on a different button than last time
  const spots = [0, 1, 2].filter(n => n !== arena.lastPos);
  const pos = spots[Math.random() * spots.length | 0];
  arena.lastPos = pos;
  const wrong = shuffle(q.a.slice(1));
  arena.opts = [0, 1, 2].map(n => {
    const text = n === pos ? q.a[0] : wrong.pop();
    return { text, right: text === q.a[0] };
  });
  arena.opts.forEach((o, n) => { padLabels[n].textContent = o.text; padLabels[n].className = 'padLabel'; });
  arena.hold = [0, 0, 0];
  arena.result = [null, null, null];
  arena.lock = padUnderPlayer() >= 0; // step off first if already standing on one
}

function padUnderPlayer() {
  if (!P.onGround || Math.abs(P.y + P.h - FLOOR_Y) > 1) return -1;
  const c = P.x + P.w / 2;
  return PAD_X.findIndex(x => Math.abs(c - x) <= 12);
}

function judge(n) {
  const label = padLabels[n];
  if (arena.opts[n].right) {
    arena.result[n] = 'right';
    label.classList.add('right');
    sfxRight(); sfxHit();
    arena.flash = 0.4; arena.shake = 0.3;
    arena.hp = 1 - (arena.i + 1) / CONFIG.licao.length;
    hpFill.style.width = `${arena.hp * 100}%`;
    for (let k = 0; k < 16; k++) {
      const a = Math.random() * Math.PI * 2, s = 30 + Math.random() * 60;
      particles.push({ x: 160, y: 88, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.6, max: 0.6, c: k % 2 ? '#ffffff' : '#ffd23f' });
    }
    const allRight = arena.opts.every(o => o.right);
    arenaMsg.textContent = allRight ? 'Claro que é você! Qualquer resposta tava certa 💖' : PRAISE[Math.random() * PRAISE.length | 0];
    arena.phase = 'wait';
    arena.wait = allRight ? 1.8 : 1.0;
    arena.after = () => {
      arena.i++;
      if (arena.i < CONFIG.licao.length) { setupQuestion(); arena.phase = 'quiz'; } else defeatBoss();
    };
  } else {
    arena.result[n] = 'wrong';
    label.classList.remove('wrong'); void label.offsetWidth; label.classList.add('wrong');
    sfxWrong();
    arena.laugh = 1.0;
    arenaMsg.textContent = 'Errou! Hahaha! Tenta de novo 😈';
    P.vy = -260;
    P.vx = (P.x + P.w / 2 < PAD_X[n] ? -1 : 1) * MAXV;
    arena.hold[n] = 0;
    arena.lock = true;
  }
}

function defeatBoss() {
  arena.dead = true;
  arena.phase = 'wait';
  stopMusic();
  sfxFanfare();
  const PILLS = ['#f27aa6', '#f4f0f8', '#ffd23f', '#6fd3b0', '#b48cff'];
  for (let k = 0; k < 60; k++) {
    const a = Math.random() * Math.PI * 2, s = 20 + Math.random() * 90;
    particles.push({ x: 160, y: 88, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 1.2, max: 1.2, c: PILLS[k % PILLS.length] });
  }
  arenaQ.textContent = 'A lição foi derrotada!';
  arenaMsg.textContent = '';
  arenaStamp.style.display = 'block';
  arena.wait = 2.6;
  arena.after = () => transitionTo(exitArena);
}

function exitArena() {
  arenaUI.style.display = 'none';
  curGrid = grid; curCols = COLS;
  P.x = arena.saved.x; P.y = arena.saved.y; P.vx = P.vy = 0;
  particles.length = 0;
  state = 'play';
  startMusic(SONGS.adventure);
  showDialog(CONFIG.nome, 'Prontinho, lição feita! Agora sim, de volta à caça aos novelos!');
}

function updateArena(dt) {
  arena.flash = Math.max(0, arena.flash - dt);
  arena.laugh = Math.max(0, arena.laugh - dt);
  arena.shake = Math.max(0, arena.shake - dt);
  updateParticles(dt);
  if (dialog) return;
  updatePlayer(dt);
  if (arena.phase === 'wait') {
    arena.wait -= dt;
    if (arena.wait <= 0 && arena.after) { const fn = arena.after; arena.after = null; fn(); }
    return;
  }
  if (arena.phase !== 'quiz') return;
  const pad = padUnderPlayer();
  if (arena.lock) { if (pad < 0) arena.lock = false; return; }
  for (let n = 0; n < 3; n++) arena.hold[n] = n === pad ? arena.hold[n] + dt : 0;
  if (pad >= 0 && arena.hold[pad] >= HOLD_TIME) judge(pad);
}

function drawArena() {
  ctx.drawImage(arenaCanvas, 0, CAMY, W, H, 0, 0, W, H);
  ctx.save();
  ctx.translate(0, -CAMY);
  const pad = padUnderPlayer();
  PAD_X.forEach((x, n) => {
    const pressed = n === pad;
    const color = arena.result[n] === 'right' ? '#7fe07a' : arena.result[n] === 'wrong' ? '#e8364f' : PAD_COLORS[n];
    ctx.fillStyle = '#5a5470'; ctx.fillRect(x - 14, FLOOR_Y - 1, 28, 3);
    ctx.fillStyle = color; ctx.fillRect(x - 11, FLOOR_Y - (pressed ? 2 : 4), 22, pressed ? 1 : 3);
    ctx.fillStyle = '#ffffff'; if (!pressed) ctx.fillRect(x - 10, FLOOR_Y - 4, 6, 1);
    if (arena.hold[n] > 0) { // confirm bar
      ctx.fillStyle = '#3a1530'; ctx.fillRect(x - 13, FLOOR_Y - 31, 26, 4);
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 12, FLOOR_Y - 30, Math.round(24 * Math.min(1, arena.hold[n] / HOLD_TIME)), 2);
    }
  });
  if (!arena.dead) {
    const sx = arena.shake > 0 ? Math.round((Math.random() - 0.5) * 4) : 0;
    const sy = arena.laugh > 0 ? Math.round(Math.sin(time * 40)) : 0;
    drawBoss(160 + sx, 88 + Math.round(Math.sin(time * 2) * 3) + sy);
  }
  drawPlayer();
  drawParticles();
  ctx.restore();
}
