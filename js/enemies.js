// ================== Obstacles in the valley ==================
// Slimes walk on the ground (stomp them!), bees hover near high yarn, brambles are thorny bushes.
// Touching one pushes Izadora back for a moment — nothing is lost.
const SLIME_PAL = { o: '#1f3a1c', G: '#6cc04a', a: '#b8f090', g: '#3f8a32', E: '#1a1a1a', e: '#ffffff', m: '#2a4a22' };
const slimeSprite = makeSprite([
  "....oooooo....",
  "..ooGGGGGGoo..",
  ".oGGaaGGGGGGo.",
  ".oGaaGGGGGGGo.",
  "oGGGGGGGGGGGGo",
  "oGGEeGGGGEeGGo",
  "oGGEEGGGGEEGGo",
  "oGGGGGmmGGGGGo",
  "ogGGGGGGGGGGgo",
  ".oggggggggggo.",
  "..oooooooooo..",
], SLIME_PAL);

const BEE_PAL = { o: '#2a1a10', Y: '#ffd23f', y: '#e0a020', K: '#2a1a10', E: '#ffffff', W: '#e6f6ff' };
const beeFrames = [
  makeSprite([
    "....oo.oo..",
    "...oWWoWWo.",
    "..ooooooooo",
    ".oYEYKYKYKo",
    "oYYYYKYKyKo",
    ".oYYYKYKyoo",
    "..ooooooo..",
  ], BEE_PAL),
  makeSprite([
    "...........",
    "..oWWWoWWWo",
    "..ooooooooo",
    ".oYEYKYKYKo",
    "oYYYYKYKyKo",
    ".oYYYKYKyoo",
    "..ooooooo..",
  ], BEE_PAL),
];

const BRAMBLE_PAL = { o: '#1a2a1a', T: '#3f6a3a', d: '#2a4a2a', t: '#f0e6c8', r: '#c8283c' };
const brambleSprite = makeSprite([
  "..t....t....t...",
  ".oTo..oTo..oTo..",
  ".oTTooTTrooTTo..",
  "otTdTTTTtTTdTTt.",
  "oTTTtTdTTtTTrTo.",
  "otTdTTtTTdTtTTo.",
  ".oooooooooooooo.",
], BRAMBLE_PAL);

// placements on the designed (440-column) grid
const SLIME_AT = [26, 47, 58, 72, 100, 116, 130, 146, 168, 186, 200, 228, 250, 274, 300, 322, 356, 365, 395, 410];
const BRAMBLE_AT = [16, 38, 84, 118, 135, 157, 170, 219, 242, 271, 285, 352, 362, 400];
const BEE_AT = [66, 104, 151, 212, 251, 307, 332, 421];

const slimes = [], bees = [], brambles = [];
for (const t of SLIME_AT) {
  const tx = mapX(t), top = groundTop(tx);
  if (top >= ROWS) continue;
  slimes.push({ x: tx * T + 1, y: top * T - 11, w: 14, h: 11, vx: 0, vy: 0, dir: Math.random() < 0.5 ? -1 : 1, hop: Math.random(), alive: true, onGround: false });
}
for (const t of BRAMBLE_AT) {
  const tx = mapX(t), top = groundTop(tx);
  if (top >= ROWS || tileAt(tx - 1, top) !== 'D' || tileAt(tx + 1, top) !== 'D') continue; // only on solid ground
  brambles.push({ x: tx * T, y: top * T - 7, w: 16, h: 7 });
}
for (const t of BEE_AT) {
  const tx = mapX(t);
  let top = groundTop(tx);
  for (let y = 0; y < ROWS; y++) if (isOneWay(tx, y) || tileAt(tx, y) === 'S') { top = Math.min(top, y); break; }
  bees.push({ cx: tx * T + 8, cy: Math.min(top, ROWS - 3) * T - 30, x: 0, y: 0, w: 9, h: 6, ph: Math.random() * 6, face: 1, alive: true });
}

function sfxHurt() { tone(330, 0, 0.08, 0.06); tone(220, 0.07, 0.15, 0.06); }
function sfxStomp() { tone(520, 0, 0.06, 0.06); tone(780, 0.05, 0.1, 0.05); }

