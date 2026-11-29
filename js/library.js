// ================== Library minigame ==================
// Part 1: catch the books falling from the shelves (dodge the moths).
// Part 2: memory game with book covers — each pair found is a story read.
const BOOKS_TO_CATCH = 8;
const LIB_FLOOR = 150;
const BOOK_COLORS = ['#c8506e', '#4f7fc0', '#3f8a5a', '#d9a030', '#8a5ac0', '#c86a3a'];
const GENRES = [
  ['💖', 'Romance', 'Ele olhou pra ela e soube: era pra sempre.'],
  ['🐉', 'Fantasia', 'O dragão só queria um abraço... e um chá.'],
  ['🔍', 'Mistério', 'O culpado? Foi o gato. Sempre é o gato.'],
  ['👻', 'Terror', 'Uuuh! ...era só o vento. Ou não?'],
  ['🚀', 'Ficção', 'No planeta Novelo, tudo era feito de lã.'],
  ['🌸', 'Poesia', 'Entre linhas e pontos, um coração bordado.'],
];
const librarian = () => `Bibliotecári${petG('o', 'a')} ${pet().nome}`;

const libUI = document.getElementById('libUI'), libTitle = document.getElementById('libTitle');
const libHow = document.getElementById('libHow'), libPanel = document.getElementById('libPanel');
const memoEl = document.getElementById('memo'), memoGrid = document.getElementById('memoGrid');
const memoMsg = document.getElementById('memoMsg'), libStamp = document.getElementById('libStamp');

const lib = {
  phase: 'intro', x: 154, face: 1, anim: 0, moving: false, stun: 0, caught: 0, items: [], spawn: 0,
  wait: 0, after: null, saved: null,
  cards: [], open: [], cur: 0, lock: false, pairs: 0, moves: 0,
};
let libraryDone = false;

function makeBook(color) {
  const c = document.createElement('canvas');
  c.width = 10; c.height = 12;
  const g = c.getContext('2d');
  g.fillStyle = mixColor(color, '#000000', 0.4); g.fillRect(0, 0, 10, 12);
  g.fillStyle = color; g.fillRect(1, 0, 8, 11);
  g.fillStyle = mixColor(color, '#000000', 0.25); g.fillRect(1, 0, 2, 11);
  g.fillStyle = '#fff8e8'; g.fillRect(9, 1, 1, 10); g.fillRect(1, 11, 9, 1);
  g.fillStyle = mixColor(color, '#ffffff', 0.5); g.fillRect(4, 3, 4, 1); g.fillRect(4, 5, 3, 1);
  g.fillStyle = '#ffd23f'; g.fillRect(5, 8, 2, 1);
  return c;
}
const bookSprites = BOOK_COLORS.map(makeBook);
const mothSprite = makeSprite([
  "w......w",
  "ww.oo.ww",
  "wwwOOwww",
  "wwwOOwww",
  ".w.oo.w.",
], { w: '#d8d0c0', o: '#6b5a4a', O: '#8a7a6a' });

