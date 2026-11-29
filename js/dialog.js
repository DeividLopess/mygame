// ================== Dialog ==================
const dialogEl = document.getElementById('dialog'), dnameEl = document.getElementById('dname');
const dtextEl = document.getElementById('dtext'), dmoreEl = document.getElementById('dmore');
let dialog = null; // { chars, n, done, cb }

function showDialog(name, text, cb) {
  dialog = { chars: Array.from(text), n: 0, done: false, cb };
  dnameEl.textContent = name || '';
  dnameEl.style.display = name ? 'block' : 'none';
  dtextEl.textContent = '';
  dmoreEl.style.visibility = 'hidden';
  dialogEl.style.display = 'block';
}
function updateDialog(dt) {
  if (!dialog || dialog.done) return;
  const before = dialog.n | 0;
  dialog.n += dt * 40;
  const n = Math.min(dialog.chars.length, dialog.n | 0);
  if (n !== before) {
    dtextEl.textContent = dialog.chars.slice(0, n).join('');
    if (n % 3 === 0 && dialog.chars[n - 1] !== ' ') sfxBlip();
  }
  if (n >= dialog.chars.length) { dialog.done = true; dmoreEl.style.visibility = 'visible'; }
}
function advanceDialog() {
  if (!dialog) return;
  if (!dialog.done) { dialog.n = 1e9; updateDialog(0); return; }
  dialogEl.style.display = 'none';
  const cb = dialog.cb;
  dialog = null;
  if (cb) cb();
}
dialogEl.addEventListener('pointerdown', advanceDialog);

