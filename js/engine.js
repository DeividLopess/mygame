// ================== Constants ==================
const W = 320, H = 180, T = 16, ROWS = 12;
let COLS = 440; // valley width as designed; level.js stretches it
const CAMY = ROWS * T - H;
const GRAV = 900, JUMP = 320, MAXV = 95;

const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let seed = 1337;
function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

function resize() {
  const s0 = Math.min(innerWidth / W, innerHeight / H);
  const s = s0 >= 2 ? Math.floor(s0) : s0;
  document.documentElement.style.setProperty('--s', s);
}
addEventListener('resize', resize);
resize();

// ================== Pixel helpers ==================
function pixelCircle(g, cx, cy, r, color) {
  g.fillStyle = color;
  for (let dy = -r; dy <= r; dy++) {
    const w = Math.floor(Math.sqrt(r * r - dy * dy));
    g.fillRect(cx - w, cy + dy, w * 2 + 1, 1);
  }
}

function makeSprite(rows, pal) {
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  rows.forEach((r, y) => {
    for (let x = 0; x < r.length; x++) {
      const ch = r[x];
      if (ch !== '.' && pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); }
    }
  });
  return c;
}


// ---- color helpers ----
function hexToRgb(c) { return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); }
function mixColor(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
