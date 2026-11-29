// ================== Final: the crochet project + birthday surprise ==================
const SWEATER = [
  "....SSSSS....SSSSS....",
  "..SSSSSSSSSSSSSSSSSS..",
  ".SSSSSSSSSSSSSSSSSSSS.",
  "SSSSSSSSSSSSSSSSSSSSSS",
  "SSSSSSSSSSSSSSSSSSSSSS",
  "SSSS.SSSSSSSSSSSS.SSSS",
  "SSSS.SSSAASSAASSS.SSSS",
  "SSSS.SSAAAAAAAASS.SSSS",
  "SSSS.SSAAAAAAAASS.SSSS",
  "SSSS.SSSAAAAAASSS.SSSS",
  "SSSS.SSSSAAAASSSS.SSSS",
  "SSSS.SSSSSAASSSSS.SSSS",
  "RRRR.SSSSSSSSSSSS.RRRR",
  ".....SSSSSSSSSSSS.....",
  ".....RRRRRRRRRRRR.....",
  ".....RRRRRRRRRRRR.....",
];
const SWEATER_COLORS = [
  { name: 'Rosa', S: '#f27aa6', A: '#ffffff', R: '#c8506e' },
  { name: 'Lilás', S: '#b48cff', A: '#ffd23f', R: '#8a5ac0' },
  { name: 'Menta', S: '#6fd3b0', A: '#f27aa6', R: '#3f9a7a' },
];
const ARROW_KEYS = ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'];
const ARROW_GLYPH = { ArrowLeft: '←', ArrowUp: '↑', ArrowRight: '→', ArrowDown: '↓' };
const WASD = { KeyA: 'ArrowLeft', KeyW: 'ArrowUp', KeyD: 'ArrowRight', KeyS: 'ArrowDown' };
const GX = 116, GY = 34, GS = 4; // garment position and pixel scale on screen

// stitch order: bottom row first, alternating direction like real crochet
const STITCH_ROWS = [];
for (let r = SWEATER.length - 1, k = 0; r >= 0; r--, k++) {
  const row = [];
  for (let c = 0; c < SWEATER[r].length; c++) if (SWEATER[r][c] !== '.') row.push([c, r]);
  if (k % 2) row.reverse();
  STITCH_ROWS.push(row);
}
const ALL_STITCHES = STITCH_ROWS.flat();
// two arrow prompts per row; each entry is the stitch count reached after that prompt
const PROMPT_TARGETS = [];
{
  let n = 0;
  for (const row of STITCH_ROWS) {
    const half = Math.ceil(row.length / 2);
    PROMPT_TARGETS.push(n += half);
    PROMPT_TARGETS.push(n += row.length - half);
  }
}

const craftUI = document.getElementById('craftUI'), craftTitle = document.getElementById('craftTitle');
const craftQueue = document.getElementById('craftQueue'), craftMsg = document.getElementById('craftMsg');
const colorPick = document.getElementById('colorPick');

const craft = { phase: 'intro', pick: 0, colors: SWEATER_COLORS[0], seq: [], i: 0, target: 0, shown: 0, wait: 0, after: null };
let craftDone = false;

SWEATER_COLORS.forEach((c, n) => {
  const el = document.createElement('div');
  el.className = 'swatch';
  el.innerHTML = `<span style="background:${c.S}"></span>${c.name}`;
  el.addEventListener('pointerdown', e => { e.preventDefault(); craft.pick = n; renderPick(); confirmPick(); });
  colorPick.appendChild(el);
});

function startCraft() {
  craftDone = true;
  state = 'homework'; // frozen level while the dialog plays
  P.vx = 0;
  showDialog(CONFIG.nome, `Cheguei em casa com ${yarnCount} novelos! Agora sim... hora de fazer meu projeto!`,
    () => transitionTo(enterCraft));
}

