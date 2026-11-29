// ================== Gym minigame ==================
const EXERCISES = [
  { id: 'jacks', title: 'Polichinelos', how: 'Aperte ← e → alternando!', target: 10,
    intro: () => `Primeiro, aquecimento: 10 polichinelos! ${pet().som}!` },
  { id: 'squat', title: 'Agachamento', how: 'Aperte ESPAÇO quando o marcador estiver no verde!', target: 5,
    intro: 'Agora 5 agachamentos. Capricha no tempo certo!' },
  { id: 'curl', title: 'Rosca com halter', how: 'Aperte ESPAÇO bem rápido para levantar o peso!', target: 3,
    intro: 'Pra fechar: 3 roscas com halter. Força, ' + CONFIG.nome + '!' },
];
const trainer = () => 'Personal ' + pet().nome;

const gymUI = document.getElementById('gymUI'), gymTitle = document.getElementById('gymTitle');
const gymHow = document.getElementById('gymHow'), gymFill = document.getElementById('gymFill');
const gymCount = document.getElementById('gymCount'), gymMeter = document.getElementById('gymMeter');
const gymZone = document.getElementById('gymZone'), gymMark = document.getElementById('gymMark');
const gymPow = document.getElementById('gymPow'), gymStamp = document.getElementById('gymStamp');

const gym = {
  i: 0, reps: 0, active: false, phase: 'intro', wait: 0, after: null, saved: null,
  last: null, pose: 0, mark: 0, dir: 1, speed: 0.8, zone: 0.4, squat: 0, power: 0, lift: 0, catHop: 0,
};
let gymDone = false;

// extra poses derived from the current skin's sprite
let girlJack, girlSquat;
function buildGymPoses(skin = currentSkin) {
  // jumping jack: arms raised diagonally, legs apart
  const jack = composeGirl(skin, ['..oLo......oLo..', '.oFFo......oFFo.']).map(r => r.split(''));
  for (let r = 17; r <= 19; r++) for (const c of [2, 3, 13, 14]) if (!'Hhj'.includes(jack[r][c])) jack[r][c] = '.';
  for (const [r, c] of [[16, 2], [15, 2], [14, 1], [13, 1], [12, 0]]) { jack[r][c] = 'S'; jack[r][15 - c] = 'S'; }
  for (const [r, c] of [[16, 1], [15, 1], [14, 0], [13, 0]]) { jack[r][c] = 'o'; jack[r][15 - c] = 'o'; }
  girlJack = makeSprite(jack.map(r => r.join('')), GIRL_PAL);
  // squat: body lowered, knees bent out
  const rows = composeGirl(skin);
  girlSquat = makeSprite([...rows.slice(0, 19), rows[21], '...oLLo..oLLo...', '..oFFo....oFFo..'], GIRL_PAL);
}
buildGymPoses();

function startGym() {
  gymDone = true;
  state = 'homework'; // frozen level while the dialog plays
  P.vx = 0;
  showDialog(CONFIG.nome, 'A academia! Quase esqueci... hoje é dia de treino, não posso faltar!', () => transitionTo(enterGym));
}

function enterGym() {
  gym.saved = { x: P.x, y: P.y };
  state = 'gym';
  particles.length = 0;
  hintEl.style.display = 'none'; hintTimer = 0;
  gymUI.style.display = 'block';
  gymStamp.style.display = 'none';
  document.querySelector('#gymUI .gymPanel').style.display = 'none';
  gym.i = 0; gym.phase = 'intro'; gym.active = false;
  startMusic(SONGS.gym);
  showDialog(trainer(), `${pet().som}! Bem-vinda à academia! São 3 exercícios e você tá liberada pra voltar pra aventura.`, () => startExercise(0));
}

function startExercise(i) {
  const ex = EXERCISES[i];
  gym.i = i; gym.reps = 0; gym.last = null; gym.pose = 0;
  gym.mark = 0; gym.dir = 1; gym.speed = 0.8; gym.squat = 0; gym.power = 0; gym.lift = 0;
  showDialog(trainer(), typeof ex.intro === 'function' ? ex.intro() : ex.intro, () => {
    document.querySelector('#gymUI .gymPanel').style.display = 'block';
    gymTitle.textContent = `Exercício ${i + 1}/${EXERCISES.length}: ${ex.title}`;
    gymHow.textContent = ex.how;
    gymMeter.style.display = ex.id === 'jacks' ? 'none' : 'block';
    gymZone.style.display = gymMark.style.display = ex.id === 'squat' ? 'block' : 'none';
    gymPow.style.display = ex.id === 'curl' ? 'block' : 'none';
    if (ex.id === 'squat') newZone();
    updateGymHud();
    gym.active = true; gym.phase = 'exercise';
  });
}

