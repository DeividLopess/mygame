// ================== Game flow ==================
let state = 'title'; // title | intro | play | homework | arena | gym | drive | library | craft | finale
let fade = 0, hintTimer = 0, trans = null;
const titleEl = document.getElementById('title'), hintEl = document.getElementById('hint');
document.getElementById('titleName').textContent = CONFIG.nome;

// ---- test mode: index.html?fase=vale|licao|academia|carrinho|livros|projeto|final jumps straight to that part ----
const FASES = {
  vale:     { name: 'Vale dos Novelos', start: () => startPlay() },
  licao:    { name: 'Lição de Farmácia', start: () => { skipTo(CONFIG.licaoAos, 'licao'); enterArena(); } },
  academia: { name: 'Academia', start: () => { skipTo(CONFIG.academiaAos, 'academia'); enterGym(); } },
  carrinho: { name: 'Carrinho Preto', start: () => { skipTo(CONFIG.dirigirAos, 'carrinho'); enterDrive(); } },
  livros:   { name: 'Biblioteca', start: () => { skipTo(CONFIG.livrosAos, 'livros'); enterLibrary(); } },
  projeto:  { name: 'Projeto de Crochê', start: () => { skipTo(CONFIG.projetoAos, 'projeto'); enterCraft(); } },
  final:    { name: 'Feliz Aniversário', start: () => { skipTo(CONFIG.projetoAos); enterFinale(); } },
};
const testFase = FASES[new URLSearchParams(location.search).get('fase')] || null;
if (testFase) document.querySelector('#title .sub2').textContent = `~ Teste: ${testFase.name} ~`;

// pretend the first n yarns were collected and stand where the n-th one was
function skipTo(n, building) {
  startPlay();
  for (let i = 0; i < n; i++) yarns[i].got = true;
  yarnCount = n;
  updateHud();
  homeworkDone = n >= CONFIG.licaoAos;
  gymDone = n >= CONFIG.academiaAos;
  driveDone = n >= CONFIG.dirigirAos;
  libraryDone = n >= CONFIG.livrosAos;
  craftDone = n >= CONFIG.projetoAos;
  const tx = Math.floor(yarns[n - 1].x / T);
  P.x = P.safeX = tx * T + 4;
  P.y = P.safeY = groundTop(tx) * T - P.h;
  const b = BUILDINGS.find(x => x.key === building);
  if (b) { P.x = P.safeX = b.doorX - P.w / 2; P.y = P.safeY = b.by - P.h; } // stand at that building's door
  setCheckpoint();
  hintEl.style.display = 'none'; hintTimer = 0;
  camX = clamp(P.x - W / 2, 0, COLS * T - W);
}

function startIntro(fase) {
  if (state !== 'title') return;
  sfxBlip();
  titleEl.style.display = 'none';
  if (fase) { fase.start(); return; }
  state = 'intro';
}
document.getElementById('muteBtn').addEventListener('pointerdown', e => { e.preventDefault(); toggleMute(); });

function startPlay() {
  state = 'play';
  fade = 1;
  P.x = spawn.x; P.y = spawn.y; P.vx = P.vy = 0; P.face = 1;
  document.getElementById('hud').style.display = 'block';
  hintEl.style.display = 'block';
  hintEl.textContent = '← → andar  ·  Espaço pular';
  hintTimer = 6;
  startMusic(SONGS.adventure);
}

// fade to black, run fn at the darkest point, fade back in
function transitionTo(fn) { trans = { t: 0, fn }; }
function updateTransition(dt) {
  trans.t += dt;
  if (trans.fn && trans.t >= 0.5) { const fn = trans.fn; trans.fn = null; fn(); }
  fade = trans.t < 0.5 ? trans.t / 0.5 : Math.max(0, 1 - (trans.t - 0.5) / 0.5);
  if (trans.t >= 1) trans = null;
}

// ================== Input ==================
const keys = { left: false, right: false, jump: false };
const held = new Set(); // raw key codes currently pressed
const KM = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', KeyZ: 'jump' };
const ADVANCE = ['Enter', 'Space', 'KeyZ', 'KeyE'];
addEventListener('keydown', e => {
  const k = KM[e.code];
  if (k || e.code === 'Enter') e.preventDefault();
  if (k) keys[k] = true;
  held.add(e.code);
  if (e.code === 'ArrowDown') e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'KeyM') { toggleMute(); return; }
  if (state === 'title') { menuKey(e.code); return; }
  if (dialog) { if (ADVANCE.includes(e.code)) advanceDialog(); return; }
  if (state === 'gym') { gymKey(e.code); return; }
  if (state === 'library') { libraryKey(e.code); return; }
  if (state === 'craft') { craftKey(e.code); return; }
  if ((state === 'play' || state === 'arena') && k === 'jump') P.jbuf = 0.12;
});
addEventListener('keyup', e => { const k = KM[e.code]; if (k) keys[k] = false; held.delete(e.code); });
addEventListener('blur', () => { held.clear(); keys.left = keys.right = keys.jump = false; });

// ================== Loop ==================
let camX = 0, time = 0;

function update(dt) {
  time += dt;
  updateDialog(dt);
  if (hintTimer > 0) { hintTimer -= dt; if (hintTimer <= 0) hintEl.style.display = 'none'; }
  if (trans) { updateTransition(dt); return; }
  fade = Math.max(0, fade - dt * 1.5); // fade in from black in any scene (intro overrides it while fading out)
  if (state === 'intro') { updateIntro(dt); return; }
  if (state === 'arena') { updateArena(dt); return; }
  if (state === 'gym') { updateGym(dt); return; }
  if (state === 'drive') { updateDrive(dt); return; }
  if (state === 'library') { updateLibrary(dt); return; }
  if (state === 'craft') { updateCraft(dt); return; }
  if (state === 'finale') { updateFinale(dt); return; }
  if (state !== 'play') return;
  if (dialog) return;
  updatePlayer(dt);
  updateEnemies(dt);
  if (state === 'play' && !dialog) updateBuildings(dt);
  updateYarns();
  updateParticles(dt);
  const target = P.x + P.w / 2 - W / 2 + P.face * 20;
  camX += (target - camX) * Math.min(1, dt * 5);
  camX = clamp(camX, 0, COLS * T - W);
}

function draw() {
  if (state === 'arena') drawArena();
  else if (state === 'gym') drawGym();
  else if (state === 'drive') drawDrive();
  else if (state === 'library') drawLibrary();
  else if (state === 'craft') drawCraft();
  else if (state === 'finale') drawFinale();
  else if (state === 'play' || state === 'homework') {
    const cx = Math.round(camX);
    drawBackground(cx);
    ctx.drawImage(lvl, cx, CAMY, W, H, 0, 0, W, H);
    ctx.save();
    ctx.translate(-cx, -CAMY);
    drawCheckpoints();
    drawBuildings();
    drawEnemies();
    drawYarns();
    drawPlayer();
    drawParticles();
    ctx.restore();
  } else {
    drawRoom();
    if (state === 'title') { ctx.fillStyle = 'rgba(30,15,40,0.45)'; ctx.fillRect(0, 0, W, H); }
  }
  if (fade > 0) { ctx.fillStyle = `rgba(20,10,25,${fade})`; ctx.fillRect(0, 0, W, H); }
}

let last = performance.now(), acc = 0;
function frame(now) {
  acc += Math.min(0.1, (now - last) / 1000);
  last = now;
  while (acc >= 1 / 60) { update(1 / 60); acc -= 1 / 60; }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
