// ================== Character art (16x24, Stardew-style) ==================
// Sprites are composed from layers of 16-char rows ('.' = transparent):
// back hair -> ponytail -> outfit -> legs -> head (face + hair) -> extras.
// Shared letters: o outline, H/h/j hair (base/shine/shade), S/s skin (base/shade), E/e eye (dark/shine),
// b blush, m mouth, D/d/w outfit (base/shade/detail), L legs, F shoes.
const GIRL_BASE_PAL = {
  o: '#3a1f1d',
  H: '#7a3b1e', h: '#b0623a', j: '#55260f',
  S: '#f7c9a5', s: '#e0a07e', E: '#2b1a2e', e: '#ffffff', b: '#f49aa8', m: '#c0505a',
  D: '#e85d8a', d: '#b8406a', w: '#ffd6e4', L: '#f7c9a5', F: '#6b3a22',
};

const ROWS24 = 24;
const blankRows = () => Array.from({ length: ROWS24 }, () => '.'.repeat(16));
// place a block of rows starting at a given row
const at = (row, lines) => ({ row, lines });

const HEADS = {
  // long hair framing the face
  long: at(0, [
    "....oooooooo....",
    "...oHHHHHHHHo...",
    "..oHHhhhHHHHHo..",
    ".oHHhhHHHHHHHHo.",
    ".oHhHHHHHHHHHHo.",
    ".oHHhHHHHHHHjHo.",
    ".oHHHhHHHHHjSHo.",
    ".oHHHHHHHjSSSHo.",
    ".oHjHHjjSSSSSHo.",
    ".oHSSSEeSSSEeHo.",
    ".oHSSSEESSSEEHo.",
    ".oHSSbSSSSSbSHo.",
    ".oHHsSSSSmSSsHo.",
    ".oHHosssssssoHo.",
  ]),
  // chin-length bob (also used under the ponytail)
  bob: at(0, [
    "....oooooooo....",
    "...oHHHHHHHHo...",
    "..oHHhhhHHHHHo..",
    ".oHHhhHHHHHHHHo.",
    ".oHhHHHHHHHHHHo.",
    ".oHHhHHHHHHHjHo.",
    ".oHHHhHHHHHjSHo.",
    ".oHHHHHHHjSSSHo.",
    ".oHjHHjjSSSSSHo.",
    ".oHSSSEeSSSEeHo.",
    ".oHSSSEESSSEEHo.",
    ".ojSSbSSSSSbSjo.",
    "..ojsSSSSmSSsjo.",
    "...oosssssssoo..",
  ]),
};
const BACK_HAIR = {
  long: at(13, [
    "oHHo........oHHo",
    "oHHo........oHHo",
    "oHjo........ojHo",
    "oHjo........ojHo",
    "ojHo........oHjo",
    ".ojo........ojo.",
    "..o..........o..",
  ]),
  longer: at(13, [
    "oHHo........oHHo",
    "oHHo........oHHo",
    "oHjo........ojHo",
    "oHjo........ojHo",
    "ojHo........oHjo",
    "oHjo........ojHo",
    "ojHo........oHjo",
    ".ojo........ojo.",
    "..o..........o..",
  ]),
};
const PONYTAIL = at(0, [
  "oooo............",
  "oHqHo...........",
  "ohHHo...........",
  "oHHo............",
  "oHjo............",
  "oHo.............",
  "ojo.............",
  ".o..............",
]);

const OUTFITS = {
  dress: at(14, [
    "......osso......",
    "....oDDwwDDo....",
    "...oDDDDDDDDo...",
    "..oSoDDDDDDdoSo.",
    "..oSoDDDDDDdoSo.",
    "..osoDDDDDDdoso.",
    "...oDDDDDDDDdo..",
    "..oddddddddddo..",
  ]),
  dots: at(14, [
    "......osso......",
    "....oDDwwDDo....",
    "...oDwDDDDwDo...",
    "..oSoDDDwDDdoSo.",
    "..oSoDwDDDDdoSo.",
    "..osoDDDDwDdoso.",
    "..oDDwDDDDwDDdo.",
    ".odddddddddddo..",
  ]),
  gi: at(14, [
    "......osso......",
    "....oGGSSGGo....",
    "...oGGGSGGGgo...",
    "..oGoGGGGGGgoGo.",
    "..oGoGgGGGGgoGo.",
    "..osoKKKKKKKoso.",
    "...oGGGKGGGGgo..",
    "..oGGGGKgGGGGgo.",
  ]),
  coat: at(14, [
    "......osso......",
    "....oWWppWWo....",
    "...oWWWppWWwo...",
    "..oWoWcppWWwoWo.",
    "..oWoWWppWWwoWo.",
    "..osoWWppWWwoso.",
    "...oWWWppWWWwo..",
    "...owwwppwwwwo..",
  ]),
  gym: at(14, [
    "......osso......",
    "....oTTTTTTo....",
    "...oTTTTTTTTo...",
    "..oSoTTTTTToSo..",
    "..oSoSSSSSSoSo..",
    "..osoKKKKKKoso..",
    "...oKKKKkKKKo...",
    "...oKKKKKKKKo...",
  ]),
};

