// ================== Sound ==================
let AC = null, masterGain = null, musicGain = null, noiseBuf = null, muted = false;
function audio() {
  if (!AC) {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = AC.createGain(); masterGain.gain.value = muted ? 0 : 1; masterGain.connect(AC.destination);
    musicGain = AC.createGain(); musicGain.gain.value = 0.55; musicGain.connect(masterGain);
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function tone(freq, delay, dur, vol) {
  try {
    audio();
    const t = AC.currentTime + delay;
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = 'square'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(masterGain);
    o.start(t); o.stop(t + dur + 0.05);
  } catch (e) { /* audio unavailable */ }
}

// ---- Soundtracks (chiptune) ----
const mf = m => 440 * Math.pow(2, (m - 69) / 12);
// '-' holds the previous note, null is a rest. Each bar = 8 eighth notes.
const SONGS = {
  adventure: {
    bpm: 140, leadVol: 0.07, boss: false,
    melody: [
      67, 72, 76, '-', 79, '-', 76, '-',
      74, '-', 71, 74, 79, '-', 74, '-',
      72, '-', 76, 72, 69, '-', 72, 76,
      77, '-', 76, 74, 72, '-', null, null,
      79, '-', 79, 81, 79, 76, 72, '-',
      74, 76, 77, '-', 76, 74, 71, '-',
      72, 74, 76, '-', 77, '-', 81, '-',
      79, '-', '-', '-', 74, '-', 71, '-',
    ],
    bars: [ // [bass root, chord]
      [48, [60, 64, 67]], [43, [55, 59, 62]], [45, [57, 60, 64]], [41, [53, 57, 60]],
      [48, [60, 64, 67]], [43, [55, 59, 62]], [41, [53, 57, 60]], [43, [55, 59, 62]],
    ],
  },
  // tense A minor boss theme
  boss: {
    bpm: 165, leadVol: 0.06, boss: true,
    melody: [
      69, '-', 72, 69, 76, '-', 75, 76,
      77, '-', 76, 74, 72, '-', 74, 76,
      74, '-', 71, 74, 79, '-', 77, 74,
      76, '-', 80, '-', 83, '-', 80, 76,
      81, '-', 79, 77, 76, '-', 72, 76,
      77, 76, 77, 79, 81, '-', 77, '-',
      79, '-', 74, '-', 71, 74, 79, '-',
      80, '-', '-', '-', 76, '-', 71, 68,
    ],
    bars: [
      [45, [57, 60, 64]], [41, [53, 57, 60]], [43, [55, 59, 62]], [40, [52, 56, 59]],
      [45, [57, 60, 64]], [41, [53, 57, 60]], [43, [55, 59, 62]], [40, [52, 56, 59]],
    ],
  },
};
// upbeat workout theme (G major, four-on-the-floor)
SONGS.gym = {
  bpm: 150, leadVol: 0.06, gym: true,
  melody: [
    74, '-', 79, '-', 78, 79, 81, '-',
    79, '-', 76, '-', 74, 76, 79, '-',
    76, '-', 72, 74, 76, '-', 79, 76,
    78, '-', 74, '-', 81, '-', 78, '-',
    83, '-', 81, 79, 78, '-', 79, '-',
    76, 79, 83, '-', 81, 79, 76, '-',
    76, '-', 79, '-', 84, '-', 83, 81,
    79, '-', '-', '-', 78, '-', 74, '-',
  ],
  bars: [
    [43, [55, 59, 62]], [40, [52, 55, 59]], [36, [48, 52, 55]], [38, [50, 54, 57]],
    [43, [55, 59, 62]], [40, [52, 55, 59]], [36, [48, 52, 55]], [38, [50, 54, 57]],
  ],
};
// driving theme: the adventure tune, faster, with the workout drums
SONGS.drive = { ...SONGS.adventure, bpm: 172, leadVol: 0.06, gym: true };
// calm library theme (music-box style, no drums)
SONGS.library = {
  bpm: 100, leadVol: 0.045, calm: true,
  melody: [
    72, '-', 76, '-', 79, '-', 77, 76,
    74, '-', '-', '-', 77, '-', 76, 74,
    72, '-', 69, '-', 72, '-', 76, '-',
    74, '-', '-', '-', null, null, null, null,
    76, '-', 77, '-', 79, '-', 81, 79,
    77, '-', 76, '-', 74, '-', 72, 74,
    76, '-', 74, '-', 72, '-', 71, '-',
    72, '-', '-', '-', null, null, null, null,
  ],
  bars: [
    [48, [60, 64, 67]], [43, [55, 59, 62]], [45, [57, 60, 64]], [43, [55, 59, 62]],
    [41, [53, 57, 60]], [43, [55, 59, 62]], [41, [53, 57, 60]], [48, [60, 64, 67]],
  ],
};
const music = { on: false, song: SONGS.adventure, step: 0, next: 0, timer: null };
const stepLen = song => 60 / song.bpm / 2;

function voice(type, freq, t, dur, vol) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.005);
  g.gain.setValueAtTime(vol, t + dur * 0.7);
  g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g); g.connect(musicGain);
  o.start(t); o.stop(t + dur + 0.02);
}
function drum(t, freq, q, dur, vol, kick) {
  if (kick) {
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + dur + 0.02);
    return;
  }
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf;
  f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(musicGain);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
