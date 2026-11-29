// ================== Driving minigame ==================
// Top-down highway: dodge the traffic in the black car until the finish line.
const LANE_TOP = [36, 66, 96, 126], LANE_SPEED = [110, 90, 70, 50];
const ROAD_TOP = 36, ROAD_BOT = 156;
const DRIVE_GOAL = 6000; // distance to drive (px)
const CAR_COLORS = ['#e8364f', '#6fb4f2', '#ffd23f', '#f4f0f8', '#6fd3b0', '#f27aa6', '#b48cff', '#ff8a6b'];

function makeCar(body, isPlayer) {
  const pal = {
    k: body, K: mixColor(body, '#ffffff', 0.3), o: mixColor(body, '#000000', 0.45),
    w: '#9fd8f5', W: '#e6f6ff', l: '#fff3a0', r: '#e8364f', t: '#0d0d10', h: '#7a3b1e', p: '#f27aa6',
  };
  return makeSprite([
    "...ttt.........ttt......",
    ".oooooooooooooooooooooo.",
    "roKKKkkkkkkkkkkkkKKKkkko",
    "okKkwwwkkkkkkwWwwwkKkkkl",
    "okKkwwwkk" + (isPlayer ? "hh" : "kk") + "kkwwwwwkKkkko",
    "okKkwwwkk" + (isPlayer ? "hp" : "kk") + "kkwWwwwkKkkko",
    "okKkwwwkkkkkkwwwwwkKkkkl",
    "roKKKkkkkkkkkkkkkKKKkkko",
    ".oooooooooooooooooooooo.",
    "...ttt.........ttt......",
  ], pal);
}
const playerCar = makeCar('#1e1e26', true);
const trafficCars = CAR_COLORS.map(c => makeCar(c, false));
document.getElementById('driveMarker').getContext('2d').drawImage(playerCar, 0, 0);

const driveUI = document.getElementById('driveUI'), driveHearts = document.getElementById('driveHearts');
const driveMarker = document.getElementById('driveMarker'), driveMsg = document.getElementById('driveMsg');
const driveStamp = document.getElementById('driveStamp');

const drive = {
  phase: 'intro', t: 0, roadX: 0, dist: 0, speed: 150, x: 40, y: 0, lives: 3, inv: 0, shake: 0,
  cars: [], spawn: 0, wait: 0, after: null, saved: null, count: 0,
};
let driveDone = false;

function sfxCrash() {
  try {
    audio();
    const t = AC.currentTime, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = 900;
    g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    s.connect(f); f.connect(g); g.connect(masterGain); s.start(t); s.stop(t + 0.45);
  } catch (e) { /* audio unavailable */ }
}

function startDrive() {
  driveDone = true;
  state = 'homework'; // frozen level while the dialog plays
  P.vx = 0;
  showDialog(CONFIG.nome, 'Minha garagem! A loja de linhas fecha daqui a pouco... vou pegar o carrinho e buscar minha encomenda!',
    () => transitionTo(enterDrive));
}

function enterDrive() {
  drive.saved = { x: P.x, y: P.y };
  state = 'drive';
  particles.length = 0;
  hintEl.style.display = 'none'; hintTimer = 0;
  driveUI.style.display = 'block';
  driveStamp.style.display = 'none';
  resetDrive();
  drive.phase = 'intro';
  stopMusic();
  showDialog(CONFIG.nome, 'Bora, carrinho preto! Use ↑ ↓ para trocar de faixa e ← → para acelerar ou frear. Sem bater, hein!', startCountdown);
}

function resetDrive() {
  Object.assign(drive, { t: 0, dist: 0, speed: 150, x: 40, y: LANE_TOP[2] + 10, lives: 3, inv: 0, shake: 0, cars: [], spawn: 1 });
  renderDriveHud();
}

function startCountdown() {
  drive.phase = 'countdown';
  drive.count = 3.99;
  driveMsg.textContent = '3';
  tone(523, 0, 0.15, 0.06);
}

function renderDriveHud() {
  driveHearts.textContent = '❤'.repeat(drive.lives) + '♡'.repeat(3 - drive.lives);
  driveMarker.style.left = `${Math.min(1, drive.dist / DRIVE_GOAL) * 100}%`;
}