function enterCraft() {
  state = 'craft';
  particles.length = 0;
  hintEl.style.display = 'none'; hintTimer = 0;
  Object.assign(scene, { x: 72, face: 1, moving: false, emote: false, doorOpen: false, tidy: true, catHop: 0 });
  Object.assign(craft, { phase: 'intro', shown: 0, target: 0, worn: false });
  craftUI.style.display = 'block';
  craftQueue.style.display = 'none';
  colorPick.style.display = 'none';
  craftTitle.textContent = ''; craftMsg.textContent = '';
  startMusic(SONGS.library);
  showDialog('', `De volta em casa, com a cesta cheia de novelos de novo...`, () =>
    showDialog(pet().nome, `${pet().som}... 🥺 (${petG('ele', 'ela')} parece arrependid${petG('o', 'a')}, mas muito curios${petG('o', 'a')})`, () =>
      showDialog(CONFIG.nome, `Tá perdoad${petG('o', 'a')}, ${petG('seu fofo', 'sua fofa')}. Agora vou fazer um suéter de crochê! Que cor eu escolho?`, startPick)));
}

function startPick() {
  craft.phase = 'pick';
  craftTitle.textContent = 'Escolha a cor do suéter';
  craftMsg.textContent = '← → para escolher, Enter para confirmar';
  colorPick.style.display = 'flex';
  renderPick();
}
function renderPick() {
  craft.colors = SWEATER_COLORS[craft.pick];
  [...colorPick.children].forEach((el, n) => el.classList.toggle('sel', n === craft.pick));
}
function confirmPick() {
  if (craft.phase !== 'pick') return;
  craft.phase = 'intro';
  colorPick.style.display = 'none';
  craftTitle.textContent = ''; craftMsg.textContent = '';
  sfxRight();
  showDialog(CONFIG.nome, `${craft.colors.name}! Perfeito. Agora é ponto por ponto, carreira por carreira...`, startStitch);
}

function startStitch() {
  craft.phase = 'stitch';
  craft.seq = PROMPT_TARGETS.map(() => ARROW_KEYS[Math.random() * 4 | 0]);
  craft.i = 0; craft.target = 0; craft.shown = 0;
  craftQueue.style.display = 'flex';
  craftMsg.textContent = 'Aperte a seta do quadrinho destacado!';
  craft.pos = -1;
  renderQueue();
}
function renderQueue() {
  const row = Math.min(STITCH_ROWS.length, Math.floor(craft.i / 2) + 1);
  craftTitle.textContent = `Suéter de crochê — carreira ${row}/${STITCH_ROWS.length}`;
  const spots = [0, 1, 2, 3, 4].filter(n => n !== craft.pos);
  craft.pos = spots[Math.random() * spots.length | 0];
  const boxes = [0, 1, 2, 3, 4].map(n => (n === craft.pos ? craft.seq[craft.i] : ARROW_KEYS[Math.random() * 4 | 0]));
  craftQueue.innerHTML = boxes.map((k, n) => `<span class="${n === craft.pos ? 'now' : ''}">${ARROW_GLYPH[k]}</span>`).join('');
}

function craftKey(code) {
  code = WASD[code] || code;
  if (craft.phase === 'pick') {
    if (code === 'ArrowLeft') { craft.pick = (craft.pick + 2) % 3; renderPick(); tone(600, 0, 0.04, 0.03); }
    else if (code === 'ArrowRight') { craft.pick = (craft.pick + 1) % 3; renderPick(); tone(600, 0, 0.04, 0.03); }
    else if (code === 'Enter' || code === 'Space') confirmPick();
    return;
  }
  if (craft.phase !== 'stitch' || !ARROW_GLYPH[code]) return;
  if (code === craft.seq[craft.i]) {
    craft.target = PROMPT_TARGETS[craft.i];
    craft.i++;
    tone(520 + (craft.i % 8) * 60, 0, 0.06, 0.04);
    if (craft.i % 2 === 0) craftMsg.textContent = ['Isso!', 'Que ponto lindo!', 'Tá ficando perfeito!', 'Mais uma carreira!'][craft.i / 2 % 4];
    if (craft.i >= craft.seq.length) finishStitch(); else renderQueue();
  } else {
    sfxWrong();
    craftMsg.textContent = 'Ops, embolou a linha! Tenta de novo 🧶';
    craftQueue.classList.remove('shake'); void craftQueue.offsetWidth; craftQueue.classList.add('shake');
  }
}

