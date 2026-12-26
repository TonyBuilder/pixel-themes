// Draws the North Pole. Run from the mod's folder:
//   node tools/christmas/pole.mjs [preview.svg]
// It writes the still ice, and the moving sprites into magic.ts beside it.
// The chat covers the middle: the igloo stands left of x 110, the fishing right of x 264.
// The style is the mascot's: big flat blocks, one color and one darker side, no dithering.
import { AMB, AMBD, BONE, CLAY, H, INK, IVORY, L, PINE, PINED, RED, REDD, SHADE, SN, SND, W, WOOD, WOODD, beanie, big, eyes, mascot, random, santa, write } from '../art.mjs'
const rnd = random(31)
const BLUE = '#6f94b5', BLUED = '#547491', IRON = '#3a4358', IROND = '#2a3143', NAVY = '#232a3b', ICE = '#a9c4dc'

// ---- a polar night
const sky = new L()
;[[0, '#0d1430'], [38, '#101b3c'], [72, '#142649'], [100, '#1a3355'], [122, '#214260']].forEach(([y, c]) => sky.r(0, y, W, H - y, c))
for (let i = 0; i < 90; i++) { const x = rnd() * W | 0, y = 3 + (rnd() * 108 | 0); sky.r(x, y, 1, 1, i % 5 ? '#4d6390' : '#a8bbdc') }
for (const [x, y] of [[26, 28], [150, 22], [238, 60], [352, 26]]) sky.r(x, y - 1, 1, 3, '#c9d7ee').r(x - 1, y, 3, 1, '#c9d7ee')
// the northern lights at rest: curtains in flat steps, their folds four cells wide
const fold = (x, k) => (k ? 66 : 48) + 9 * Math.sin(x / 34 + k * 2) + 5 * Math.sin(x / 13 + k)
const curtain = k => [0, 1, 2, 3].map(s => { let d = ''; for (let x = 0; x < W; x += 4) { const tall = (k ? 26 : 34) + 8 * Math.sin(x / 9 + k * 3), h = Math.round(tall / 4); d += `M${x} ${Math.round(fold(x, k)) - (s + 1) * h - .5}h4v${h}h-4z` } return `<path stroke='none' fill='${['#7fe3b4', '#4fc79f', '#3f8fae', '#6a5fb0'][s]}' opacity='${[.34, .26, .2, .14][s]}' d='${d}'/>` }).join('')

// ---- icebergs on the horizon, and the sea
const bg = new L()
const berg = (x, y, tops, c, d, e) => { tops.forEach((h, i) => { bg.r(x + i * 4, y - h, 4, h, i > tops.length * .55 ? d : c).r(x + i * 4, y - h, 4, 1, e) }) }
berg(-6, 126, [16, 22, 28, 30, 26, 20, 22, 16, 10, 6], '#6f93b4', '#547799', '#c2d8ee')
berg(92, 126, [6, 10, 14, 13, 9, 5], '#547799', '#46688a', '#a9c4dc'); berg(150, 126, [8, 16, 26, 34, 38, 34, 30, 22, 24, 16, 8], '#6f93b4', '#547799', '#c2d8ee')
berg(222, 126, [5, 9, 12, 8, 4], '#547799', '#46688a', '#a9c4dc'); berg(290, 126, [8, 12, 20, 24, 22, 14, 8], '#547799', '#46688a', '#a9c4dc'); berg(340, 126, [10, 20, 30, 36, 40, 38, 30, 32, 24, 18, 12], '#6f93b4', '#547799', '#c2d8ee')
bg.r(0, 126, W, 34, '#17344f').r(0, 126, W, 1, '#3b6a86').r(0, 138, W, 22, '#143049')
for (let i = 0; i < 70; i++) { const y = 128 + (rnd() * 28 | 0), x = rnd() * W | 0; bg.r(x, y, 4 + (rnd() * 8 | 0), 1, i % 3 ? '#1f4763' : '#2f7a80') }
for (const [x, y, w] of [[120, 134, 18], [206, 142, 24], [268, 132, 14], [152, 150, 30]]) bg.r(x, y, w, 2, SN).r(x + 2, y + 2, w - 3, 2, '#7fa3c2').r(x + w - 5, y, 5, 2, SND)
// a seal on the floe
bg.r(214, 137, 12, 5, IRON).r(222, 133, 5, 5, IRON).r(212, 136, 3, 2, IRON).r(225, 134, 1, 1, INK).r(216, 141, 9, 1, IROND).r(227, 135, 1, 1, BONE)