function newZone() {
  gym.zone = 0.15 + Math.random() * 0.6;
  gymZone.style.left = `${gym.zone * 100}%`;
}
function updateGymHud() {
  const ex = EXERCISES[gym.i];
  gymCount.textContent = `${gym.reps}/${ex.target}`;
  gymFill.style.width = `${gym.reps / ex.target * 100}%`;
}

function addRep() {
  const ex = EXERCISES[gym.i];
  gym.reps++;
  gym.catHop = 0.4;
  tone(660 + gym.reps * 40, 0, 0.08, 0.05);
  updateGymHud();
  if (gym.reps < ex.target) return;
  gym.active = false;
  sfxRight();
  gymHow.textContent = ['Boa!', 'Isso aí!', 'Mandou bem! 💪'][gym.i % 3];
  gym.phase = 'wait';
  gym.wait = 1.2;
  gym.after = () => (gym.i + 1 < EXERCISES.length ? startExercise(gym.i + 1) : finishGym());
}

function finishGym() {
  document.querySelector('#gymUI .gymPanel').style.display = 'none';
  gymStamp.style.display = 'block';
  stopMusic();
  sfxFanfare();
  gym.phase = 'wait';
  gym.wait = 2.6;
  gym.after = () => transitionTo(exitGym);
}

function exitGym() {
  gymUI.style.display = 'none';
  P.x = gym.saved.x; P.y = gym.saved.y; P.vx = P.vy = 0;
  state = 'play';
  startMusic(SONGS.adventure);
  showDialog(CONFIG.nome, 'Ufa! Treino pago. Agora bora terminar de juntar os novelos!');
}

function gymKey(code) {
  if (!gym.active) return;
  const ex = EXERCISES[gym.i];
  const space = code === 'Space' || code === 'Enter';
  if (ex.id === 'jacks') {
    const side = (code === 'ArrowLeft' || code === 'KeyA') ? 'L' : (code === 'ArrowRight' || code === 'KeyD') ? 'R' : null;
    if (!side || side === gym.last) return;
    gym.last = side;
    gym.pose ^= 1;
    if (gym.pose === 0) addRep(); else tone(520, 0, 0.04, 0.03);
  } else if (ex.id === 'squat' && space) {
    if (gym.squat > 0) return;
    if (gym.mark >= gym.zone && gym.mark <= gym.zone + 0.18) {
      gym.squat = 0.45;
      gym.speed += 0.15;
      gymHow.textContent = ex.how;
      addRep();
      if (gym.active) newZone();
    } else {
      sfxWrong();
      gymHow.textContent = 'Quase! Espera chegar no verde 😅';
    }
  } else if (ex.id === 'curl' && space) {
    if (gym.lift > 0) return;
    gym.power += 0.12;
    if (gym.power >= 1) { gym.power = 0; gym.lift = 0.5; addRep(); }
  }
}

function updateGym(dt) {
  gym.catHop = Math.max(0, gym.catHop - dt);
  gym.squat = Math.max(0, gym.squat - dt);
  gym.lift = Math.max(0, gym.lift - dt);
  if (dialog) return;
  if (gym.phase === 'wait') {
    gym.wait -= dt;
    if (gym.wait <= 0 && gym.after) { const fn = gym.after; gym.after = null; fn(); }
    return;
  }
  if (!gym.active) return;
  const ex = EXERCISES[gym.i];
  if (ex.id === 'squat') {
    gym.mark += gym.dir * gym.speed * dt;
    if (gym.mark > 1) { gym.mark = 1; gym.dir = -1; }
    if (gym.mark < 0) { gym.mark = 0; gym.dir = 1; }
    gymMark.style.left = `${gym.mark * 100}%`;
  } else if (ex.id === 'curl') {
    if (gym.lift <= 0) gym.power = Math.max(0, gym.power - 0.35 * dt);
    gymPow.style.width = `${(gym.lift > 0 ? 1 : gym.power) * 100}%`;
  }
}

function drawDumbbell(cx, cy, color) {
  ctx.fillStyle = '#9aa8b4'; ctx.fillRect(cx - 2, cy, 5, 1);
  ctx.fillStyle = color; ctx.fillRect(cx - 4, cy - 1, 2, 3); ctx.fillRect(cx + 3, cy - 1, 2, 3);
}

