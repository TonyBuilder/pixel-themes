// Draws the Christmas market. Run from the mod's folder:
//   node tools/christmas/market.mjs [preview.svg]
// It writes the still square, and the riders' sprites into magic.ts beside it.
// The chat covers the middle: the stalls stand left of x 110, the carousel and the tree right of x 264.
// The style is the mascot's: big flat blocks, one color and one darker side, no dithering.
import { AMB, AMBD, BONE, CLAY, H, INK, IVORY, L, PINE, PINED, RED, REDD, SHADE, SN, SND, W, WOOD, WOODD, beanie, big, eyes, mascot, random, santa, write } from '../art.mjs'
const rnd = random(23)
const BLUE = '#6f94b5', BLUED = '#547491', IRON = '#2a2c3c', GOLD = '#d9a94e'

// ---- a deep blue evening
const bg = new L()
;[[0, '#141a38'], [40, '#1a2246'], [72, '#232c56'], [100, '#303863']].forEach(([y, c]) => bg.r(0, y, W, H - y, c))
for (let i = 0; i < 60; i++) { const x = rnd() * W | 0, y = 6 + (rnd() * 70 | 0); bg.r(x, y, 1, 1, i % 4 ? '#5d6798' : '#a3abd2') }
;[[3, 7], [1, 11], [0, 13], [0, 13], [1, 11], [3, 7]].forEach(([x, w], j) => bg.r(232 + x, 30 + j * 2, w, 2, IVORY).r(232 + x + w - 3, 30 + j * 2, 3, 2, BONE))

// ---- the houses round the square: stepped gables, snow on every step, lit windows
// The dark ones near the sides are handed to the shader, which lights them.
const DARK = []
const lit = (x, y, w, h, on) => { if (!on && (x < 120 || x > 250) && y > 78 && y < 134 && DARK.length < 16) DARK.push([x, y, w, h]); bg.r(x - 1, y - 1, w + 2, h + 2, '#1c1d30').r(x, y, w, h, on ? AMB : '#2b3358').r(x + (w >> 1), y, 1, h, '#1c1d30').r(x - 1, y + h + 1, w + 2, 1, '#c3cfe6'); if (on) bg.r(x, y, w, 1, '#ffe2a0') }
const house = (x, w, top, c, d, n) => {
  const steps = Math.floor(w / 8), base = 166
  for (let i = 0; i < steps; i++) { const y = top - i * 5, a = x + i * 4, q = w - i * 8; if (q <= 0) break; bg.r(a, y, q, 6, c).r(a + q - 3, y, 3, 6, d).r(a, y - 1, 4, 1, SN).r(a + q - 4, y - 1, 4, 1, SND) }
  const t = top - (steps - 1) * 5, q = w - (steps - 1) * 8; bg.r(x + (steps - 1) * 4, t - 1, q, 1, SN)
  bg.r(x, top + 5, w, base - top - 5, c).r(x + w - 3, top + 5, 3, base - top - 5, d)
  bg.r(x, top + 6, w, 1, d)
  lit(x + (w >> 1) - 2, top - 5, 4, 6, n % 2)
  for (let y = top + 13, j = 0; y < base - 22; y += 17, j++) for (let k = 0, m = w > 34 ? 3 : 2; k < m; k++) lit(x + Math.round((k + .5) * (w - 3) / m) - 3, y, 6, 9, (k * 2 + j * 3 + n) % 4 !== 0) }