function finishStitch() {
  craft.phase = 'wait';
  craftQueue.style.display = 'none';
  craftTitle.textContent = 'Suéter de crochê — pronto!';
  craftMsg.textContent = '';
  sfxFanfare();
  for (let k = 0; k < 40; k++) {
    const a = Math.random() * Math.PI * 2, s = 30 + Math.random() * 70;
    particles.push({ x: GX + 44, y: GY + 32, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: 1, max: 1, c: k % 2 ? '#ffffff' : '#ffd23f' });
  }
  craft.wait = 1.8;
  craft.after = () => showDialog(CONFIG.nome, 'Ficou PERFEITO! Meu suéter de crochê está pronto! Deixa eu experimentar...', () => {
    wearSweater();
    sfxRight();
    craftUI.style.display = 'none';
    craft.worn = true;
    craft.wait = 1.2;
    craft.after = () => {
      sfxKnock();
      showDialog(CONFIG.nome, 'Ué... alguém bateu na porta?', () => transitionTo(enterFinale));
    };
    craft.phase = 'wait';
  });
}

// she puts the sweater on: rebuild her sprites with the sweater colors
function wearSweater() {
  // keep the skin's hair and accessories, swap the outfit for the sweater
  buildGirl({ ...currentSkin, outfit: 'dress' }, { D: craft.colors.S, d: craft.colors.R, w: craft.colors.A, L: GIRL_BASE_PAL.L, F: GIRL_BASE_PAL.F });
}

function updateCraft(dt) {
  scene.catHop = Math.max(0, scene.catHop - dt);
  updateParticles(dt);
  craft.shown = Math.min(craft.target, craft.shown + 45 * dt);
  if (dialog) return;
  if (craft.phase === 'wait') {
    craft.wait -= dt;
    if (craft.wait <= 0 && craft.after) { const fn = craft.after; craft.after = null; fn(); }
  }
}

function drawStitch(c, r, color) {
  const px = GX + c * GS, py = GY + r * GS;
  ctx.fillStyle = color; ctx.fillRect(px, py, GS, GS);
  ctx.fillStyle = mixColor(color, '#000000', 0.18); ctx.fillRect(px, py + 3, GS, 1);
  ctx.fillStyle = mixColor(color, '#ffffff', 0.3); ctx.fillRect(px + 1, py, 1, 2); ctx.fillRect(px + 2, py + 1, 1, 2);
}

function drawCraft() {
  drawRoom();
  if (!craft.worn && (craft.phase !== 'intro' || craft.shown > 0)) {
    ctx.fillStyle = 'rgba(30,15,40,0.35)'; ctx.fillRect(0, 0, W, H);
    // wooden frame + parchment
    ctx.fillStyle = '#6b3410'; ctx.fillRect(GX - 10, GY - 8, 22 * GS + 20, 16 * GS + 16);
    ctx.fillStyle = '#f7e2b0'; ctx.fillRect(GX - 8, GY - 6, 22 * GS + 16, 16 * GS + 12);
    const col = craft.colors, shown = Math.floor(craft.shown);
    ALL_STITCHES.forEach(([c, r], n) => {
      const color = col[SWEATER[r][c]];
      if (n < shown) drawStitch(c, r, color);
      else { ctx.globalAlpha = craft.phase === 'pick' ? 0.45 : 0.15; ctx.fillStyle = color; ctx.fillRect(GX + c * GS, GY + r * GS, GS, GS); ctx.globalAlpha = 1; }
    });
    // crochet hook on the next stitch
    if (craft.phase === 'stitch' && shown < ALL_STITCHES.length) {
      const [c, r] = ALL_STITCHES[shown];
      const hx = GX + c * GS + 2, hy = GY + r * GS + 2;
      ctx.fillStyle = '#e8c07a'; pixLine(hx, hy, hx + 7, hy - 9);
      ctx.fillStyle = '#c0603a'; ctx.fillRect(hx + 6, hy - 10, 3, 3);
      ctx.fillStyle = col.S; pixLine(hx, hy, GX + 22 * GS + 14, GY + 16 * GS + 20);
    }
  }
  drawParticles();
}

// ---------------- Finale: birthday under the fireworks ----------------
const finaleUI = document.getElementById('finaleUI'), finCard = document.getElementById('finCard');
const finale = { phase: 'intro', t: 0, rockets: [], sparks: [], confetti: [], nextFw: 0, songEnd: 0, titleShown: false, cardShown: false, stars: [] };
for (let i = 0; i < 70; i++) finale.stars.push({ x: rnd() * W | 0, y: rnd() * 110 | 0, ph: rnd() * 6 });

