// ================== Intro (inside the house) ==================
const SCRIPT = [
  { say: '', text: 'Numa manhã tranquila no vale...' },
  { say: () => CONFIG.nome, text: 'Hmm... que dia gostoso. Acho que vou só descansar hoje.' },
  { emote: 1.0 },
  { say: () => CONFIG.nome, text: 'Espera... o meu projeto de crochê! Eu esqueci completamente!' },
  { walk: 182 },
  { wait: 0.4 },
  { say: () => CONFIG.nome, text: 'Cadê minhas linhas?! A cesta tá vazia!' },
  { cat: true },
  { say: () => pet().nome, text: () => `${pet().som}~ 🐾` },
  { say: '', text: () => `Parece que ${petG('o', 'a')} ${pet().nome} brincou com os novelos... e eles rolaram porta afora, pelo vale inteiro!` },
  { say: () => CONFIG.nome, text: 'Não acredito! Preciso juntar todas as linhas de volta. Lá vou eu!' },
  { door: true },
  { walk: 280 },
  { fade: true },
];

const scene = { i: 0, t: 0, started: false, x: 72, face: 1, moving: false, anim: 0, emote: false, catHop: 0, doorOpen: false };
const val = v => (typeof v === 'function' ? v() : v);

function nextStep() { scene.i++; scene.t = 0; scene.started = false; }

function updateIntro(dt) {
  const s = SCRIPT[scene.i];
  scene.t += dt;
  scene.moving = false;
  scene.catHop = Math.max(0, scene.catHop - dt);
  if (!s) return;
  if (s.say !== undefined) {
    if (!scene.started) { scene.started = true; showDialog(val(s.say), val(s.text), nextStep); }
  } else if (s.walk !== undefined) {
    const d = s.walk - scene.x;
    scene.face = Math.sign(d) || scene.face;
    scene.x += Math.sign(d) * Math.min(Math.abs(d), 60 * dt);
    scene.moving = true; scene.anim += dt;
    if (Math.abs(d) < 0.5) nextStep();
  } else if (s.emote !== undefined) {
    scene.emote = true;
    if (scene.t >= s.emote) { scene.emote = false; nextStep(); }
  } else if (s.wait !== undefined) {
    if (scene.t >= s.wait) nextStep();
  } else if (s.cat) {
    scene.catHop = 0.5; nextStep();
  } else if (s.door) {
    scene.doorOpen = true; nextStep();
  } else if (s.fade) {
    fade = Math.min(1, scene.t / 0.6);
    if (scene.t >= 0.8) startPlay();
  }
}

function pixLine(x0, y0, x1, y1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0;
  for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1);
}
function pixEllipse(cx, cy, rx, ry, color) {
  ctx.fillStyle = color;
  for (let dy = -ry; dy <= ry; dy++) {
    const w = Math.floor(rx * Math.sqrt(1 - (dy / ry) ** 2));
    ctx.fillRect(cx - w, cy + dy, w * 2, 1);
  }
}