house(-6, 34, 72, '#7a4a55', '#613a47', 1); house(28, 30, 86, '#4f5f7d', '#3f4d69', 2); house(58, 38, 66, '#8a5f4b', '#6f4a3c', 3); house(96, 30, 82, '#5a6b5f', '#47564e', 4)
house(126, 34, 92, '#75506a', '#5e4056', 5); house(214, 32, 90, '#6d5a78', '#574763', 6); house(246, 36, 74, '#8a5146', '#6e3f39', 7); house(282, 30, 90, '#50688a', '#3f5472', 8); house(312, 38, 68, '#80604a', '#664b3a', 9); house(350, 40, 84, '#5b5170', '#48405b', 10)
// the town hall with its clock
bg.r(160, 84, 54, 82, '#77706a').r(209, 84, 5, 82, '#5f5955').r(158, 82, 58, 3, '#938b84').r(158, 81, 58, 1, SN).r(176, 44, 22, 40, '#77706a').r(193, 44, 5, 40, '#5f5955').r(174, 42, 26, 3, '#938b84').r(174, 41, 26, 1, SN)
for (let i = 0; i < 9; i++) bg.r(177 + i, 40 - i * 3, 20 - i * 2, 3, '#3f6a5e').r(187 + (i >> 1), 40 - i * 3, 10 - i - (i >> 1), 3, '#315449'); bg.r(186, 8, 2, 8, AMB).r(177, 40, 3, 1, SN).r(180, 31, 2, 1, SN).r(183, 22, 2, 1, SN)
bg.r(181, 50, 12, 12, IVORY).r(180, 52, 14, 8, IVORY).r(186, 53, 2, 4, INK).r(187, 56, 4, 2, INK).r(192, 52, 2, 8, BONE); for (const x of [180, 189]) lit(x, 69, 5, 9, 1)
for (const x of [166, 178, 190, 201]) { lit(x, 94, 6, 12, 1); lit(x, 116, 6, 12, x !== 190) }
bg.r(180, 140, 14, 26, '#2a2230').r(182, 138, 10, 2, '#2a2230').r(186, 140, 1, 26, WOOD)

// ---- the square: snow swept over cobbles
bg.r(0, 164, W, 52, '#59628a').r(0, 164, W, 2, '#8a94bd').r(0, 182, W, 34, '#66709a').r(0, 200, W, 16, '#727da8')
for (let i = 0; i < 90; i++) { const y = 168 + (rnd() * 46 | 0), x = rnd() * W | 0; bg.r(x, y, 4 + (rnd() * 5 | 0), 1, y < 182 ? '#4d567c' : y < 200 ? '#59628a' : '#646e98') }
for (let i = 0; i < 26; i++) { const y = 170 + (rnd() * 44 | 0), x = rnd() * W | 0; bg.r(x, y, 8 + (rnd() * 8 | 0), 1, '#c3cfe6').r(x + 2, y - 1, 5, 1, '#c3cfe6') }
const shadow = (x, y, w) => bg.r(x, y, w, 1, '#434b70')
// strings of lights between the houses
for (let x = 0; x < W; x++) { const u = (x % 64 - 32) / 32; bg.r(x, 60 + Math.round(9 * (1 - u * u)), 1, 1, '#11142a') }
for (let s = 0; s < 6; s++) for (let i = 0; i < 6; i++) { const a = i * 10 + 6, u = (a - 32) / 32, y = 60 + Math.floor(9 * (1 - u * u) + .5); bg.r(s * 64 + a, y + 1, 2, 2, AMB) }

const set = new L(), who = new L()
// ---- two stalls under striped roofs
const stall = (x, w, y, c, d) => {
  shadow(x - 1, y, w + 3)
  set.r(x - 2, y - 50, w + 4, 6, '#3b2620').r(x + 2, y - 46, w - 4, 26, '#3b2620').r(x + 1, y - 48, 3, 48, WOOD).r(x + w - 4, y - 48, 3, 48, WOODD)
  set.r(x, y - 21, w, 4, '#a0705a').r(x, y - 18, w, 1, WOODD).r(x + 1, y - 17, w - 2, 17, WOOD).r(x + w - 5, y - 17, 4, 17, WOODD); for (let j = 5; j < 17; j += 5) set.r(x + 1, y - 17 + j, w - 2, 1, WOODD)
  for (let i = 0; i < w + 8; i++) { const k = Math.floor(i / 6) % 2, tone = k ? IVORY : c, dim = k ? BONE : d; set.r(x - 4 + i, y - 58, 1, 9, tone).r(x - 4 + i, y - 49, 1, i % 6 === 0 || i % 6 === 5 ? 2 : 4, dim) }
  set.r(x - 2, y - 61, w + 4, 3, SN).r(x + 2, y - 63, w - 6, 2, SN).r(x + w - 10, y - 61, 12, 3, SND) }