// ---- the ice we stand on
const edge = x => 156 + Math.round(2 * Math.sin(x / 21) + 2 * Math.sin(x / 9)) + (x > 118 && x < 262 ? 6 : 0)
for (let x = 0; x < W; x += 4) { const y = edge(x); bg.r(x, y, 4, H - y, '#b4c8e0').r(x, y, 4, 2, SN).r(x, y + 2, 4, 2, '#d3e1f1').r(x, 182, 4, 40, '#a3b9d5').r(x, 201, 4, 40, '#93abca') }
for (let x = 0; x < W; x += 4) bg.r(x, edge(x) - 3, 4, 3, '#6d94b6')
for (let i = 0; i < 40; i++) { const y = 166 + (rnd() * 48 | 0), x = rnd() * W | 0; bg.r(x, y, 5 + (rnd() * 9 | 0), 1, i % 2 ? '#dbe7f4' : '#8aa4c5') }
for (const [x, y] of [[130, 178], [196, 192], [236, 174], [150, 206]]) bg.r(x, y, 7, 1, '#7d9abf').r(x + 6, y + 1, 5, 1, '#7d9abf').r(x + 10, y + 2, 8, 1, '#7d9abf').r(x + 13, y + 3, 1, 3, '#7d9abf')
const shadow = (x, y, w) => bg.r(x, y, w, 1, '#7690b5')

const set = new L(), who = new L()
// ---- the igloo
{ const cx = 36, base = 180; shadow(cx - 36, base, 82)
  for (let j = 0; j < 42; j++) { const h = Math.round(34 * Math.sqrt(1 - ((41 - j) / 42) ** 2)), y = base - 42 + j; set.r(cx - h, y, h * 2, 1, SN).r(cx + Math.round(h * .45), y, h - Math.round(h * .45), 1, SND); if (j % 7 === 6) set.r(cx - h, y, h * 2, 1, ICE); else { const k = Math.floor(j / 7); for (let x = cx - 40 + (k % 2) * 7; x < cx + 40; x += 14) if (x > cx - h + 1 && x < cx + h - 1) set.r(x, y, 1, 1, ICE) } }
  // the way in
  set.r(56, base - 26, 24, 26, SN).r(58, base - 28, 20, 2, SN).r(61, base - 29, 14, 1, SN).r(76, base - 26, 4, 26, SND).r(56, base - 26, 1, 26, ICE).r(56, base - 15, 24, 1, ICE).r(66, base - 28, 1, 5, ICE)
  set.r(60, base - 21, 16, 21, '#5a3420').r(62, base - 23, 12, 2, '#5a3420').r(62, base - 19, 14, 19, '#8a5530').r(60, base - 3, 16, 3, '#d9a45e')
  // a window of ice, a flag, and lights along the edge
  set.r(18, base - 26, 11, 9, ICE).r(19, base - 25, 9, 7, AMB).r(23, base - 25, 1, 7, ICE).r(19, base - 22, 9, 1, ICE)
  set.r(36, base - 58, 1, 17, WOODD).r(37, base - 58, 10, 6, RED).r(44, base - 58, 3, 6, REDD).r(39, base - 56, 4, 2, IVORY)
  for (const [x, y, c] of [[57, -24, RED], [61, -27, AMB], [67, -28, PINE], [73, -27, BLUE], [77, -24, CLAY]]) set.r(x, base + y, 2, 2, c)
  // someone comes out
  const x = 60, y = base - 16; set.r(x, y, 16, 12, CLAY); for (const q of [0, 4, 10, 14]) set.r(x + q, y + 12, 2, 4, CLAY); beanie(set, x, y, BLUE, BLUED); eyes(set, x, y); set.r(x, y + 5, 16, 2, IVORY).r(x + 11, y + 7, 3, 3, BONE) }
// ---- the pole itself
{ const x = 94, y = 186; shadow(x - 5, y, 15); for (let j = 0; j < 58; j++) for (let i = 0; i < 5; i++) set.r(x + i, y - 1 - j, 1, 1, Math.floor((j + i) / 5) % 2 ? (i > 3 ? BONE : IVORY) : (i > 3 ? REDD : RED)); set.r(x - 4, y - 3, 13, 4, SN).r(x - 2, y - 5, 9, 2, SN).r(x + 5, y - 3, 4, 4, SND)
  set.r(x - 2, y - 67, 9, 9, AMB).r(x - 1, y - 68, 7, 11, AMB).r(x + 4, y - 66, 3, 7, AMBD).r(x, y - 66, 2, 2, IVORY)
  set.r(x - 13, y - 48, 31, 11, WOOD).r(x + 15, y - 48, 3, 11, WOODD).r(x - 13, y - 49, 31, 1, SN); const F = { N: [9, 13, 11, 9, 9], P: [7, 5, 7, 4, 4], O: [7, 5, 5, 5, 7], L: [4, 4, 4, 4, 7], E: [7, 4, 6, 4, 7] }; let q = x - 11; for (const ch of 'N POLE') { if (ch !== ' ') { F[ch].forEach((v, j) => { const w = ch === 'N' ? 4 : 3; for (let i = 0; i < w; i++) if (v >> (w - 1 - i) & 1) set.r(q + i, y - 45 + j, 1, 1, IVORY) }); q += ch === 'N' ? 6 : 5 } else q += 1 } }
