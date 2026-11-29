// ================== Izadora sprite (built from the current skin) ==================
const GIRL_PAL = { ...GIRL_BASE_PAL }; // current palette: base + skin colors
let currentSkin = SKINS[0];
const girl = {};
function buildGirl(skin = currentSkin, override = {}) {
  for (const k in GIRL_PAL) delete GIRL_PAL[k];
  Object.assign(GIRL_PAL, GIRL_BASE_PAL, skin.cores, override);
  // back leg / back shoe are a shade darker than the front ones
  GIRL_PAL.l = mixColor(GIRL_PAL.L, '#000000', 0.18);
  GIRL_PAL.f = mixColor(GIRL_PAL.F, '#000000', 0.3);
  for (const k in LEGS) girl[k] = makeSprite(composeGirl(skin, LEGS[k]), GIRL_PAL);
}
buildGirl();

// ================== Player ==================
const P = { x: 18, y: groundTop(1) * T - 22, w: 10, h: 22, vx: 0, vy: 0, onGround: false, face: 1, coyote: 0, jbuf: 0, anim: 0, inv: 0, kb: 0 };
const spawn = { x: P.x, y: P.y };
P.safeX = P.x; P.safeY = P.y;

function moveEntity(e, dt) {
  e.x += e.vx * dt;
  const top = Math.floor(e.y / T), bot = Math.floor((e.y + e.h - 0.01) / T);
  if (e.vx > 0) {
    const tx = Math.floor((e.x + e.w - 0.01) / T);
    for (let ty = top; ty <= bot; ty++) if (isSolid(tx, ty)) { e.x = tx * T - e.w; e.vx = 0; break; }
  } else if (e.vx < 0) {
    const tx = Math.floor(e.x / T);
    for (let ty = top; ty <= bot; ty++) if (isSolid(tx, ty)) { e.x = (tx + 1) * T; e.vx = 0; break; }
  }
  const prevBottom = e.y + e.h;
  e.y += e.vy * dt;
  e.onGround = false;
  const l = Math.floor(e.x / T), r = Math.floor((e.x + e.w - 0.01) / T);
  if (e.vy > 0) {
    const ty = Math.floor((e.y + e.h) / T);
    for (let tx = l; tx <= r; tx++) {
      if (isSolid(tx, ty) || (isOneWay(tx, ty) && prevBottom <= ty * T + 1)) {
        e.y = ty * T - e.h; e.vy = 0; e.onGround = true; break;
      }
    }
  } else if (e.vy < 0) {
    const ty = Math.floor(e.y / T);
    for (let tx = l; tx <= r; tx++) if (isSolid(tx, ty)) { e.y = (ty + 1) * T; e.vy = 0; break; }
  }
}

function updatePlayer(dt) {
  const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  const acc = P.onGround ? 900 : 600, fric = P.onGround ? 1000 : 300;
  if (dir) { P.vx += dir * acc * dt; P.face = dir; }
  else { const s = Math.sign(P.vx); P.vx -= s * fric * dt; if (Math.sign(P.vx) !== s) P.vx = 0; }
  P.inv = Math.max(0, P.inv - dt);
  if (P.kb > 0) P.kb -= dt; // knocked back: allow the push to exceed running speed
  else P.vx = clamp(P.vx, -MAXV, MAXV);

  P.coyote = P.onGround ? 0.1 : P.coyote - dt;
  P.jbuf -= dt;
  if (P.jbuf > 0 && P.coyote > 0) { P.vy = -JUMP; P.jbuf = 0; P.coyote = 0; }
  P.vy += GRAV * dt * (!keys.jump && P.vy < 0 ? 2.5 : 1);
  P.vy = Math.min(P.vy, 400);

  moveEntity(P, dt);
  if (P.onGround && curGrid === grid) { // remember last spot with ground under both feet (for checkpoints)
    const ty = Math.floor((P.y + P.h) / T), l = Math.floor(P.x / T), r = Math.floor((P.x + P.w - 0.01) / T);
    const firm = tx => isSolid(tx, ty) || isOneWay(tx, ty);
    if (firm(l) && firm(r)) { P.safeX = P.x; P.safeY = P.y; }
  }
  P.anim += dt * Math.abs(P.vx) / MAXV; // walk cycle speed follows running speed

  if (P.y > ROWS * T + 40) { P.x = spawn.x; P.y = spawn.y; P.vx = P.vy = 0; }
}

function drawGirl(x, y, face, moving, anim, airborne) {
  let spr = girl.idle;
  if (airborne) spr = girl.jump;
  else if (moving) { const [k, dy] = WALK[Math.floor(anim / 0.11) % 4]; spr = girl[k]; y += dy; }
  x = Math.round(x); y = Math.round(y);
  if (face < 0) {
    ctx.save(); ctx.translate(x + spr.width, y); ctx.scale(-1, 1); ctx.drawImage(spr, 0, 0); ctx.restore();
  } else ctx.drawImage(spr, x, y);
}
function drawPlayer() {
  if (P.inv > 0 && Math.floor(P.inv * 12) % 2) return; // blink while hurt
  drawGirl(P.x - 3, P.y - 2, P.face, Math.abs(P.vx) > 10, P.anim, !P.onGround);
}