stall(6, 46, 184, RED, REDD); stall(60, 46, 184, PINE, PINED)
// gingerbread: hearts on ribbons, men on the counter, a jar of canes
for (const [x, y] of [[12, 144], [42, 145]]) set.r(x + 2, y - 5, 1, 5, RED).r(x, y, 2, 3, '#a0643c').r(x + 3, y, 2, 3, '#a0643c').r(x, y + 1, 5, 2, '#a0643c').r(x + 1, y + 3, 3, 1, '#a0643c').r(x + 2, y + 4, 1, 1, '#a0643c').r(x + 2, y + 1, 1, 1, IVORY)
for (const x of [10, 17]) set.r(x + 1, 155, 3, 3, '#a0643c').r(x, 158, 5, 2, '#a0643c').r(x + 1, 160, 1, 3, '#a0643c').r(x + 3, 160, 1, 3, '#a0643c').r(x + 2, 158, 1, 1, IVORY)
set.r(41, 156, 7, 7, '#a9c4dc').r(41, 155, 7, 1, IVORY).r(42, 150, 1, 6, RED).r(44, 149, 1, 7, IVORY).r(46, 151, 1, 5, RED).r(43, 150, 1, 1, RED).r(45, 149, 1, 1, IVORY)
// cocoa: a copper urn, cups, and a sign
set.r(64, 149, 10, 14, '#c08552').r(64, 149, 2, 14, '#dba873').r(72, 149, 2, 14, '#8f5c38').r(66, 146, 6, 3, '#8f5c38').r(68, 145, 2, 1, AMB).r(74, 157, 2, 2, AMB); for (const x of [94, 99]) set.r(x, 159, 4, 4, IVORY).r(x + 3, 159, 1, 4, BONE)
set.r(68, 170, 30, 11, IVORY).r(95, 170, 3, 11, BONE); { const F = { C: [7, 4, 4, 4, 7], O: [7, 5, 5, 5, 7], A: [7, 5, 7, 5, 5] }; let q = 71; for (const ch of 'COCOA') { F[ch].forEach((v, j) => { for (let i = 0; i < 3; i++) if (v >> (2 - i) & 1) set.r(q + i, 173 + j, 1, 1, WOODD) }); q += 5 } }
set.r(14, 170, 27, 11, IVORY).r(38, 170, 3, 11, BONE); for (const x of [18, 25, 32]) set.r(x, 173, 2, 2, RED).r(x + 3, 173, 2, 2, RED).r(x, 174, 5, 2, RED).r(x + 1, 176, 3, 1, RED).r(x + 2, 177, 1, 1, RED)
// the sellers stand behind the counters: body down to the counter only
const seller = (x, y, hat, c, d) => { set.r(x, y, 16, 163 - y, CLAY).r(x, y + 8, 16, 163 - y - 8, IVORY).r(x + 13, y + 8, 3, 163 - y - 8, BONE); hat(set, x, y, c, d); eyes(set, x, y) }
seller(24, 150, santa, RED, REDD); seller(78, 150, beanie, BLUE, BLUED)
for (const [x, w] of [[6, 46], [60, 46]]) set.r(x + 2, 163, w - 2, 0, WOOD)
// ---- the queue for cocoa, and one with a gingerbread heart
{ const x = 112, y = 180; shadow(x - 2, 196, 21); mascot(who, x, y); beanie(who, x, y, RED, REDD); eyes(who, x, y); who.r(x, y + 5, 16, 2, AMB).r(x + 11, y + 7, 3, 4, AMBD).r(x - 3, y + 6, 3, 3, CLAY) }
{ const x = 86, y = 190; shadow(x - 2, 206, 21); mascot(who, x, y); santa(who, x, y); eyes(who, x, y); who.r(x - 3, y + 5, 3, 3, CLAY).r(x - 8, y + 1, 5, 6, IVORY).r(x - 5, y + 1, 2, 6, BONE).r(x - 9, y + 3, 1, 3, BONE).r(x + 16, y + 6, 3, 3, CLAY) }
{ const x = 22, y = 192; shadow(x - 2, 208, 26); mascot(who, x, y); beanie(who, x, y, PINE, PINED); eyes(who, x, y); who.r(x + 16, y + 5, 3, 3, CLAY).r(x + 18, y + 2, 3, 4, '#a0643c').r(x + 22, y + 2, 3, 4, '#a0643c').r(x + 18, y + 3, 7, 4, '#a0643c').r(x + 19, y + 7, 5, 1, '#a0643c').r(x + 20, y + 8, 3, 1, '#a0643c').r(x + 20, y + 4, 3, 1, IVORY).r(x - 3, y + 6, 3, 3, CLAY) }
// a sled left by a stall
shadow(47, 210, 26); set.r(48, 202, 22, 2, WOOD).r(48, 203, 22, 1, WOODD).r(50, 204, 2, 4, WOODD).r(65, 204, 2, 4, WOODD).r(47, 208, 25, 1, RED).r(71, 205, 2, 3, RED).r(54, 197, 9, 5, PINE).r(58, 197, 1, 5, AMB).r(57, 196, 3, 1, AMB)