// ---- penguins
const penguin = (l, x, y, hat) => { l.r(x + 1, y, 8, 14, NAVY).r(x, y + 4, 10, 8, NAVY).r(x + 3, y + 5, 5, 8, IVORY).r(x + 3, y + 2, 5, 2, IVORY).r(x + 3, y + 2, 1, 1, INK).r(x + 7, y + 2, 1, 1, INK).r(x + 4, y + 4, 3, 1, AMB).r(x + 1, y + 14, 3, 1, AMB).r(x + 6, y + 14, 3, 1, AMB); if (hat) l.r(x, y - 1, 10, 1, IVORY).r(x + 1, y - 3, 8, 2, hat).r(x + 4, y - 5, 2, 2, IVORY); return l }
// ---- one feeds them
{ const x = 6, y = 190; shadow(x - 2, 206, 22); mascot(who, x, y); santa(who, x, y); eyes(who, x, y); who.r(x + 16, y + 3, 4, 3, CLAY).r(x + 19, y - 1, 7, 3, BLUE).r(x + 18, y - 2, 1, 5, BLUED).r(x + 24, y - 1, 1, 1, INK).r(x + 20, y + 1, 5, 1, BONE) }
for (const [x, y, c] of [[38, 193, null], [52, 195, RED], [66, 192, null]]) { shadow(x - 1, y + 15, 12); penguin(who, x, y, c) }
set.r(86, 200, 10, 9, IRON).r(93, 200, 3, 9, IROND).r(85, 199, 12, 2, '#6a7690').r(88, 196, 5, 3, BLUE).r(92, 195, 2, 4, BLUED).r(87, 197, 1, 1, INK); shadow(85, 209, 13)

// ---- one looks at the lights through a telescope
{ const x = 260, y = 160; shadow(x - 2, 176, 34); mascot(who, x, y); beanie(who, x, y, AMB, AMBD); eyes(who, x, y); who.r(x + 16, y + 3, 3, 3, CLAY)
  for (let i = 0; i < 16; i++) set.r(x + 17 + i, y + 2 - Math.floor(i * .7), 2, 4, i > 11 ? AMB : i > 7 ? '#c08552' : '#8f5c38'); for (let i = 0; i < 14; i++) set.r(x + 24 - (i >> 2), y + 3 + i, 1, 1, WOODD).r(x + 25 + (i >> 2), y + 3 + i, 1, 1, WOODD).r(x + 24, y + 3 + i, 1, 1, WOOD) }
// ---- a small tree, and a bear asleep against it
{ const cx = 366, base = 172; shadow(cx - 14, base + 2, 30); set.r(cx - 2, base - 3, 5, 5, WOODD)
  for (let i = 0; i < 5; i++) { const y = base - 10 - i * 8, hw = 15 - i * 3; for (let j = 0; j < 2; j++) { const q = hw - (1 - j) * 2; set.r(cx - q, y + j * 4, q * 2, 4, '#4a7a66').r(cx + (q >> 1), y + j * 4, q - (q >> 1), 4, '#38604f') } set.r(cx - hw, y + 4, hw, 1, SN).r(cx - hw + 3, y, 4, 1, SN)
    for (let k = -hw + 3, m = 0; k < hw - 3; k += 7, m++) set.r(cx + k, y + 5, 2, 2, [RED, AMB, CLAY, IVORY][(i + m) % 4]) }
  set.r(cx - 1, base - 50, 2, 10, AMB).r(cx - 4, base - 47, 8, 3, AMB).r(cx + 2, base - 47, 2, 3, AMBD) }
{ const x = 326, y = 158; shadow(x - 2, 178, 46)
  set.r(x + 12, y + 1, 30, 18, IVORY).r(x + 16, y - 2, 22, 3, IVORY).r(x + 42, y + 5, 3, 13, IVORY).r(x + 34, y + 2, 8, 17, BONE).r(x + 42, y + 6, 3, 12, BONE).r(x + 45, y + 9, 2, 3, BONE).r(x + 10, y + 16, 12, 4, IVORY).r(x + 32, y + 16, 12, 4, BONE)
  set.r(x + 1, y + 5, 14, 12, IVORY).r(x - 2, y + 10, 6, 6, IVORY).r(x - 3, y + 10, 2, 3, INK).r(x + 5, y + 9, 3, 1, INK).r(x + 11, y + 9, 2, 1, INK).r(x + 12, y + 4, 4, 4, BONE).r(x + 13, y + 5, 2, 2, '#d8a08c')
  set.r(x + 1, y + 4, 12, 2, IVORY).r(x + 2, y + 2, 10, 2, RED).r(x + 4, y, 7, 2, RED).r(x + 8, y - 2, 6, 2, RED).r(x + 10, y + 2, 2, 2, REDD).r(x + 14, y - 2, 3, 3, IVORY) }