// static backdrop: wood wall + tall shelves full of colorful spines
const libCanvas = document.createElement('canvas');
libCanvas.width = W; libCanvas.height = H;
(function buildLibrary() {
  const g = libCanvas.getContext('2d');
  g.fillStyle = '#5a3a2a'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#4e3224'; for (let x = 0; x < W; x += 20) g.fillRect(x, 0, 1, 130);
  const SPINES = ['#c8506e', '#4f7fc0', '#3f8a5a', '#d9a030', '#8a5ac0', '#c86a3a', '#e8d8b8', '#2f5f6f', '#a83a3a'];
  for (const [sx, w] of [[6, 92], [114, 92], [222, 92]]) {
    g.fillStyle = '#3a2418'; g.fillRect(sx - 3, 4, w + 6, 128);
    for (let row = 0; row < 4; row++) {
      const by = 30 + row * 28;
      g.fillStyle = '#2a1a10'; g.fillRect(sx, by - 24, w, 24);
      for (let x = sx + 1; x < sx + w - 3;) {
        const bw = 3 + (rnd() * 4 | 0), bh = 14 + (rnd() * 9 | 0);
        if (rnd() < 0.08) { x += bw; continue; } // gap where a book fell
        const c = SPINES[rnd() * SPINES.length | 0];
        g.fillStyle = c; g.fillRect(x, by - bh, bw, bh);
        g.fillStyle = mixColor(c, '#ffffff', 0.35); g.fillRect(x, by - bh + 3, bw, 1);
        g.fillStyle = mixColor(c, '#000000', 0.3); g.fillRect(x + bw - 1, by - bh, 1, bh);
        x += bw + (rnd() < 0.2 ? 1 : 0);
      }
      g.fillStyle = '#8a5530'; g.fillRect(sx - 3, by, w + 6, 4);
      g.fillStyle = '#a86b3a'; g.fillRect(sx - 3, by, w + 6, 1);
    }
  }
  // lamps
  for (const lx of [104, 212]) {
    g.fillStyle = '#2a1a10'; g.fillRect(lx + 2, 0, 1, 10);
    g.fillStyle = '#e8c07a'; g.fillRect(lx - 2, 10, 9, 4);
    g.fillStyle = 'rgba(255,228,138,0.18)'; pixelCircle(g, lx + 2, 22, 14, 'rgba(255,228,138,0.12)');
  }
  // floor: wood + red carpet
  g.fillStyle = '#7a4a2a'; g.fillRect(0, 132, W, 48);
  g.fillStyle = '#6b3f22'; for (let y = 136; y < H; y += 7) g.fillRect(0, y, W, 1);
  g.fillStyle = '#8e2f3a'; g.fillRect(12, 146, W - 24, 30);
  g.fillStyle = '#b8423a'; g.fillRect(16, 149, W - 32, 24);
  g.fillStyle = '#e8c07a';
  for (let x = 20; x < W - 20; x += 8) { g.fillRect(x, 150, 2, 1); g.fillRect(x + 4, 171, 2, 1); }
  // reading armchair + stool
  g.fillStyle = '#6b2a3a'; g.fillRect(282, 118, 30, 28);
  g.fillStyle = '#8e3a4e'; g.fillRect(278, 132, 38, 12);
  g.fillStyle = '#4a1a2a'; g.fillRect(279, 144, 3, 5); g.fillRect(311, 144, 3, 5);
})();

function sfxPage() { tone(1200, 0, 0.03, 0.03); tone(900, 0.03, 0.04, 0.025); }

function startLibrary() {
  libraryDone = true;
  state = 'homework'; // frozen level while the dialog plays
  P.vx = 0;
  showDialog(CONFIG.nome, 'A biblioteca! Hora da minha leitura, vou entrar um pouquinho...', () => transitionTo(enterLibrary));
}

function enterLibrary() {
  lib.saved = { x: P.x, y: P.y };
  state = 'library';
  particles.length = 0;
  hintEl.style.display = 'none'; hintTimer = 0;
  Object.assign(lib, { phase: 'intro', x: 154, face: 1, stun: 0, caught: 0, items: [], spawn: 1, after: null });
  libUI.style.display = 'block';
  libPanel.style.display = 'none';
  memoEl.style.display = 'none';
  libStamp.style.display = 'none';
  startMusic(SONGS.library);
  showDialog(librarian(), `${pet().som}! Que bom que você veio... mas as estantes estão uma bagunça e os livros estão caindo!`, () =>
    showDialog(librarian(), `Pega ${BOOKS_TO_CATCH} livros antes que caiam no chão. E cuidado com as traças!`, startCatch));
}

function startCatch() {
  lib.phase = 'catch';
  libPanel.style.display = 'block';
  libTitle.textContent = `Livros pegos: 0/${BOOKS_TO_CATCH}`;
  libHow.textContent = '← → para andar e pegar os livros';
}