function spawnTraffic() {
  const free = [0, 1, 2, 3].filter(l => !drive.cars.some(c => c.lane === l && c.x > W - 60));
  if (!free.length) return;
  const n = drive.dist > DRIVE_GOAL * 0.4 && Math.random() < 0.35 ? 2 : 1;
  shuffle(free).slice(0, Math.min(n, free.length, 3)).forEach(lane => {
    drive.cars.push({ lane, x: W + 10 + Math.random() * 30, y: LANE_TOP[lane] + 10, spr: trafficCars[Math.random() * trafficCars.length | 0] });
  });
}

function updateDrive(dt) {
  drive.inv = Math.max(0, drive.inv - dt);
  drive.shake = Math.max(0, drive.shake - dt);
  updateParticles(dt);
  if (dialog) return;
  if (drive.phase === 'wait') {
    drive.wait -= dt;
    if (drive.wait <= 0 && drive.after) { const fn = drive.after; drive.after = null; fn(); }
    return;
  }
  if (drive.phase === 'countdown') {
    const before = Math.ceil(drive.count);
    drive.count -= dt;
    const now = Math.ceil(drive.count);
    if (now !== before) {
      if (now > 0) { driveMsg.textContent = String(now); tone(523, 0, 0.15, 0.06); }
      else { driveMsg.textContent = 'VAI!'; tone(1047, 0, 0.3, 0.06); drive.phase = 'race'; startMusic(SONGS.drive); }
    }
    return;
  }
  if (drive.phase !== 'race' && drive.phase !== 'finish') return;
  drive.t += dt;
  if (drive.t > 0.8 && driveMsg.textContent === 'VAI!') driveMsg.textContent = '';

  // player controls
  const up = held.has('ArrowUp') || held.has('KeyW'), down = held.has('ArrowDown') || held.has('KeyS');
  const left = held.has('ArrowLeft') || held.has('KeyA'), right = held.has('ArrowRight') || held.has('KeyD');
  if (drive.phase === 'race') {
    drive.y = clamp(drive.y + ((down ? 1 : 0) - (up ? 1 : 0)) * 95 * dt, ROAD_TOP + 2, ROAD_BOT - 12);
    drive.x = clamp(drive.x + ((right ? 1 : 0) - (left ? 1 : 0)) * 70 * dt, 16, 150);
  } else drive.x += 120 * dt; // drive off to the finish

  const progress = Math.min(1, drive.dist / DRIVE_GOAL);
  drive.speed = 150 + progress * 90 + (drive.x - 40) * 0.4;
  drive.roadX += drive.speed * dt;
  drive.dist += drive.speed * dt;
  renderDriveHud();

  // traffic
  if (drive.phase === 'race') {
    drive.spawn -= dt;
    if (drive.spawn <= 0) { spawnTraffic(); drive.spawn = 0.9 - progress * 0.45 + Math.random() * 0.3; }
  }
  for (const c of drive.cars) c.x -= (drive.speed - LANE_SPEED[c.lane]) * dt;
  drive.cars = drive.cars.filter(c => c.x > -40);

  // collisions
  if (drive.phase === 'race' && drive.inv <= 0) {
    const me = { x: drive.x + 2, y: drive.y + 2, w: 20, h: 6 };
    const hit = drive.cars.find(c => overlap(me, { x: c.x + 2, y: c.y + 2, w: 20, h: 6 }));
    if (hit) crash(hit);
  }

  if (drive.phase === 'race' && drive.dist >= DRIVE_GOAL) {
    drive.phase = 'finish';
    driveMsg.textContent = '';
    driveStamp.style.display = 'block';
    stopMusic();
    sfxFanfare();
    drive.wait = 2.6;
    drive.after = () => transitionTo(exitDrive);
    setTimeout(() => { if (state === 'drive') drive.phase = 'wait'; }, 1500);
  }
}

function crash(car) {
  sfxCrash();
  drive.lives--;
  drive.inv = 1.5;
  drive.shake = 0.35;
  car.x += 14; // bump the other car forward
  for (let k = 0; k < 14; k++) {
    const a = Math.random() * Math.PI * 2, s = 30 + Math.random() * 60;
    particles.push({ x: drive.x + 22, y: drive.y + 5, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5, max: 0.5, c: k % 2 ? '#ffd23f' : '#ffffff' });
  }
  renderDriveHud();
  if (drive.lives > 0) return;
  driveMsg.textContent = 'Bateu demais! Vamos de novo 😅';
  stopMusic();
  drive.phase = 'wait';
  drive.wait = 1.8;
  drive.after = () => { resetDrive(); startCountdown(); };
}