// ---- one fishes through the ice
{ const x = 290, y = 182; shadow(x - 3, 203, 24); set.r(x, y + 12, 16, 9, ICE).r(x, y + 12, 16, 1, SN).r(x + 12, y + 13, 4, 8, '#7fa3c2')
  who.r(x, y, 16, 12, CLAY); for (const q of [0, 4, 10, 14]) who.r(x + q, y + 12, 2, 3, CLAY); beanie(who, x, y, RED, REDD); eyes(who, x, y); who.r(x, y + 5, 16, 2, PINE).r(x + 2, y + 7, 3, 4, PINED).r(x + 16, y + 4, 4, 3, CLAY)
  for (let i = 0; i < 22; i++) who.r(x + 18 + i, y + 4 - Math.floor(i * .25), 1, 1, i > 14 ? AMBD : WOODD)
  bg.r(320, 195, 22, 9, '#7d9abf').r(318, 197, 26, 5, '#7d9abf').r(322, 196, 18, 7, '#143049').r(320, 198, 22, 3, '#143049').r(322, 196, 18, 1, '#0f2539')
  // the catch
  set.r(349, 195, 11, 10, WOOD).r(357, 195, 3, 10, WOODD).r(348, 197, 13, 1, IRON).r(348, 202, 13, 1, IRON).r(351, 191, 3, 5, BLUE).r(350, 190, 5, 2, BLUED).r(355, 192, 2, 4, '#c08552').r(354, 191, 4, 2, '#8f5c38'); shadow(347, 205, 15) }
penguin(who, 368, 192, PINE); shadow(367, 207, 12)

// ---- what moves
const kayak = new L(48, 26)
{ const l = kayak; l.r(16, 9, 16, 10, CLAY); beanie(l, 16, 9, PINE, PINED); eyes(l, 16, 9); l.r(16, 14, 16, 2, AMB); l.r(4, 19, 40, 5, RED).r(1, 19, 4, 3, RED).r(43, 19, 4, 3, REDD).r(34, 20, 10, 4, REDD).r(8, 24, 32, 1, REDD).r(4, 19, 40, 1, IVORY) }
const slider = new L(24, 12)
{ const l = slider; l.r(3, 3, 15, 6, NAVY).r(4, 8, 14, 2, IVORY).r(16, 1, 6, 7, NAVY).r(18, 3, 3, 3, IVORY).r(20, 3, 1, 1, INK).r(22, 5, 2, 1, AMB).r(0, 5, 3, 2, AMB).r(1, 7, 2, 2, AMB).r(8, 2, 6, 2, IROND).r(15, 0, 7, 1, RED).r(17, 7, 5, 2, RED) }
const fish = new L(16, 8); fish.r(4, 1, 8, 5, BLUE).r(3, 2, 10, 3, BLUE).r(5, 5, 6, 1, BONE).r(1, 0, 2, 2, BLUED).r(1, 5, 2, 2, BLUED).r(2, 2, 2, 3, BLUED).r(10, 2, 1, 1, INK).r(6, 0, 4, 1, BLUED)

const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 270' preserveAspectRatio='xMaxYMax slice'><rect width='480' height='270' fill='#0d1430'/><g transform='translate(0 .5)' stroke-width='1' fill='none' shape-rendering='crispEdges'>`
  + big(sky.svg() + curtain(1) + curtain(0) + bg.svg() + set.svg() + who.svg())
  + '</g></svg>'
write('christmas/pole', svg, [['KAYAK', kayak], ['SLIDER', slider], ['FISH', fish]])