function spawnItem() {
  const moth = lib.caught >= 2 && Math.random() < 0.25;
  lib.items.push({
    moth, x: 16 + Math.random() * (W - 40), y: -14,
    vy: moth ? 45 : 55 + Math.random() * 35 + lib.caught * 4,
    ph: Math.random() * 6, spr: moth ? mothSprite : bookSprites[Math.random() * bookSprites.length | 0],
  });
}

function updateCatch(dt) {
  lib.moving = false;
  if (lib.stun <= 0) {
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (dir) { lib.x = clamp(lib.x + dir * 110 * dt, 8, W - 24); lib.face = dir; lib.moving = true; lib.anim += dt; }
  }
  lib.spawn -= dt;
  if (lib.spawn <= 0) { spawnItem(); lib.spawn = 0.75 + Math.random() * 0.5; }
  const hands = { x: lib.x + 1, y: LIB_FLOOR - 25, w: 14, h: 10 };
  for (const it of lib.items) {
    it.y += it.vy * dt;
    if (it.moth) it.x += Math.sin(time * 4 + it.ph) * 30 * dt;
    if (it.done) continue;
    if (overlap(hands, { x: it.x, y: it.y, w: it.spr.width, h: it.spr.height })) {
      it.done = true;
      if (it.moth) {
        lib.stun = 0.9;
        sfxWrong();
        libHow.textContent = 'Eca, uma traça! 🦋';
      } else {
        lib.caught++;
        sfxPickup();
        libTitle.textContent = `Livros pegos: ${lib.caught}/${BOOKS_TO_CATCH}`;
        libHow.textContent = '← → para andar e pegar os livros';
        for (let k = 0; k < 8; k++) {
          const a = Math.random() * Math.PI * 2;
          particles.push({ x: it.x + 5, y: it.y + 6, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40 - 20, life: 0.4, max: 0.4, c: '#ffd23f' });
        }
      }
    } else if (it.y + it.spr.height >= LIB_FLOOR) {
      it.done = true;
      if (!it.moth) tone(140, 0, 0.08, 0.04); // thud
    }
  }
  lib.items = lib.items.filter(it => !it.done);
  if (lib.caught >= BOOKS_TO_CATCH) {
    lib.items = [];
    lib.phase = 'wait';
    libHow.textContent = 'Todos os livros salvos! 📚';
    sfxRight();
    lib.wait = 1.2;
    lib.after = () => showDialog(librarian(), 'Uau, salvou todos! Agora vamos ler: encontre os pares de capas iguais e descubra cada história.', startMemo);
  }
}