OUTFITS.bikini = at(14, [
  "......osso......",
  "....oSSSSSSo....",
  "...oSSSSSSSSo...",
  "..oSoBBbbBBoSo..",
  "..oSoBbSSbBoSo..",
  "..osoSSSSSSoso..",
  "...oSBBBBBBSo...",
  "....oSBBBBSo....",
]);

const EXTRAS = {
  sunglasses: at(2, [
    "....oNNooNNo....",
    "....onNo.onNo...",
  ]),
  headband: at(6, [
    ".rrrrrrrrrrrrrr.",
    "rr..............",
    "r...............",
  ]),
  tiara: at(0, [
    ".....y..YY..y...",
    "....yyyyyyyy....",
  ]),
  flower: at(2, [
    "...........qQq..",
    "............q...",
  ]),
};

// legs + feet (rows 22-23). Each leg: x = leg column, up = foot lifted, far = back leg (darker).
// Feet point to the right (the sprite is flipped when walking left).
function legRows(legs) {
  const r22 = Array(16).fill('.'), r23 = Array(16).fill('.');
  const put = (row, c, ch) => { if (c >= 0 && c < 16) row[c] = ch; };
  for (const g of legs) {
    const L = g.far ? 'l' : 'L', F = g.far ? 'f' : 'F';
    if (g.up) { // foot raised mid-step
      put(r22, g.x - 1, 'o'); put(r22, g.x, F); put(r22, g.x + 1, F); put(r22, g.x + 2, 'o');
      put(r23, g.x, 'o'); put(r23, g.x + 1, 'o');
    } else {
      put(r22, g.x - 1, 'o'); put(r22, g.x, L); put(r22, g.x + 1, 'o');
      put(r23, g.x - 1, 'o'); put(r23, g.x, F); put(r23, g.x + 1, F); put(r23, g.x + 2, 'o');
    }
  }
  return [r22.join(''), r23.join('')];
}
const LEGS = {
  idle:  legRows([{ x: 6, far: true }, { x: 9 }]),
  // 4-frame walk: contact, passing, contact (other leg in front), passing
  walk1: legRows([{ x: 5, far: true }, { x: 10 }]),
  walk2: legRows([{ x: 7, far: true, up: true }, { x: 8 }]),
  walk3: legRows([{ x: 10, far: true }, { x: 5 }]),
  walk4: legRows([{ x: 8, far: true }, { x: 7, up: true }]),
  jump:  legRows([{ x: 6, far: true, up: true }, { x: 9, up: true }]),
};
// vertical bob per walk frame (body rises on the passing frames)
const WALK = [['walk1', 0], ['walk2', -1], ['walk3', 0], ['walk4', -1]];

// draw `layer` over `rows` (non '.' chars win)
function stamp(rows, layer) {
  layer.lines.forEach((line, i) => {
    const r = layer.row + i;
    if (r < 0 || r >= rows.length) return;
    const cur = rows[r].split('');
    for (let c = 0; c < line.length; c++) if (line[c] !== '.') cur[c] = line[c];
    rows[r] = cur.join('');
  });
  return rows;
}

// skin: { hair: 'long'|'longer'|'bob'|'pony', outfit, extras: [] }
function composeGirl(skin, legs = LEGS.idle) {
  const rows = blankRows();
  const hair = skin.hair || 'long';
  if (BACK_HAIR[hair]) stamp(rows, BACK_HAIR[hair]);
  if (hair === 'pony') stamp(rows, PONYTAIL);
  stamp(rows, OUTFITS[skin.outfit || 'dress']);
  stamp(rows, at(22, legs));
  stamp(rows, HEADS[hair === 'long' || hair === 'longer' ? 'long' : 'bob']);
  for (const x of skin.extras || []) stamp(rows, EXTRAS[x]);
  return rows;
}

