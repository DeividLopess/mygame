// ================== Start menu ==================
// Screens: main (play / choose phase / skin), phases list, skins list.
const menuEl = document.getElementById('menu');
const menu = { screen: 'main', sel: 0, items: [] };
const SKIN_KEY = 'izadora-skin';

function loadSkinIndex() {
  try { return clamp(parseInt(localStorage.getItem(SKIN_KEY), 10) || 0, 0, SKINS.length - 1); } catch (e) { return 0; }
}
let skinIndex = loadSkinIndex();
const PET_KEY = 'izadora-mascote';
try { mascotIndex = clamp(parseInt(localStorage.getItem(PET_KEY), 10) || 0, 0, MASCOTS.length - 1); } catch (e) { /* storage unavailable */ }
function applyPet(i) {
  mascotIndex = i;
  try { localStorage.setItem(PET_KEY, String(i)); } catch (e) { /* storage unavailable */ }
}

function applySkin(i) {
  skinIndex = i;
  currentSkin = SKINS[i];
  buildGirl();
  buildGymPoses();
  try { localStorage.setItem(SKIN_KEY, String(i)); } catch (e) { /* storage unavailable */ }
}
applySkin(skinIndex);

function skinPreview(i) {
  const c = document.createElement('canvas');
  c.width = 16; c.height = 24; c.className = 'skinPrev';
  c.getContext('2d').drawImage(makeSprite(composeGirl(SKINS[i]), { ...GIRL_BASE_PAL, ...SKINS[i].cores }), 0, 0);
  return c;
}

function menuItems() {
  if (menu.screen === 'fases') {
    return [
      ...Object.values(FASES).map(f => ({ label: f.name, act: () => startIntro(f) })),
      { label: '← Voltar', act: () => openMenu('main', 1), back: true },
    ];
  }
  if (menu.screen === 'pets') {
    return [
      ...MASCOTS.map((m, i) => ({ label: m.nome, pet: i, act: () => { applyPet(i); renderMenu(); } })),
      { label: '← Voltar', act: () => openMenu('main', 3), back: true },
    ];
  }
  if (menu.screen === 'skins') {
    return [
      ...SKINS.map((s, i) => ({ label: s.nome, skin: i, act: () => { applySkin(i); renderMenu(); } })),
      { label: '← Voltar', act: () => openMenu('main', 2), back: true },
    ];
  }
  return [
    { label: testFase ? `Jogar: ${testFase.name}` : 'Jogar', act: () => startIntro(testFase) },
    { label: 'Escolher fase', act: () => openMenu('fases', 0) },
    { label: `Skin: ${SKINS[skinIndex].nome}`, act: () => openMenu('skins', skinIndex) },
    { label: `Mascote: ${pet().nome}`, act: () => openMenu('pets', mascotIndex) },
  ];
}

function openMenu(screen, sel) {
  menu.screen = screen;
  menu.sel = sel;
  titleEl.classList.toggle('sub-screen', screen !== 'main');
  renderMenu();
  sfxBlip();
}

function renderMenu() {
  menu.items = menuItems();
  menuEl.className = `menu menu-${menu.screen}`;
  menuEl.innerHTML = '';
  if (menu.screen !== 'main') {
    const h = document.createElement('div');
    h.className = 'menuHead';
    h.textContent = { fases: 'Escolha a fase', skins: 'Escolha a skin', pets: 'Escolha o mascote' }[menu.screen];
    menuEl.appendChild(h);
  }
  menu.items.forEach((it, n) => {
    const b = document.createElement('button');
    b.className = 'mbtn' + (n === menu.sel ? ' sel' : '') + (it.back ? ' back' : '') + (it.skin === skinIndex || it.pet === mascotIndex ? ' on' : '');
    if (it.skin !== undefined) b.appendChild(skinPreview(it.skin));
    if (it.pet !== undefined) { const c = document.createElement('canvas'); c.width = 16; c.height = 16; c.className = 'petPrev'; c.getContext('2d').drawImage(MASCOTS[it.pet].sprite, 0, 0); b.appendChild(c); }
    b.appendChild(document.createTextNode(it.label));
    b.addEventListener('pointerenter', () => { menu.sel = n; markMenu(); });
    b.addEventListener('pointerdown', e => { e.preventDefault(); menu.sel = n; it.act(); });
    menuEl.appendChild(b);
  });
}
function markMenu() { [...menuEl.querySelectorAll('.mbtn')].forEach((b, n) => b.classList.toggle('sel', n === menu.sel)); }

function menuKey(code) {
  const n = menu.items.length;
  const cols = menu.screen === 'fases' || menu.screen === 'skins' ? 2 : 1;
  if (code === 'ArrowDown' || code === 'KeyS') menu.sel = (menu.sel + cols) % n;
  else if (code === 'ArrowUp' || code === 'KeyW') menu.sel = (menu.sel - cols + n) % n;
  else if (cols > 1 && (code === 'ArrowRight' || code === 'KeyD')) menu.sel = (menu.sel + 1) % n;
  else if (cols > 1 && (code === 'ArrowLeft' || code === 'KeyA')) menu.sel = (menu.sel - 1 + n) % n;
  else if (code === 'Enter' || code === 'Space') { menu.items[menu.sel].act(); return; }
  else if (code === 'Escape' && menu.screen !== 'main') { menu.items[n - 1].act(); return; }
  else return;
  tone(600, 0, 0.03, 0.02);
  markMenu();
}

renderMenu();