function drawGym() {
  // wall
  ctx.fillStyle = '#dfe8ef'; ctx.fillRect(0, 0, W, 120);
  ctx.fillStyle = '#e8708a'; ctx.fillRect(0, 64, W, 4);
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(0, 68, W, 2);
  // mirror
  ctx.fillStyle = '#9aa8b4'; ctx.fillRect(16, 14, 120, 46);
  ctx.fillStyle = '#c6e6f5'; ctx.fillRect(18, 16, 116, 42);
  ctx.fillStyle = '#e6f6ff'; pixLine(30, 56, 60, 18); pixLine(38, 56, 68, 18); pixLine(96, 56, 118, 26);
  // clock
  pixelCircle(ctx, 170, 30, 9, '#5a5470'); pixelCircle(ctx, 170, 30, 8, '#ffffff');
  ctx.fillStyle = '#3a1530'; ctx.fillRect(170, 24, 1, 6); ctx.fillRect(170, 30, 4, 1);
  // dumbbell sign
  ctx.fillStyle = '#5a5470'; ctx.fillRect(190, 26, 30, 3); ctx.fillRect(188, 21, 4, 13); ctx.fillRect(218, 21, 4, 13);
  ctx.fillRect(184, 23, 3, 9); ctx.fillRect(223, 23, 3, 9);
  // weight rack
  const PLATES = ['#e8364f', '#6fb4f2', '#ffd23f', '#6fd3b0', '#b48cff', '#ff8a6b'];
  ctx.fillStyle = '#5a5470';
  ctx.fillRect(228, 78, 3, 42); ctx.fillRect(300, 78, 3, 42); ctx.fillRect(228, 92, 75, 2); ctx.fillRect(228, 110, 75, 2);
  for (let i = 0; i < 6; i++) { drawDumbbell(236 + i * 11, 90, PLATES[i]); drawDumbbell(236 + i * 11, 108, PLATES[5 - i]); }
  // floor
  ctx.fillStyle = '#4a4a5a'; ctx.fillRect(0, 120, W, 60);
  ctx.fillStyle = '#55556a';
  for (let y = 124; y < H; y += 10) ctx.fillRect(0, y, W, 1);
  for (let x = 0; x < W; x += 40) ctx.fillRect(x, 120, 1, 60);
  ctx.fillStyle = '#3a3a4a'; ctx.fillRect(0, 120, W, 2);
  // treadmill
  ctx.fillStyle = '#9aa8b4'; ctx.fillRect(20, 146, 60, 3); ctx.fillRect(74, 112, 3, 34);
  ctx.fillStyle = '#2b2b35'; ctx.fillRect(24, 141, 52, 5);
  ctx.fillStyle = '#5a5470'; ctx.fillRect(68, 106, 12, 7);
  ctx.fillStyle = '#7fe07a'; ctx.fillRect(70, 108, 5, 2);
  // mat + water bottle
  ctx.fillStyle = '#d4678a'; ctx.fillRect(124, 147, 64, 7);
  ctx.fillStyle = '#f28aa8'; ctx.fillRect(125, 147, 62, 5);
  ctx.fillStyle = '#6fb4f2'; ctx.fillRect(204, 140, 4, 9);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(205, 138, 2, 2);

  // trainer cat with a headband, facing the girl
  const hop = gym.catHop > 0 ? Math.round(Math.sin((0.4 - gym.catHop) / 0.4 * Math.PI) * 5) : 0;
  const cx = 100, cy = 134 - hop;
  ctx.save(); ctx.translate(cx + pet().sprite.width, cy); ctx.scale(-1, 1); ctx.drawImage(pet().sprite, 0, 0); ctx.restore();
  ctx.fillStyle = '#e8364f'; ctx.fillRect(cx + 6, cy + 3, 9, 1); ctx.fillRect(cx + 5, cy + 3, 1, 3); // headband

  // girl
  const ex = EXERCISES[gym.i], gx = 148, gy = 126;
  if (gym.phase === 'exercise' && ex.id === 'jacks' && gym.pose) ctx.drawImage(girlJack, gx, gy);
  else if (gym.phase === 'exercise' && ex.id === 'squat' && gym.squat > 0) ctx.drawImage(girlSquat, gx, gy + 2);
  else {
    ctx.drawImage(girl.idle, gx, gy);
    if (gym.phase === 'exercise' && ex.id === 'curl') {
      const lift = gym.lift > 0 ? 1 : gym.power;
      const hy = Math.round(gy + 19 - lift * 8);
      ctx.fillStyle = GIRL_PAL.S; ctx.fillRect(gx + 13, Math.min(hy, gy + 17), 1, Math.abs(gy + 17 - hy) + 1);
      drawDumbbell(gx + 14, hy, '#e8364f');
    }
  }
  if (gym.lift > 0 || gym.squat > 0) { // sweat drop
    ctx.fillStyle = '#9fd8f5'; ctx.fillRect(gx + 14, gy + 5 + Math.round((0.5 - Math.max(gym.lift, gym.squat)) * 8), 1, 2);
  }
}