const FW_COLORS = ['#ff6b9a', '#ffd23f', '#6fd3ff', '#ffffff', '#b48cff', '#7fe07a', '#ff8a6b'];

function waveText(el, text, delay0) {
  el.innerHTML = '';
  Array.from(text).forEach((ch, i) => {
    const s = document.createElement('span');
    s.textContent = ch === ' ' ? ' ' : ch;
    s.style.animationDelay = `${delay0 + i * 0.07}s`;
    el.appendChild(s);
  });
}

function enterFinale() {
  state = 'finale';
  particles.length = 0;
  craftUI.style.display = 'none';
  document.getElementById('hud').style.display = 'none';
  hintEl.style.display = 'none'; hintTimer = 0;
  Object.assign(finale, { phase: 'intro', t: 0, rockets: [], sparks: [], confetti: [], titleShown: false, cardShown: false });
  stopMusic();
  const D = CONFIG.namorado, N = CONFIG.nome;
  showDialog(D, 'Surpresa!!! 🎉', () =>
    showDialog(N, `${D}?! O que você tá fazendo aqui?`, () =>
      showDialog(D, 'Olha só... ficou linda nesse suéter!', () =>
        showDialog(D, 'Olha pro céu...', startParty))));
}

function startParty() {
  finale.phase = 'party';
  finale.t = 0;
  finale.nextFw = 0.2;
  finale.songEnd = playBirthday() + 0.5;
  finaleUI.style.display = 'block';
  finCard.classList.remove('show');
  document.querySelector('#finTitle .l1').innerHTML = '';
  document.querySelector('#finTitle .l2').innerHTML = '';
  document.getElementById('finMsg').textContent = CONFIG.declaracao;
  document.getElementById('finSign').textContent = `Te amo! — ${CONFIG.namorado} ❤`;
}

function launchFirework() {
  finale.rockets.push({
    x: 30 + Math.random() * 260, y: 150, vy: -(130 + Math.random() * 40), ty: 18 + Math.random() * 55,
    c: FW_COLORS[Math.random() * FW_COLORS.length | 0], heart: Math.random() < 0.4,
  });
}
function explode(r) {
  sfxBoom();
  if (r.heart) {
    for (let k = 0; k < 40; k++) {
      const a = k / 40 * Math.PI * 2;
      const hx = 16 * Math.sin(a) ** 3, hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
      finale.sparks.push({ x: r.x, y: r.y, vx: hx * 3, vy: hy * 3, life: 1.6, max: 1.6, c: r.c });
    }
  } else {
    for (let k = 0; k < 44; k++) {
      const a = Math.random() * Math.PI * 2, s = 25 + Math.random() * 55;
      finale.sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1.2 + Math.random() * 0.5, max: 1.7, c: k % 5 ? r.c : '#ffffff' });
    }
  }
}

function updateFinale(dt) {
  // fireworks keep going even under the card
  for (const r of finale.rockets) {
    r.y += r.vy * dt; r.vy += 25 * dt;
    finale.sparks.push({ x: r.x, y: r.y + 2, vx: 0, vy: 10, life: 0.3, max: 0.3, c: '#ffe9a8' });
    if (r.y <= r.ty) { r.done = true; explode(r); }
  }
  finale.rockets = finale.rockets.filter(r => !r.done);
  for (const s of finale.sparks) {
    s.vx *= Math.pow(0.4, dt); s.vy = s.vy * Math.pow(0.4, dt) + 30 * dt;
    s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
  }
  finale.sparks = finale.sparks.filter(s => s.life > 0);
  for (const c of finale.confetti) { c.y += c.vy * dt; c.x += Math.sin(time * 3 + c.ph) * 12 * dt; }
  finale.confetti = finale.confetti.filter(c => c.y < H + 4);
  if (dialog || finale.phase !== 'party') return;

  finale.t += dt;
  finale.nextFw -= dt;
  if (finale.nextFw <= 0) { launchFirework(); finale.nextFw = finale.t < finale.songEnd ? 0.45 + Math.random() * 0.5 : 0.9 + Math.random() * 1.2; }
  if (finale.t < 8 && Math.random() < 0.6) {
    finale.confetti.push({ x: Math.random() * W, y: -4, vy: 25 + Math.random() * 30, ph: Math.random() * 6, c: FW_COLORS[Math.random() * FW_COLORS.length | 0] });
  }
  if (!finale.titleShown && finale.t > 0.8) {
    finale.titleShown = true;
    waveText(document.querySelector('#finTitle .l1'), 'Feliz Aniversário,', 0);
    waveText(document.querySelector('#finTitle .l2'), `${CONFIG.nome}!`, 1.3);
  }
  if (!finale.cardShown && finale.t > 5) { finale.cardShown = true; finCard.classList.add('show'); }
  if (finale.songEnd && finale.t > finale.songEnd) { finale.songEnd = 0; startMusic(SONGS.library); }
}