// ---- lamps
for (const x of [136, 244]) { shadow(x - 3, 190, 9); set.r(x, 148, 3, 42, IRON).r(x - 2, 186, 7, 4, IRON).r(x - 3, 134, 9, 14, IRON).r(x - 1, 136, 5, 10, AMB).r(x - 2, 132, 7, 2, IRON).r(x - 1, 131, 5, 1, SN).r(x - 4, 152, 11, 1, IRON).r(x - 5, 153, 3, 4, PINE).r(x + 5, 153, 3, 4, PINE).r(x, 150, 3, 3, RED) }

// ---- the tree
{ const cx = 368, base = 186; shadow(cx - 16, 190, 34); set.r(cx - 4, base - 4, 8, 8, WOOD).r(cx + 1, base - 4, 3, 8, WOODD).r(cx - 8, base, 16, 4, RED).r(cx + 4, base, 4, 4, REDD)
  for (let i = 0; i < 9; i++) { const y = base - 8 - i * 10, hw = 27 - i * 3; for (let j = 0; j < 3; j++) { const q = hw - (2 - j) * 2, yy = y - 6 + j * 4; if (q < 1) continue; set.r(cx - q, yy, q * 2, 4, PINE).r(cx + (q >> 1), yy, q - (q >> 1), 4, PINED) } set.r(cx - hw + 2, y + 5, hw * 2 - 5, 1, '#2f5340')
    for (let k = -hw + 2; k < hw - 2; k++) set.r(cx + k, y - 2 + Math.round((k + hw) * .1), 1, 1, i % 2 ? AMB : IVORY)
    for (let k = -hw + 5, m = 0; k < hw - 4; k += 9, m++) { const c = [RED, AMB, BLUE, CLAY][(i + m) % 4]; set.r(cx + k, y + 1 + (m % 2), 3, 3, c).r(cx + k, y + 1 + (m % 2), 1, 1, IVORY) } }
  set.r(cx - 1, 87, 2, 10, AMB).r(cx - 4, 90, 8, 3, AMB).r(cx - 3, 93, 2, 3, AMB).r(cx + 1, 93, 2, 3, AMBD).r(cx + 2, 90, 2, 3, AMBD) }

// ---- the carousel; the horses and riders come from the shader
const FLOOR = 178
{ const cx = 306, w = 70, x = cx - 35; shadow(x - 2, 189, w + 5)
  set.r(x, FLOOR, w, 6, RED).r(x, FLOOR, w, 1, '#e07a6c').r(x + w - 8, FLOOR + 1, 8, 5, REDD).r(x + 2, FLOOR + 6, w - 4, 4, GOLD).r(x + w - 10, FLOOR + 6, 8, 4, '#a88036'); for (let i = 4; i < w - 4; i += 8) set.r(x + i, FLOOR + 2, 2, 2, AMB)
  // the drum in the middle, with mirrors
  set.r(cx - 10, 136, 20, 42, '#e6dcc3').r(cx + 5, 136, 5, 42, '#c4b797').r(cx - 7, 142, 5, 12, '#8fb1cd').r(cx + 1, 142, 4, 12, '#7b9fc0').r(cx - 7, 160, 5, 12, '#8fb1cd').r(cx + 1, 160, 4, 12, '#7b9fc0').r(cx - 10, 156, 20, 2, GOLD)
  // the canopy
  for (let j = 0; j < 7; j++) { const q = 35 - j * 5, y = 126 - j * 4; for (let i = -q; i < q; i++) { const k = Math.floor((i / q + 1) * 5) % 2; set.r(cx + i, y, 1, 4, k ? IVORY : i > q * .5 ? REDD : RED) } }
  for (let i = -37; i < 37; i++) { const k = Math.floor((i + 37) / 6) % 2; set.r(cx + i, 130, 1, (i + 37) % 6 === 0 || (i + 37) % 6 === 5 ? 4 : 6, k ? GOLD : i > 20 ? REDD : RED) } set.r(cx - 37, 129, 74, 1, SN).r(cx - 14, 113, 8, 1, SN).r(cx - 24, 121, 8, 1, SN).r(cx + 12, 117, 7, 1, SND)
  set.r(cx - 1, 90, 2, 12, GOLD).r(cx + 1, 90, 10, 5, CLAY).r(cx + 8, 92, 3, 3, SHADE).r(cx - 1, 89, 2, 1, AMB) }
