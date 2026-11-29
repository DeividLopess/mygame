// ================== Background ==================
const clouds = Array.from({ length: 7 }, (_, i) => ({ x: i * 60 + rnd() * 30, y: 12 + rnd() * 40, s: 0.7 + rnd() * 0.6 }));

function drawSky() {
  for (let y = 0; y < H; y += 4) {
    const t = y / H;
    const r = Math.round(120 + (214 - 120) * t), g = Math.round(198 + (241 - 198) * t), b = Math.round(240 + (255 - 240) * t);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, y, W, 4);
  }
  pixelCircle(ctx, 255, 30, 11, '#fff7c2');
  pixelCircle(ctx, 255, 30, 9, '#ffe680');
}

function drawCloud(x, y, s) {
  const r = Math.round(7 * s);
  pixelCircle(ctx, x, y + 2, r, '#dfeefa');
  pixelCircle(ctx, x + r, y - 2, r + 2, '#ffffff');
  pixelCircle(ctx, x + r * 2 + 2, y + 2, r, '#ffffff');
  pixelCircle(ctx, x - 2, y, r - 1, '#ffffff');
  ctx.fillStyle = '#dfeefa'; ctx.fillRect(x - r, y + 2 + r - 2, r * 4, 2);
}

function drawBackground(cx) {
  drawSky();
  for (const c of clouds) {
    const span = W + 100;
    const sx = (((c.x - cx * 0.1 + time * 4) % span) + span) % span - 50;
    drawCloud(Math.round(sx), Math.round(c.y), c.s);
  }
  // far hills
  for (let x = 0; x < W; x += 2) {
    const wx = x + cx * 0.2;
    const y = 98 + Math.sin(wx * 0.012) * 12 + Math.sin(wx * 0.037 + 1) * 5;
    ctx.fillStyle = '#a3d4a8'; ctx.fillRect(x, y | 0, 2, H);
  }
  // near hills + trees
  const p = cx * 0.45;
  const hillY = wx => 122 + Math.sin(wx * 0.02 + 2) * 9 + Math.sin(wx * 0.05) * 4;
  for (let k = Math.floor(p / 70) - 1; k <= Math.floor((p + W) / 70) + 1; k++) {
    const wx = k * 70 + ((k * 37) % 23);
    const sx = Math.round(wx - p), by = Math.round(hillY(wx)) + 4;
    ctx.fillStyle = '#4e7d45'; ctx.fillRect(sx - 1, by - 14, 3, 14);
    pixelCircle(ctx, sx, by - 18, 9, '#4f8a49');
    pixelCircle(ctx, sx - 2, by - 20, 6, '#5e9a52');
  }
  for (let x = 0; x < W; x += 2) {
    const y = hillY(x + p);
    ctx.fillStyle = '#7dbb6a'; ctx.fillRect(x, y | 0, 2, H);
    ctx.fillStyle = '#8fcb7a'; ctx.fillRect(x, y | 0, 2, 1);
  }
}