function hurtPlayer(fromX) {
  if (P.inv > 0) return;
  P.inv = 1.2;
  P.kb = 0.3;
  P.vx = (P.x + P.w / 2 < fromX ? -1 : 1) * 170;
  P.vy = -200;
  sfxHurt();
  for (let k = 0; k < 8; k++) {
    const a = Math.random() * Math.PI * 2;
    particles.push({ x: P.x + P.w / 2, y: P.y + 8, vx: Math.cos(a) * 50, vy: Math.sin(a) * 50 - 20, life: 0.4, max: 0.4, c: '#ffffff' });
  }
}

function pop(e, colors) {
  for (let k = 0; k < 12; k++) {
    const a = Math.random() * Math.PI * 2, s = 30 + Math.random() * 50;
    particles.push({ x: e.x + e.w / 2, y: e.y + e.h / 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: 0.5, max: 0.5, c: colors[k % colors.length] });
  }
}

// landing on top of an enemy squashes it
const stomped = e => P.vy > 0 && P.y + P.h - e.y < 8;

function updateEnemies(dt) {
  for (const s of slimes) {
    if (!s.alive || Math.abs(s.x - P.x) > W * 1.5) continue;
    s.hop -= dt;
    if (s.onGround && s.hop <= 0) { s.vy = -110; s.hop = 0.9 + Math.random() * 0.8; }
    s.vx = s.dir * 22;
    s.vy += GRAV * dt;
    moveEntity(s, dt);
    if (s.vx === 0) s.dir *= -1; // bumped a wall (moveEntity zeroes vx)
    if (s.onGround) { // turn around at ledges
      const ax = s.dir > 0 ? s.x + s.w + 1 : s.x - 1;
      const tx = Math.floor(ax / T), ty = Math.floor((s.y + s.h + 1) / T);
      if (!isSolid(tx, ty) && !isOneWay(tx, ty)) s.dir *= -1;
    }
    if (overlap(P, s)) {
      if (stomped(s)) { s.alive = false; P.vy = -230; sfxStomp(); pop(s, ['#6cc04a', '#b8f090', '#ffffff']); }
      else hurtPlayer(s.x + s.w / 2);
    }
  }
  for (const b of bees) {
    if (!b.alive) continue;
    const nx = b.cx + Math.sin(time * 1.3 + b.ph) * 22;
    b.face = nx < b.x ? -1 : 1;
    b.x = nx; b.y = b.cy + Math.sin(time * 2.6 + b.ph) * 12;
    if (overlap(P, b)) {
      if (stomped(b)) { b.alive = false; P.vy = -230; sfxStomp(); pop(b, ['#ffd23f', '#2a1a10', '#ffffff']); }
      else hurtPlayer(b.x + b.w / 2);
    }
  }
  for (const r of brambles) {
    if (overlap(P, { x: r.x + 2, y: r.y + 1, w: r.w - 4, h: r.h })) hurtPlayer(r.x + r.w / 2);
  }
}

function drawEnemies() {
  const left = camX - 32, right = camX + W + 32;
  for (const r of brambles) if (r.x > left && r.x < right) ctx.drawImage(brambleSprite, r.x, r.y);
  for (const s of slimes) {
    if (!s.alive || s.x < left || s.x > right) continue;
    const squish = s.onGround ? Math.round(Math.sin(time * 8 + s.x) * 1) : -1; // wobble, stretch when hopping
    ctx.drawImage(slimeSprite, Math.round(s.x) - squish, Math.round(s.y) + squish, 14 + squish * 2, 11 - squish);
  }
  for (const b of bees) {
    if (!b.alive || b.x < left || b.x > right) continue;
    const spr = beeFrames[Math.floor(time * 12) % 2], x = Math.round(b.x), y = Math.round(b.y);
    if (b.face > 0) { ctx.save(); ctx.translate(x + spr.width, y); ctx.scale(-1, 1); ctx.drawImage(spr, 0, 0); ctx.restore(); }
    else ctx.drawImage(spr, x, y);
  }
}