function drawRoom() {
  // wallpaper
  ctx.fillStyle = '#ecd2a6'; ctx.fillRect(0, 0, W, 120);
  ctx.fillStyle = '#e2c495'; for (let x = 0; x < W; x += 10) ctx.fillRect(x, 0, 4, 100);
  ctx.fillStyle = '#f0a8b8';
  for (let y = 8, r = 0; y < 96; y += 20, r++) for (let x = (r % 2) * 10 + 3; x < W; x += 20) ctx.fillRect(x, y, 2, 2);
  // wainscot
  ctx.fillStyle = '#b8783a'; ctx.fillRect(0, 100, W, 20);
  ctx.fillStyle = '#7a4a22'; for (let x = 0; x < W; x += 16) ctx.fillRect(x, 101, 1, 19);
  ctx.fillStyle = '#d4975a'; ctx.fillRect(0, 100, W, 2);
  ctx.fillStyle = '#3a1f1d'; ctx.fillRect(0, 99, W, 1);
  ctx.fillStyle = '#9a6030'; ctx.fillRect(0, 117, W, 3);
  // floor
  ctx.fillStyle = '#a86b3a'; ctx.fillRect(0, 120, W, 60);
  ctx.fillStyle = '#8a5530';
  for (let y = 120, r = 0; y < 180; y += 8, r++) {
    ctx.fillRect(0, y, W, 1);
    for (let x = (r * 23) % 60; x < W; x += 60) ctx.fillRect(x, y, 1, 8);
  }
  ctx.fillStyle = '#c08048'; for (let y = 121, r = 0; y < 180; y += 8, r++) ctx.fillRect(0, y, W, 1);
  ctx.fillStyle = '#3a1f1d'; ctx.fillRect(0, 120, W, 2);

  const O = '#3a1f1d';
  const box = (x, y, w, h, c) => { ctx.fillStyle = O; ctx.fillRect(x - 1, y - 1, w + 2, h + 2); ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  // window with curtains
  box(29, 25, 52, 44, '#8a5530');
  ctx.fillStyle = '#a86b3a'; ctx.fillRect(29, 25, 52, 1);
  ctx.fillStyle = '#9fd8f5'; ctx.fillRect(32, 28, 46, 38);
  ctx.fillStyle = '#c4ecff'; ctx.fillRect(32, 28, 46, 8);
  pixelCircle(ctx, 44, 38, 4, '#ffffff'); pixelCircle(ctx, 50, 37, 5, '#ffffff'); ctx.fillStyle = '#dfeefa'; ctx.fillRect(40, 41, 15, 1);
  ctx.fillStyle = '#7dbb6a'; ctx.fillRect(32, 56, 46, 10);
  ctx.fillStyle = '#5fa843'; ctx.fillRect(32, 56, 46, 2);
  ctx.fillStyle = '#8a5530'; ctx.fillRect(54, 28, 2, 38); ctx.fillRect(32, 46, 46, 2);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(34, 30, 3, 1); ctx.fillRect(35, 31, 3, 1); ctx.fillRect(58, 30, 2, 1);
  box(25, 70, 60, 3, '#a86b3a');
  ctx.fillStyle = O; ctx.fillRect(16, 17, 78, 3);
  ctx.fillStyle = '#d4975a'; ctx.fillRect(16, 18, 78, 1);
  for (const cx of [19, 81]) {
    box(cx, 20, 10, 56, '#f28aa8');
    ctx.fillStyle = '#d4678a'; ctx.fillRect(cx + 3, 20, 1, 56); ctx.fillRect(cx + 7, 20, 1, 56);
    ctx.fillStyle = '#ffb6cb'; ctx.fillRect(cx + 1, 20, 1, 56); ctx.fillRect(cx + 5, 20, 1, 56);
    ctx.fillStyle = '#d4678a'; ctx.fillRect(cx, 52, 10, 2); // tie-back
  }

  // calendar (today has a heart)
  box(104, 34, 22, 26, '#fffaf0');
  ctx.fillStyle = '#e85d5d'; ctx.fillRect(104, 34, 22, 6);
  ctx.fillStyle = '#ff8a8a'; ctx.fillRect(104, 34, 22, 1);
  ctx.fillStyle = O; ctx.fillRect(108, 31, 2, 4); ctx.fillRect(120, 31, 2, 4);
  ctx.fillStyle = '#e6dccb'; ctx.fillRect(104, 58, 22, 2);
  ctx.fillStyle = '#c9b8a0';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) ctx.fillRect(106 + c * 4, 43 + r * 4, 2, 2);
  const blink = scene.emote && Math.floor(time * 8) % 2 === 0;
  ctx.fillStyle = blink ? '#ffd23f' : '#e8364f';
  ctx.fillRect(113, 46, 2, 1); ctx.fillRect(116, 46, 2, 1); ctx.fillRect(113, 47, 5, 1); ctx.fillRect(114, 48, 3, 1); ctx.fillRect(115, 49, 1, 1);

  // shelf: plant, button jar, books
  box(140, 48, 52, 3, '#a86b3a');
  ctx.fillStyle = '#d4975a'; ctx.fillRect(140, 48, 52, 1);
  ctx.fillStyle = O; ctx.fillRect(143, 51, 3, 5); ctx.fillRect(186, 51, 3, 5);
  box(146, 41, 8, 7, '#c0603a'); ctx.fillStyle = '#e07a50'; ctx.fillRect(146, 41, 8, 2); ctx.fillStyle = '#9a4a2a'; ctx.fillRect(152, 43, 2, 5);
  pixelCircle(ctx, 150, 36, 6, O); pixelCircle(ctx, 150, 36, 5, '#3f8a32'); pixelCircle(ctx, 148, 34, 3, '#56a83f'); ctx.fillStyle = '#86d45e'; ctx.fillRect(147, 33, 2, 1);
  box(163, 40, 8, 8, '#bfe3f0'); ctx.fillStyle = '#e6f6ff'; ctx.fillRect(163, 40, 2, 8); ctx.fillStyle = '#8a5530'; ctx.fillRect(163, 39, 8, 2);
  ctx.fillStyle = '#e85d8a'; ctx.fillRect(166, 44, 1, 1); ctx.fillStyle = '#ffd23f'; ctx.fillRect(168, 42, 1, 1); ctx.fillStyle = '#6fb4f2'; ctx.fillRect(167, 46, 1, 1);
  [['#b48cff', 10], ['#6fd3b0', 8], ['#ff8a6b', 9]].forEach(([c, h], i) => {
    box(176 + i * 4, 48 - h, 3, h, c);
    ctx.fillStyle = mixColor(c, '#ffffff', 0.4); ctx.fillRect(176 + i * 4, 48 - h + 2, 3, 1);
  });

  // picture frame with heart
  box(214, 34, 24, 20, '#b8783a');
  ctx.fillStyle = '#d4975a'; ctx.fillRect(214, 34, 24, 1);
  ctx.fillStyle = O; ctx.fillRect(215, 35, 22, 18);
  ctx.fillStyle = '#ffe9f0'; ctx.fillRect(216, 36, 20, 16);
  ctx.fillStyle = '#b8203a';
  ctx.fillRect(220, 39, 5, 1); ctx.fillRect(227, 39, 5, 1); ctx.fillRect(219, 40, 14, 4); ctx.fillRect(221, 44, 10, 2); ctx.fillRect(223, 46, 6, 1); ctx.fillRect(225, 47, 2, 1);
  ctx.fillStyle = '#e8364f';
  ctx.fillRect(221, 40, 4, 2); ctx.fillRect(227, 40, 4, 2); ctx.fillRect(221, 42, 10, 3); ctx.fillRect(223, 45, 6, 1);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(222, 41, 1, 1);

  // door
  box(270, 62, 32, 58, '#5e3417');
  ctx.fillStyle = '#7a4a22'; ctx.fillRect(270, 62, 32, 2);
  if (scene.doorOpen) {
    ctx.fillStyle = '#cdeefd'; ctx.fillRect(273, 65, 26, 40);
    ctx.fillStyle = '#7dbb6a'; ctx.fillRect(273, 105, 26, 15);
    ctx.fillStyle = '#5fa843'; ctx.fillRect(273, 105, 26, 2);
    ctx.fillStyle = O; ctx.fillRect(273, 65, 6, 55);
    ctx.fillStyle = '#8a5530'; ctx.fillRect(273, 65, 5, 55);
    ctx.fillStyle = '#a86b3a'; ctx.fillRect(273, 65, 1, 55);
  } else {
    ctx.fillStyle = '#8a5530'; ctx.fillRect(273, 65, 26, 55);
    ctx.fillStyle = '#a86b3a'; ctx.fillRect(273, 65, 1, 55);
    ctx.fillStyle = O; ctx.fillRect(276, 68, 20, 22); ctx.fillRect(276, 93, 20, 24);
    ctx.fillStyle = '#7a4a22'; ctx.fillRect(277, 69, 18, 20); ctx.fillRect(277, 94, 18, 22);
    ctx.fillStyle = '#6b3a1a'; ctx.fillRect(293, 69, 2, 20); ctx.fillRect(293, 94, 2, 22);
    ctx.fillStyle = O; ctx.fillRect(293, 93, 4, 4);
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(294, 94, 2, 2); ctx.fillStyle = '#fff3a0'; ctx.fillRect(294, 94, 1, 1);
  }

  // rug
  pixEllipse(140, 152, 53, 10, O);
  pixEllipse(140, 152, 52, 9, '#c8506e');
  pixEllipse(140, 152, 46, 7, '#f4a6bc');
  pixEllipse(140, 152, 30, 4, '#e8708a');
  ctx.fillStyle = '#ffd6e4'; for (let x = 100; x < 182; x += 6) ctx.fillRect(x, 146 + (x % 12 === 4 ? 1 : 0), 2, 1);

  // armchair (outlined, cushioned)
  box(22, 100, 40, 30, '#5e8a4a');
  ctx.fillStyle = '#6f9a5a'; ctx.fillRect(25, 103, 34, 24);
  ctx.fillStyle = '#8fc078'; ctx.fillRect(25, 103, 34, 2);
  ctx.fillStyle = '#4e7a3a'; ctx.fillRect(41, 103, 1, 22);
  box(20, 124, 44, 14, '#7fb068');
  ctx.fillStyle = '#9fd088'; ctx.fillRect(20, 124, 44, 2);
  ctx.fillStyle = '#5e8a4a'; ctx.fillRect(20, 135, 44, 3);
  box(16, 114, 8, 24, '#5e8a4a'); box(60, 114, 8, 24, '#5e8a4a');
  ctx.fillStyle = '#7fb068'; ctx.fillRect(16, 114, 8, 2); ctx.fillRect(60, 114, 8, 2);
  box(34, 112, 14, 10, '#f4a6bc');
  ctx.fillStyle = '#ffd6e4'; ctx.fillRect(34, 112, 14, 2); ctx.fillStyle = '#d4678a'; ctx.fillRect(34, 120, 14, 2);
  box(20, 139, 3, 5, '#5b3a22'); box(61, 139, 3, 5, '#5b3a22');

  // table with basket and crochet hook
  box(194, 116, 34, 4, '#8a5530');
  ctx.fillStyle = '#a86b3a'; ctx.fillRect(194, 116, 34, 1);
  ctx.fillStyle = '#6b3a1a'; ctx.fillRect(194, 119, 34, 1);
  box(197, 121, 3, 23, '#6b3a1a'); box(222, 121, 3, 23, '#6b3a1a');
  ctx.fillStyle = '#8a5530'; ctx.fillRect(197, 121, 1, 23); ctx.fillRect(222, 121, 1, 23);
  ctx.fillStyle = O; pixLine(205, 97, 213, 105); pixLine(207, 97, 215, 105);
  ctx.fillStyle = '#e85d8a'; pixLine(206, 98, 214, 106); // hook
  box(200, 104, 24, 12, '#c08a4a');
  ctx.fillStyle = '#9a6a32';
  for (let y = 105; y < 116; y += 2) for (let x = 200 + (y % 4 === 1 ? 0 : 2); x < 224; x += 4) ctx.fillRect(x, y, 2, 1);
  ctx.fillStyle = '#e0aa6a'; ctx.fillRect(200, 104, 24, 1);
  box(199, 102, 26, 2, '#7a4a22');
  ctx.fillStyle = '#a86b3a'; ctx.fillRect(199, 102, 26, 1);
  if (scene.tidy) { // back home: basket full of yarn again
    [[201, 97, 0], [208, 95, 1], [214, 98, 2], [205, 99, 3], [212, 100, 4]].forEach(([x, y, i]) => ctx.drawImage(yarnSprites[i], x, y));
  } else { // runaway thread from basket to the door
    ctx.fillStyle = '#f27aa6';
    pixLine(224, 108, 228, 146);
    for (let x = 228; x < 286; x++) ctx.fillRect(x, Math.round(146 - (x - 228) * 0.4 + Math.sin(x * 0.3) * 1.5), 1, 1);
  }

  // cat
  const hop = scene.catHop > 0 ? Math.round(Math.sin((0.5 - scene.catHop) / 0.5 * Math.PI) * 6) : 0;
  ctx.drawImage(pet().sprite, 236, 134 - hop);

  // girl
  drawGirl(scene.x, 126, scene.face, scene.moving, scene.anim, false);
  if (scene.emote) { // "!" bubble
    const bx = Math.round(scene.x) + 4, by = 112 + Math.round(Math.sin(time * 12));
    ctx.fillStyle = '#5a2d0c'; ctx.fillRect(bx - 1, by - 1, 9, 11);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(bx, by, 7, 9);
    ctx.fillStyle = '#e8364f'; ctx.fillRect(bx + 3, by + 1, 1, 4); ctx.fillRect(bx + 3, by + 7, 1, 1);
  }
}