// ---- three carol singers
{ shadow(270, 211, 62); for (const [x, y, hat, c, d] of [[272, 195, beanie, BLUE, BLUED], [294, 195, santa, RED, REDD], [316, 195, beanie, AMB, AMBD]]) { mascot(who, x, y); hat(who, x, y, c, d); eyes(who, x, y); who.r(x, y + 9, 16, 3, c).r(x + 12, y + 9, 4, 3, d); who.r(x + 4, y + 9, 8, 6, IVORY).r(x + 8, y + 9, 1, 6, BONE).r(x + 2, y + 10, 2, 3, CLAY).r(x + 12, y + 10, 2, 3, CLAY).r(x + 5, y + 11, 2, 1, INK).r(x + 10, y + 12, 1, 1, INK) } }
// ---- one hangs a parcel under the tree
{ const x = 350, y = 194; shadow(x - 2, 210, 28); mascot(who, x, y); beanie(who, x, y, PINE, PINED); eyes(who, x, y); who.r(x + 16, y + 4, 3, 3, CLAY); set.r(x + 18, y + 3, 11, 9, BLUE).r(x + 26, y + 3, 3, 9, BLUED).r(x + 22, y + 3, 2, 9, IVORY).r(x + 20, y + 1, 2, 2, IVORY).r(x + 24, y + 1, 2, 2, IVORY)
  set.r(338, 183, 10, 9, AMB).r(345, 183, 3, 9, AMBD).r(342, 183, 2, 9, RED).r(340, 181, 2, 2, RED).r(344, 181, 2, 2, RED); shadow(337, 192, 12) }

// ---- a rider on a wooden horse, 24 by 34, its pole through the middle
const rider = (coat, coatd, c, d, mane) => { const l = new L(24, 34); l.r(11, 0, 1, 34, GOLD).r(5, 9, 11, 7, CLAY).r(6, 11, 1, 1, INK).r(13, 11, 1, 1, INK).r(4, 8, 13, 1, IVORY).r(5, 6, 11, 2, c).r(13, 6, 3, 2, d).r(9, 4, 3, 2, IVORY).r(5, 16, 2, 3, CLAY).r(13, 16, 2, 3, CLAY)
  l.r(3, 17, 15, 6, coat).r(3, 22, 15, 1, coatd).r(16, 11, 4, 8, coat).r(18, 11, 5, 4, coat).r(20, 12, 1, 1, INK).r(15, 10, 2, 7, mane).r(1, 17, 2, 6, mane).r(4, 23, 2, 5, coat).r(7, 23, 2, 4, coatd).r(13, 23, 2, 4, coatd).r(16, 23, 2, 5, coat).r(8, 16, 5, 3, c).r(8, 19, 5, 1, AMB).r(17, 14, 1, 1, AMB); return l }

const glow = [[137, 141, 24], [245, 141, 24]].map(([x, y, r]) => { let d = ''; for (let j = -r; j < r; j += 2) { const h = Math.round(Math.sqrt(r * r - j * j)); d += `M${x - h} ${y + j - .5}h${h * 2}v2h-${h * 2}z` } return `<path stroke='none' fill='#f0c674' opacity='.1' d='${d}'/>` }).join('')
const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 270' preserveAspectRatio='xMaxYMax slice'><rect width='480' height='270' fill='#141a38'/><g transform='translate(0 .5)' stroke-width='1' fill='none' shape-rendering='crispEdges'>`
  + big(bg.svg() + glow + set.svg() + who.svg())
  + '</g></svg>'
write('christmas/market', svg, [['WHITE', rider(IVORY, BONE, RED, REDD, GOLD)], ['BROWN', rider('#a0705a', WOODD, BLUE, BLUED, IVORY)]],
  `const DARK = table([${DARK.map(q => `[${q.join(', ')}]`).join(', ')}])\n`)