function exitDrive() {
  driveUI.style.display = 'none';
  driveMsg.textContent = '';
  particles.length = 0;
  P.x = drive.saved.x; P.y = drive.saved.y; P.vx = P.vy = 0;
  state = 'play';
  startMusic(SONGS.adventure);
  showDialog(CONFIG.nome, 'Cheguei a tempo e peguei minha encomenda! Agora só faltam os últimos novelos!');
}

function drawDrive() {
  const ox = drive.shake > 0 ? Math.round((Math.random() - 0.5) * 4) : 0;
  ctx.save();
  ctx.translate(ox, 0);
  const rx = drive.roadX;
  // grass verges
  ctx.fillStyle = '#6fb84f'; ctx.fillRect(-4, 0, W + 8, H);
  ctx.fillStyle = '#5fa843';
  for (let x = -(rx % 16); x < W; x += 16) { ctx.fillRect(x, 8, 2, 1); ctx.fillRect(x + 8, 20, 2, 1); ctx.fillRect(x + 4, 170, 2, 1); }
  // sidewalks
  ctx.fillStyle = '#cfc6b8'; ctx.fillRect(-4, 28, W + 8, 8); ctx.fillRect(-4, ROAD_BOT, W + 8, 8);
  ctx.fillStyle = '#b5ab9c';
  for (let x = -(rx % 12); x < W; x += 12) { ctx.fillRect(x, 28, 1, 8); ctx.fillRect(x, ROAD_BOT, 1, 8); }
  // scenery on top verge: trees, houses, bushes
  for (let k = Math.floor(rx / 50) - 1; k <= Math.floor((rx + W) / 50) + 1; k++) {
    const sx = Math.round(k * 50 - rx), kind = ((k * 7919) % 5 + 5) % 5;
    if (kind === 0 || kind === 3) { pixelCircle(ctx, sx + 10, 14, 9, '#3f8a32'); pixelCircle(ctx, sx + 8, 12, 5, '#56a83f'); }
    else if (kind === 1) {
      ctx.fillStyle = '#c98b4f'; ctx.fillRect(sx, 8, 26, 18);
      ctx.fillStyle = '#b8423a'; ctx.fillRect(sx - 2, 2, 30, 7);
      ctx.fillStyle = '#ffe48a'; ctx.fillRect(sx + 4, 13, 6, 5);
      ctx.fillStyle = '#6b3a1a'; ctx.fillRect(sx + 15, 14, 6, 12);
    } else if (kind === 2) { pixelCircle(ctx, sx + 6, 22, 5, '#4a9232'); ctx.fillStyle = '#ff8fb1'; ctx.fillRect(sx + 4, 20, 2, 2); ctx.fillRect(sx + 8, 23, 2, 2); }
  }
  // lamp posts on bottom verge
  for (let k = Math.floor(rx / 80) - 1; k <= Math.floor((rx + W) / 80) + 1; k++) {
    const sx = Math.round(k * 80 - rx) + 20;
    ctx.fillStyle = '#5a5470'; ctx.fillRect(sx, 166, 2, 12); ctx.fillRect(sx - 2, 164, 6, 2);
    pixelCircle(ctx, sx + 14, 172, 5, '#3f8a32');
  }
  // asphalt + markings
  ctx.fillStyle = '#4a4a55'; ctx.fillRect(-4, ROAD_TOP, W + 8, ROAD_BOT - ROAD_TOP);
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(-4, ROAD_TOP + 1, W + 8, 1); ctx.fillRect(-4, ROAD_BOT - 2, W + 8, 1);
  ctx.fillStyle = '#e8e8e8';
  for (const ly of [66, 96, 126]) for (let x = -(rx % 24); x < W; x += 24) ctx.fillRect(Math.round(x), ly, 12, 2);
  // finish line near the end
  const fx = Math.round(DRIVE_GOAL - drive.dist + 60);
  if (fx > -20 && fx < W + 20) {
    for (let y = ROAD_TOP; y < ROAD_BOT; y += 4) for (let i = 0; i < 2; i++) {
      ctx.fillStyle = ((y / 4) + i) % 2 ? '#ffffff' : '#1e1e26';
      ctx.fillRect(fx + i * 4, y, 4, 4);
    }
  }
  // cars
  for (const c of drive.cars) ctx.drawImage(c.spr, Math.round(c.x), Math.round(c.y));
  if (drive.inv <= 0 || Math.floor(drive.inv * 12) % 2 === 0) ctx.drawImage(playerCar, Math.round(drive.x), Math.round(drive.y));
  drawParticles();
  ctx.restore();
}