// ---- Deivid ----
const DEIVID_PAL = {
  o: '#2a1a1a', H: '#7a3b1e', h: '#b0623a', j: '#55260f', S: '#f0c098', s: '#d49a74', E: '#2b1a2e', e: '#ffffff', m: '#b0505a',
  T: '#2b2b33', t: '#18181e', q: '#4a4a56', P: '#4f74a8', p: '#3a5a88', L: '#4f74a8', F: '#2b1a12',
};
const deividSprite = makeSprite([
  "....oooooooo....",
  "...oHHHHHHHHo...",
  "..oHHhhhHHHHHo..",
  ".oHHhhHHHHHHHHo.",
  ".oHhHHHHHHHHHHo.",
  ".oHHhHHHHHHHjHo.",
  ".oHHHhHHHHHjSHo.",
  ".oHHHHHHHjSSSHo.",
  ".oSjHHjjSSSSSSo.",
  ".oSSSSEeSSSEeSo.",
  ".oSSSSEESSSEESo.",
  ".osSSSSSSSSSSso.",
  "..osSSSSmSSSso..",
  "...oossssssoo...",
  "......osso......",
  "....oTTTTTTo....",
  "...oTqTTTTTto...",
  "..oToTTTTTTtoTo.",
  "..oSoTTTTTTtoSo.",
  "..osoPPPPPPPoso.",
  "...oPPPpPPPPo...",
  "....oPPo.oPPo...",
  ".....oLo.oLo....",
  "....oFFo.oFFo...",
], DEIVID_PAL);

// ---- Teodoro the cat (orange tabby, sitting, faces left) ----
const CAT_PAL = {
  o: '#4a2414', O: '#f0a050', a: '#ffc57a', k: '#c87830', w: '#fff5e6', W: '#e6d2bc',
  E: '#2b1a12', e: '#ffffff', p: '#ff9ec0', b: '#ffb0b8',
};
const catSprite = makeSprite([
  ".oo....oo.......",
  "oOpo..oOpo......",
  "oOpOooOOpo......",
  "oaOkOkOOOOo.....",
  "oaOOOOOOOOo.....",
  "oOEeOOOEeOo.....",
  "oOEEOOOEEOo...o.",
  "obOOOpOOObo..oOo",
  ".oOwwwwwOo...oOo",
  "..oowwwoOaOo.oko",
  "..oOwwwOOkOOooOo",
  "..oOwwWOOOkOOOo.",
  "..oOwwWOOOOkOo..",
  "..oOwWOOOOOOOo..",
  "..owwoowwoOOOo..",
  "..ooo.oooo.ooo..",
], CAT_PAL);

// ---- Melorie the Akita (red fawn with cream "urajiro" markings, curled tail, faces left) ----
const DOG_PAL = {
  o: '#3a1f14', O: '#d9823a', a: '#f0a860', k: '#a85a24', w: '#fff3e0', W: '#e8d2b8',
  E: '#2b1a12', e: '#ffffff', n: '#2b1a12', p: '#ff8fa8',
};
const dogSprite = makeSprite([
  ".oo.....oo......",
  "oOOo...oOOo.....",
  "oOpOoooOpOo.....",
  "oaOOOOOOOOOo....",
  "oaOOOOOOOOOo....",
  "oOEeOOOOEeOo....",
  "owEEOOOOEEwooooo",
  "owwwwnnwwwwoOOOo",
  ".owwwpwwwwoOOwOo",
  "..oOwwwwwOOOkOo.",
  "..oOwwwwOOOOkoo.",
  "..oOwwwOOOOOOo..",
  "..oOwwwOOOOkOo..",
  "..oOwwOOOOOOOo..",
  "..owwoowwoOOOo..",
  "..ooo.oooo.ooo..",
], DOG_PAL);

// ---- mascots (chosen in the start menu) ----
const MASCOTS = [
  { nome: 'Teodoro', sprite: catSprite, som: 'Miau', ela: false, bicho: 'gatinho' },
  { nome: 'Melorie', sprite: dogSprite, som: 'Au au', ela: true, bicho: 'cachorrinha akita' },
];
let mascotIndex = 0;
const pet = () => MASCOTS[mascotIndex];
// pick the right gender ending: g('o', 'a') -> 'o' for him, 'a' for her
const petG = (m, f) => (pet().ela ? f : m);