function drawFinale() {
  // night sky
  for (let y = 0; y < H; y += 4) {
    ctx.fillStyle = mixColor('#141a3a', '#4a3570', y / H);
    ctx.fillRect(0, y, W, 4);
  }
  for (const s of finale.stars) {
    ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.5 + s.ph));
    ctx.fillStyle = '#ffffff'; ctx.fillRect(s.x, s.y, 1, 1);
  }
  ctx.globalAlpha = 1;
  pixelCircle(ctx, 270, 26, 10, '#f4f0d0'); pixelCircle(ctx, 275, 23, 9, '#1a1f40');
  // fireworks
  for (const s of finale.sparks) {
    ctx.globalAlpha = Math.max(0, s.life / s.max);
    ctx.fillStyle = s.c; ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1);
  }
  ctx.globalAlpha = 1;
  for (const r of finale.rockets) { ctx.fillStyle = '#fff3c4'; ctx.fillRect(Math.round(r.x), Math.round(r.y), 1, 2); }
  // hills + ground
  for (let x = 0; x < W; x += 2) {
    ctx.fillStyle = '#2a2a52'; ctx.fillRect(x, (112 + Math.sin(x * 0.02) * 8) | 0, 2, H);
  }
  for (let x = 0; x < W; x += 2) {
    ctx.fillStyle = '#23304a'; ctx.fillRect(x, (130 + Math.sin(x * 0.035 + 1) * 6) | 0, 2, H);
  }
  ctx.fillStyle = '#2f5a3a'; ctx.fillRect(0, 150, W, 30);
  ctx.fillStyle = '#3f7a4a'; ctx.fillRect(0, 150, W, 2);
  drawHouse(ctx, 30, 150);
  pixelCircle(ctx, 75, 126, 14, 'rgba(255,228,138,0.12)'); // warm window glow
  drawFence(ctx, 98, 132, 150);
  // the three of them
  const hop = finale.phase === 'party' ? Math.round(Math.abs(Math.sin(finale.t * 4)) * 3) : 0;
  const hop2 = finale.phase === 'party' ? Math.round(Math.abs(Math.sin(finale.t * 4 + 1.5)) * 3) : 0;
  drawGirl(146, 126 - hop, 1, false, 0, false);
  ctx.save(); ctx.translate(166 + 16, 126 - hop2); ctx.scale(-1, 1); ctx.drawImage(deividSprite, 0, 0); ctx.restore();
  ctx.drawImage(pet().sprite, 188, 134);
  // heart floating between them
  const hy = 112 + Math.round(Math.sin(time * 3) * 2);
  ctx.fillStyle = '#e8364f';
  ctx.fillRect(159, hy, 2, 1); ctx.fillRect(162, hy, 2, 1); ctx.fillRect(158, hy + 1, 7, 2); ctx.fillRect(159, hy + 3, 5, 1); ctx.fillRect(160, hy + 4, 3, 1); ctx.fillRect(161, hy + 5, 1, 1);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(159, hy + 1, 1, 1);
  // confetti
  for (const c of finale.confetti) {
    ctx.fillStyle = c.c;
    if (Math.sin(time * 6 + c.ph) > 0) ctx.fillRect(Math.round(c.x), Math.round(c.y), 2, 1);
    else ctx.fillRect(Math.round(c.x), Math.round(c.y), 1, 2);
  }
}

document.getElementById('finAgain').addEventListener('pointerdown', () => location.reload());