function playStep(song, i, t) {
  const [root, chord] = song.bars[i >> 3], b = i % 8, step = stepLen(song);
  // lead
  const m = song.melody[i];
  if (typeof m === 'number') {
    let len = 1;
    while (song.melody[(i + len) % song.melody.length] === '-') len++;
    voice('square', mf(m), t, len * step * 0.95, song.leadVol);
  }
  if (song.boss) {
    // driving sixteenth-note bass + fast arpeggio
    voice('triangle', mf(root), t, step * 0.45, 0.18);
    voice('triangle', mf(root + (b % 4 === 3 ? 12 : 0)), t + step / 2, step * 0.45, 0.18);
    voice('sawtooth', mf(chord[b % 3] + 12), t, step * 0.3, 0.015);
    voice('sawtooth', mf(chord[(b + 1) % 3] + 12), t + step / 2, step * 0.3, 0.015);
    if (b % 2 === 0) drum(t, 0, 0, 0.1, 0.4, true);
    if (b === 2 || b === 6) drum(t, 1800, 0.8, 0.12, 0.22);
    drum(t, 7000, 1.5, 0.025, 0.05);
    drum(t + step / 2, 7000, 1.5, 0.025, 0.04);
    return;
  }
  if (song.calm) {
    if (b % 4 === 0) voice('triangle', mf(root), t, step * 3.8, 0.12);
    voice('triangle', mf(chord[b % 3] + 12), t, step * 0.9, 0.035);
    return;
  }
  if (song.gym) {
    voice('triangle', mf(root + (b % 2 ? 12 : 0)), t, step * 0.8, 0.17);
    voice('square', mf(chord[b % 3] + 24), t + step / 2, step * 0.25, 0.015);
    if (b % 2 === 0) drum(t, 0, 0, 0.12, 0.42, true);
    if (b === 2 || b === 6) { drum(t, 1500, 0.6, 0.12, 0.2); drum(t + 0.012, 2200, 0.8, 0.1, 0.12); }
    if (b % 2 === 1) drum(t, 8000, 1.2, 0.08, 0.06);
    return;
  }
  // bass: octave bounce
  voice('triangle', mf(root + (b % 2 ? 12 : 0)), t, step * 0.9, 0.16);
  // soft arpeggio
  voice('square', mf(chord[b % 3] + 12), t, step * 0.4, 0.018);
  // drums
  if (b === 0 || b === 4) drum(t, 0, 0, 0.12, 0.35, true);
  if (b === 2 || b === 6) drum(t, 1800, 0.8, 0.1, 0.18);
  if (b % 2 === 1) drum(t, 7000, 1.5, 0.03, 0.06);
}
function scheduleMusic() {
  if (!music.on) return;
  if (music.next < AC.currentTime - 0.2) music.next = AC.currentTime + 0.05; // tab was in background
  while (music.next < AC.currentTime + 0.15) {
    playStep(music.song, music.step, music.next);
    music.next += stepLen(music.song);
    music.step = (music.step + 1) % music.song.melody.length;
  }
}
function startMusic(song = SONGS.adventure) {
  try {
    audio();
    music.on = true; music.song = song; music.step = 0; music.next = AC.currentTime + 0.1;
    if (!music.timer) music.timer = setInterval(scheduleMusic, 25);
  } catch (e) { /* audio unavailable */ }
}
function stopMusic() { music.on = false; }
function toggleMute() {
  muted = !muted;
  if (masterGain) masterGain.gain.value = muted ? 0 : 1;
  document.getElementById('muteBtn').textContent = muted ? '♪ off' : '♪ on';
}
function sfxPickup() { tone(988, 0, 0.15, 0.05); tone(1319, 0.07, 0.15, 0.05); }
function sfxBlip() { tone(600 + Math.random() * 120, 0, 0.03, 0.015); }


// "Parabéns pra você" melody; returns its duration in seconds
function playBirthday() {
  try { audio(); } catch (e) { return 0; }
  const HB = [
    [67, .75], [67, .25], [69, 1], [67, 1], [72, 1], [71, 2],
    [67, .75], [67, .25], [69, 1], [67, 1], [74, 1], [72, 2],
    [67, .75], [67, .25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 2],
    [77, .75], [77, .25], [76, 1], [72, 1], [74, 1], [72, 3],
  ];
  const beat = 0.5;
  let t = AC.currentTime + 0.3;
  for (const [m, d] of HB) {
    voice('square', mf(m), t, d * beat * 0.92, 0.07);
    voice('triangle', mf(m - 12), t, d * beat * 0.92, 0.1);
    t += d * beat;
  }
  return t - AC.currentTime;
}
function sfxBoom() {
  try { audio(); drum(AC.currentTime, 220, 0.6, 0.5, 0.25); } catch (e) { /* audio unavailable */ }
}
function sfxKnock() { [0, 0.18, 0.36].forEach(d => tone(110, d, 0.06, 0.12)); }