// ---- memory game ----
function startMemo() {
  lib.phase = 'memo';
  libPanel.style.display = 'none';
  memoEl.style.display = 'flex';
  memoMsg.textContent = 'Use as setas e Enter, ou clique nas capas';
  Object.assign(lib, { open: [], cur: 0, lock: false, pairs: 0, moves: 0 });
  memoGrid.innerHTML = '';
  lib.cards = shuffle(GENRES.flatMap((_, i) => [i, i])).map((g, n) => {
    const el = document.createElement('div');
    el.className = 'card';
    el.innerHTML = `<div class="back"></div><div class="face"><span class="emo">${GENRES[g][0]}</span><span>${GENRES[g][1]}</span></div>`;
    el.addEventListener('pointerdown', e => { e.preventDefault(); lib.cur = n; markCursor(); flipCard(n); });
    memoGrid.appendChild(el);
    return { g, el, up: false, done: false };
  });
  markCursor();
}
function markCursor() { lib.cards.forEach((c, n) => c.el.classList.toggle('cur', n === lib.cur)); }
function flipCard(n) {
  const c = lib.cards[n];
  if (lib.phase !== 'memo' || lib.lock || c.up || c.done) return;
  c.up = true; c.el.classList.add('up');
  sfxPage();
  lib.open.push(n);
  if (lib.open.length < 2) return;
  lib.moves++;
  const [a, b] = lib.open.map(i => lib.cards[i]);
  lib.open = [];
  if (a.g === b.g) {
    a.done = b.done = true;
    a.el.classList.add('done'); b.el.classList.add('done');
    sfxRight();
    lib.pairs++;
    memoMsg.textContent = `${GENRES[a.g][0]} ${GENRES[a.g][1]}: "${GENRES[a.g][2]}"`;
    if (lib.pairs === GENRES.length) finishLibrary();
  } else {
    lib.lock = true;
    setTimeout(() => {
      a.up = b.up = false;
      a.el.classList.remove('up'); b.el.classList.remove('up');
      lib.lock = false;
    }, 850);
  }
}
function libraryKey(code) {
  if (lib.phase !== 'memo') return;
  const n = lib.cards.length;
  if (code === 'ArrowLeft' || code === 'KeyA') lib.cur = (lib.cur + n - 1) % n;
  else if (code === 'ArrowRight' || code === 'KeyD') lib.cur = (lib.cur + 1) % n;
  else if (code === 'ArrowUp' || code === 'KeyW') lib.cur = (lib.cur + n - 4) % n;
  else if (code === 'ArrowDown' || code === 'KeyS') lib.cur = (lib.cur + 4) % n;
  else if (code === 'Enter' || code === 'Space') { flipCard(lib.cur); return; }
  else return;
  markCursor();
}

function finishLibrary() {
  lib.phase = 'wait';
  stopMusic();
  setTimeout(() => {
    memoEl.style.display = 'none';
    libStamp.style.display = 'block';
    sfxFanfare();
  }, 1800);
  lib.wait = 4.4;
  lib.after = () => transitionTo(exitLibrary);
}

function exitLibrary() {
  libUI.style.display = 'none';
  particles.length = 0;
  P.x = lib.saved.x; P.y = lib.saved.y; P.vx = P.vy = 0;
  state = 'play';
  startMusic(SONGS.adventure);
  showDialog(CONFIG.nome, `Que leitura gostosa! Li ${GENRES.length} histórias em ${lib.moves} tentativas. Agora, de volta aos novelos!`);
}

function updateLibrary(dt) {
  lib.stun = Math.max(0, lib.stun - dt);
  updateParticles(dt);
  if (dialog) return;
  if (lib.phase === 'wait') {
    lib.wait -= dt;
    if (lib.wait <= 0 && lib.after) { const fn = lib.after; lib.after = null; fn(); }
    return;
  }
  if (lib.phase === 'catch') updateCatch(dt);
}

function drawLibrary() {
  ctx.drawImage(libCanvas, 0, 0);
  // librarian cat on the armchair, with glasses
  const cx = 284, cy = 116;
  ctx.drawImage(pet().sprite, cx, cy);
  ctx.fillStyle = '#3a1530';
  for (const ex of [1, 6]) { // round-ish glasses around each eye
    ctx.fillRect(cx + ex, cy + 4, 4, 1); ctx.fillRect(cx + ex, cy + 7, 4, 1); ctx.fillRect(cx + ex - 1, cy + 5, 1, 2); ctx.fillRect(cx + ex + 4, cy + 5, 1, 2);
  }
  // falling books / moths
  for (const it of lib.items) ctx.drawImage(it.spr, Math.round(it.x), Math.round(it.y));
  // girl (blinks while stunned)
  if (lib.phase === 'memo' || (lib.phase === 'wait' && lib.caught >= BOOKS_TO_CATCH)) {
    drawGirl(250, LIB_FLOOR - 24, 1, false, 0, false); // reading pose next to the chair
    ctx.drawImage(bookSprites[0], 260, LIB_FLOOR - 9);
  } else if (lib.stun <= 0 || Math.floor(lib.stun * 12) % 2 === 0) {
    drawGirl(lib.x, LIB_FLOOR - 24, lib.face, lib.moving, lib.anim, false);
  }
  drawParticles();
}
