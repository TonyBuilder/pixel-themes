// Draws the ski slope. Run from the mod's folder:
//   node tools/christmas/slopes.mjs [preview.svg]
// It writes the still mountain, and the skiers' and the chairlift's sprites into magic.ts beside it.
// The chat covers the middle, so the lodge stands left of x 110 and the landing right of x 272.
// The style is the mascot's: big flat blocks, one color and one darker side, no dithering.
import { AMB, AMBD, BONE, CLAY, H, INK, IVORY, L, PINE, PINED, RED, REDD, SHADE, SN, W, WOOD, WOODD, big, random, write } from '../art.mjs'
const rnd = random(5)
const BLUE = '#6f94b5', BLUED = '#547491', STEEL = '#3a3c52', STEELL = '#565a76'

// ---- dusk, in flat bands, with a moon and the first stars
const sky = new L()
;[[0, '#1a1e34'], [44, '#222842'], [68, '#2e3252'], [88, '#423d61'], [104, '#5f4a6b'], [118, '#855a6f'], [130, '#ad6d6b'], [142, '#cf8a70']].forEach(([y, c]) => sky.r(0, y, W, H - y, c))
for (let i = 0; i < 46; i++) { const x = rnd() * W | 0, y = 14 + (rnd() * 56 | 0); sky.r(x, y, 1, 1, y < 44 ? '#8a90b4' : '#5f6690') }
;[[3, 7], [1, 11], [0, 13], [0, 13], [1, 11], [3, 7]].forEach(([x, w], j) => sky.r(318 + x, 26 + j * 2, w, 2, IVORY).r(318 + x + w - 3, 26 + j * 2, 3, 2, BONE)); sky.r(321, 30, 3, 2, BONE).r(325, 34, 2, 2, BONE)
for (const [x, y, w] of [[20, 74, 40], [28, 71, 20], [150, 48, 46], [160, 45, 20], [232, 84, 40], [342, 92, 36], [350, 89, 16]]) sky.r(x, y, w, 3, y < 60 ? '#2a3050' : '#4a4468')

// ---- mountains: the last sun on their left, dusk on their right
const bg = new L()
const peak = (cx, top) => { for (let y = top; y < 186; y += 3) { const h = Math.round((y - top) * 1.1) + 2, j = (y - top) / 3; bg.r(cx - h, y, h * 2, 3, '#57506f').r(cx + 1, y, h - 1, 3, '#474262')
  if (j < 6) bg.r(cx - h, y, h + 1, 3, '#e8b39c').r(cx + 1, y, h - 1, 3, '#94759a')
  else if (j < 11) { const q = 11 - j, e = q * 2 + 2; bg.r(cx - h, y, e, 3, '#e8b39c').r(cx - 9 + (j - 6) * 2, y, q, 3, '#e8b39c').r(cx + 5, y, q, 3, '#94759a').r(cx + h - e, y, e, 3, '#94759a') } } }
peak(148, 74); peak(258, 88); peak(26, 60); peak(196, 60); peak(84, 82); peak(372, 82); peak(318, 96); peak(286, 112)

// ---- the run: down from the left, over the ramp, and out past the judges
const LIP = 246
const ground = x => x <= 216 ? 104 + x * .25 : x <= LIP ? 158 - (x - 216) * 8 / 30 : x < 320 ? 172 + (x - 248) * .25 : 190
const pine = (l, cx, base, n, c, d, snow) => { for (let i = 0; i < n; i++) { const y = base - 2 - (n - i) * 5; [[1 + i, 2], [3 + i, 3]].forEach(([hw, h], k) => { const yy = y + k * 2; l.r(cx - hw, yy, hw * 2, h, c).r(cx + hw - Math.max(1, hw >> 1), yy, Math.max(1, hw >> 1), h, d) }); if (snow) l.r(cx - 3 - i, y + 4, 2 + i, 1, snow).r(cx, y + 2, 2, 1, snow) } l.r(cx - 1, base - 2, 2, 4, d) }
// a wooded ridge behind the landing, with a few lights
const ridge = x => 160 + Math.round(3 * Math.sin(x / 17)) + Math.round(Math.max(0, 300 - x) * .06)
for (let x = 244; x < W; x += 4) { const y = ridge(x); bg.r(x, y, 4, H - y, '#6d7599').r(x, y, 4, 1, '#a8a9c8').r(x, y + 1, 4, 2, '#858cb0') }
for (let x = 250; x < W; x += 7 + (rnd() * 5 | 0)) pine(bg, x, ridge(x) + 5 + (rnd() * 4 | 0), 2 + (rnd() * 2 | 0), '#34405a', '#2a344c', '#7780a6')
for (const [x, w] of [[300, 10], [352, 11]]) { const y = ridge(x) + 9; bg.r(x, y - 7, w, 7, '#4a3a4a').r(x, y - 7, 2, 7, '#3a2d3c').r(x - 1, y - 8, w + 2, 1, '#c3cfe6').r(x + 1, y - 9, w - 2, 1, '#c3cfe6').r(x + 3, y - 5, 2, 2, AMB).r(x + w - 3, y - 5, 2, 2, AMB) }

// pylons and the cable, behind the run
const cable = x => 34 + Math.floor(x * .073)
for (const x of [98, 280]) { const y = cable(x), b = Math.floor(ground(x)) + 2; bg.r(x - 1, y + 2, 3, b - y - 2, STEELL).r(x + 1, y + 2, 1, b - y - 2, STEEL).r(x - 6, y + 2, 13, 2, STEEL).r(x - 6, y + 1, 3, 2, STEELL).r(x + 4, y + 1, 3, 2, STEELL); for (let k = y + 12; k < b - 6; k += 8) bg.r(x - 1, k, 3, 1, STEEL) }
for (let x = 0; x < W; x++) bg.r(x, cable(x), 1, 1, '#11131f')

// the snow of the run, in bands under its edge
const SNOW = [[1, '#eef3fb'], [2, '#cfd9ee'], [5, '#b3c0dd'], [10, '#a0aece']], DEEP = '#8f9ec1'
for (let x = 0; x < W; x++) { let y = Math.floor(ground(x)); bg.r(x, y, 1, H - y, DEEP); for (const [n, c] of SNOW) { bg.r(x, y, 1, n, c); y += n } }
// the ramp is built of packed blocks, and its end drops straight down
for (let x = 224; x <= LIP; x++) { const y = Math.floor(ground(x)); bg.r(x, y + 3, 1, 190 - y, '#a9b8d8') }
for (let y = 156, k = 0; y < 186; y += 5, k++) { bg.r(226, y + 4, LIP - 225, 1, '#8c9bc0'); for (let x = 230 + (k % 2) * 5; x < LIP; x += 10) bg.r(x, y, 1, 4, '#8c9bc0') }
bg.r(LIP - 1, 153, 2, 22, '#7685ac'); for (let i = 0; i < 4; i++) bg.r(LIP - 7 + i * 2, 150 + (i < 2 ? 1 : 0), 2, 1, i % 2 ? RED : IVORY)
// tracks, drifts and gates
for (let i = 0; i < 30; i++) { const x = rnd() * 214 | 0, y = Math.floor(ground(x)) + 14 + (rnd() * 40 | 0); for (let k = 0; k < 3; k++) bg.r(x + k * 4, y + k, 4, 1, i % 3 ? '#b3c0dd' : '#7e8db3') }
const gates = new L()
for (const [x, c, d] of [[16, RED, REDD], [48, BLUE, BLUED], [80, RED, REDD], [186, BLUE, BLUED]]) { const y = Math.floor(ground(x)); gates.r(x, y - 17, 1, 18, IVORY).r(x + 1, y - 17, 7, 5, c).r(x + 6, y - 17, 2, 5, d).r(x + 1, y - 13, 7, 1, d) }
// woods on the hillside between the run and the lodge
for (const [x, y, n] of [[66, 150, 3], [104, 156, 3], [86, 158, 4], [74, 168, 4], [98, 176, 4], [112, 178, 4], [128, 170, 3], [142, 180, 4], [160, 176, 3], [178, 184, 4], [204, 184, 3]]) pine(bg, x, y, n, '#3f6156', '#2f4a45', '#cfd9ee')

// ---- near ground
const front = x => 186 + Math.round(3 * Math.sin(x / 30) + Math.max(0, x - 90) * .045)
for (let x = 0; x < W; x += 4) { const y = front(x); bg.r(x, y, 4, H - y, '#a9b6d5').r(x, y, 4, 1, '#eef3fb').r(x, y + 1, 4, 2, '#cfd9ee').r(x, y + 13, 4, H, '#97a5c8').r(x, y + 21, 4, H, '#8695ba') }
for (let i = 0; i < 34; i++) { const x = rnd() * W | 0; bg.r(x, front(x) + 5 + (rnd() * 22 | 0), 4 + (rnd() * 6 | 0), 1, i % 3 ? '#cfd9ee' : '#8090b6') }
const shadow = (x, y, w) => bg.r(x, y, w, 1, '#7180a6')

// ---- the lodge: stone below, planks above, a roof deep in snow
{ const x = 4, y = 191, w = 50
  shadow(x - 2, y, w + 5)
  bg.r(x + 38, 122, 7, 26, '#7b7480').r(x + 43, 122, 2, 26, '#5f5966').r(x + 38, 127, 5, 1, '#5f5966').r(x + 40, 133, 5, 1, '#5f5966').r(x + 37, 120, 9, 2, SN).r(x + 43, 120, 3, 2, '#c2d8ee')
  bg.r(x, y - 38, w, 38, WOOD).r(x + w - 4, y - 38, 4, 38, WOODD); for (let j = 4; j < 38; j += 4) bg.r(x, y - j, w, 1, WOODD)
  bg.r(x, y - 9, w, 9, '#7b7480').r(x, y - 9, w, 1, '#948c98').r(x + w - 4, y - 8, 4, 8, '#5f5966'); for (const [a, b] of [[7, 5], [16, 2], [38, 5], [44, 2], [3, 2]]) bg.r(x + a, y - b, 5, 1, '#5f5966')
  const tiers = [[-4, 58], [0, 50], [5, 40], [10, 30], [15, 20], [20, 10]]
  tiers.forEach(([a, q], j) => { const t = y - 40 - j * 4; bg.r(x + a, t - 2, q, 4, SN).r(x + a + Math.ceil(q * .7), t - 2, q - Math.ceil(q * .7), 4, '#c2d8ee') })
  for (let j = 1; j < 5; j++) { const [a, q] = tiers[j + 1] ?? [22, 6], t = y - 42 - j * 4; bg.r(x + a - 1, t + 0, q + 2, 4, '#533629').r(x + a, t + 1, q, 3, WOOD); if (j < 4) bg.r(x + a, t + 3, q, 1, WOODD) }
  for (const [a, h] of [[-4, 3], [0, 1], [5, 2], [11, 3], [17, 1], [23, 2], [30, 3], [36, 1], [42, 2], [48, 3], [53, 2]]) bg.r(x + a, y - 38, 1, h, a > 34 ? '#c2d8ee' : SN)
  bg.r(x + 21, y - 57, 8, 8, INK).r(x + 22, y - 56, 6, 6, AMB).r(x + 24, y - 56, 2, 6, INK).r(x + 20, y - 49, 10, 1, SN)
  // a balcony, two windows and the door
  for (const a of [4, 35]) bg.r(x + a, y - 31, 11, 12, INK).r(x + a + 1, y - 30, 9, 10, AMB).r(x + a + 5, y - 30, 1, 10, INK).r(x + a + 1, y - 26, 9, 1, INK).r(x + a - 1, y - 19, 13, 1, SN).r(x + a + 1, y - 30, 2, 4, RED).r(x + a + 8, y - 30, 2, 4, RED).r(x + a - 1, y - 18, 13, 3, WOODD).r(x + a, y - 20, 2, 2, PINE).r(x + a + 4, y - 20, 3, 2, PINE).r(x + a + 9, y - 20, 2, 2, PINE)
  bg.r(x + 18, y - 26, 14, 26, INK).r(x + 19, y - 25, 12, 25, PINE).r(x + 28, y - 25, 3, 25, PINED).r(x + 21, y - 22, 6, 7, AMB).r(x + 24, y - 22, 1, 7, PINED).r(x + 27, y - 12, 1, 2, AMB).r(x + 16, y, 18, 1, '#8695ba').r(x + 15, y + 1, 20, 1, '#97a5c8')
  // skis left in the snow by the wall
  for (const [a, c] of [[56, RED], [59, RED], [63, AMB], [66, AMB]]) bg.r(x + a, y - 20, 2, 23, c).r(x + a + 1, y - 20, 1, 23, c === RED ? REDD : AMBD).r(x + a, y - 21, 1, 1, c).r(x + a, y - 9, 2, 2, INK); bg.r(x + 54, y + 2, 16, 2, SN) }

// ---- a sign with the ways down
bg.r(107, 168, 2, 30, WOODD).r(99, 170, 15, 5, PINE).r(114, 171, 2, 3, PINE).r(101, 172, 9, 1, IVORY).r(102, 177, 15, 5, RED).r(100, 178, 2, 3, RED).r(105, 179, 9, 1, IVORY).r(98, 169, 16, 1, SN)

// ---- mascots: one block of theirs is two cells
const beanie = (l, x, y, c, d) => l.r(x - 1, y - 2, 18, 2, IVORY).r(x, y - 5, 16, 3, c).r(x + 2, y - 7, 12, 2, c).r(x + 12, y - 5, 4, 3, d).r(x + 11, y - 7, 3, 2, d).r(x + 6, y - 10, 4, 3, IVORY).r(x + 9, y - 10, 1, 3, BONE)
const body = (l, x, y, legs = [4, 4, 4, 4]) => { l.r(x, y, 16, 12, CLAY); [0, 4, 10, 14].forEach((q, i) => l.r(x + q, y + 12, 2, legs[i], CLAY)); return l }
const eyes = (l, x, y) => l.r(x + 1, y + 2, 2, 2, INK).r(x + 12, y + 2, 2, 2, INK)
const who = new L()
// one warms up on a bench with cocoa
{ const x = 74, y = 184; bg.r(x - 5, y + 10, 26, 3, WOOD).r(x - 5, y + 12, 26, 1, WOODD).r(x - 3, y + 13, 3, 5, WOODD).r(x + 16, y + 13, 3, 5, WOODD); shadow(x - 5, y + 18, 27)
  who.r(x, y, 16, 12, CLAY); for (const q of [0, 4, 10, 14]) who.r(x + q, y + 12, 2, 5, CLAY)
  beanie(who, x, y, PINE, PINED); eyes(who, x, y); who.r(x, y + 5, 16, 2, RED).r(x + 11, y + 7, 3, 4, REDD).r(x + 16, y + 5, 3, 3, CLAY).r(x + 17, y + 3, 5, 5, IVORY).r(x + 20, y + 3, 2, 5, BONE).r(x + 22, y + 4, 1, 3, BONE).r(x - 3, y + 6, 3, 4, CLAY) }
// one is on skis for the first time, and they have crossed
{ const x = 36, y = 194; shadow(x - 8, y + 18, 32); body(who, x, y); beanie(who, x, y, AMB, AMBD); eyes(who, x, y); who.r(x - 5, y + 1, 5, 4, CLAY).r(x + 16, y - 1, 5, 4, CLAY).r(x + 16, y - 1, 1, 4, SHADE).r(x + 7, y + 6, 3, 2, INK)
  for (let i = 0; i < 28; i++) who.r(x - 6 + i, y + 16 - Math.round(i / 14) + 1, 1, 1, BLUE).r(x - 6 + i, y + 15 + Math.round(i / 14), 1, 1, RED)
  for (let i = 0; i < 14; i++) who.r(x - 6 - (i >> 2), y + 3 + i, 1, 1, STEEL).r(x + 21 + (i >> 2), y + 1 + i, 1, 1, STEEL) }
// three judges and their marks
{ const y = 192; shadow(293, 214, 65)
  ;[[297, BLUE, BLUED], [317, RED, REDD], [337, PINE, PINED]].forEach(([x, c, d], k) => { who.r(x, y, 16, 12, CLAY); eyes(who, x, y); if (k === 1) beanie(who, x, y, c, d); else who.r(x, y - 2, 16, 2, STEEL).r(x - 2, y, 3, 5, c).r(x + 15, y, 3, 5, d); who.r(x, y + 7, 16, 3, c).r(x + 11, y + 7, 5, 3, d) })
  who.r(292, 203, 66, 2, '#a0705a').r(293, 205, 64, 9, WOOD).r(354, 205, 3, 9, WOODD).r(293, 213, 64, 1, WOODD)
  const DIGITS = { 0: [7, 5, 5, 5, 7], 1: [2, 3, 2, 2, 7], 9: [7, 5, 7, 4, 7] }
  ;[[298, '10'], [318, '9'], [338, '10']].forEach(([x, s]) => { who.r(x, 205, 14, 8, IVORY).r(x + 12, 205, 2, 8, BONE); let q = x + (s.length > 1 ? 3 : 5); for (const ch of s) { DIGITS[ch].forEach((row, j) => { for (let i = 0; i < 3; i++) if (row >> i & 1) who.r(q + i, 206 + j + 0, 1, 1, INK) }); q += 4 } }) }
// one went in head first
{ const x = 362, y = 211; shadow(x - 3, y + 3, 24); for (const q of [2, 6, 11, 15]) who.r(x + q, y - 14, 2, 10, CLAY); who.r(x + 1, y - 8, 17, 6, CLAY)
  for (let i = 0; i < 22; i++) who.r(x - 1 + i, y - 15 - Math.round(i / 5), 1, 2, i < 18 ? AMB : AMBD).r(x - 2 + i, y - 19 + Math.round(i / 5), 1, 2, i < 18 ? BLUE : BLUED)
  who.r(x - 3, y - 2, 24, 5, SN).r(x - 1, y - 5, 19, 3, SN).r(x + 2, y - 6, 11, 1, SN).r(x + 15, y - 4, 4, 7, '#c2d8ee').r(x + 19, y - 2, 2, 5, '#c2d8ee') }

// ---- the ones on the move, all in 32 by 32 cells with their feet on row 28
const goggles = (l, x, y) => l.r(x, y + 1, 16, 1, INK).r(x + 1, y + 1, 14, 4, INK).r(x + 2, y + 2, 5, 2, '#7fb4d9').r(x + 9, y + 2, 5, 2, '#7fb4d9').r(x + 2, y + 2, 2, 1, IVORY).r(x + 9, y + 2, 2, 1, IVORY)
const scarf = (l, x, y) => l.r(x, y + 6, 16, 2, AMB).r(x - 4, y + 6, 4, 2, AMB).r(x - 7, y + 5, 3, 2, AMBD)
// Skis lie flat here: the shader tilts them, and the legs above them, with the ground.
const slide = body(new L(32, 32), 8, 11, [5, 5, 5, 5]); beanie(slide, 8, 11, RED, REDD); goggles(slide, 8, 11); scarf(slide, 8, 11)
slide.r(5, 17, 3, 3, CLAY).r(24, 16, 3, 3, CLAY).r(24, 16, 1, 3, SHADE); for (let i = 0; i < 5; i++) slide.r(4 - (i >> 1), 18 + i, 1, 1, STEEL).r(26 + (i >> 1), 18 + i, 1, 1, STEEL)
slide.r(2, 28, 28, 1, BLUE).r(29, 27, 2, 1, BLUE)
const fly = new L(32, 32); body(fly, 8, 11, [5, 5, 5, 5]); beanie(fly, 8, 11, RED, REDD); goggles(fly, 8, 11); scarf(fly, 8, 11)
fly.r(4, 13, 4, 3, CLAY).r(24, 13, 4, 3, CLAY).r(24, 13, 1, 3, SHADE); for (let i = 0; i < 7; i++) fly.r(3 - (i >> 2), 9 + i, 1, 1, STEEL).r(28 + (i >> 2), 9 + i, 1, 1, STEEL)
fly.r(2, 28, 28, 1, BLUE).r(29, 27, 2, 1, BLUE)
const carve = body(new L(32, 32), 8, 11, [5, 5, 5, 5]); beanie(carve, 8, 11, PINE, PINED); goggles(carve, 8, 11)
carve.r(4, 14, 4, 4, CLAY).r(24, 15, 4, 4, CLAY).r(24, 15, 1, 4, SHADE).r(4, 28, 24, 1, RED).r(4, 29, 24, 1, REDD).r(3, 27, 2, 1, RED).r(27, 27, 2, 1, RED)
const spin = new L(32, 32); body(spin, 8, 11, [5, 5, 5, 5]); beanie(spin, 8, 11, PINE, PINED); goggles(spin, 8, 11); spin.r(4, 11, 4, 4, CLAY).r(24, 17, 3, 8, CLAY).r(24, 17, 1, 8, SHADE).r(4, 28, 24, 1, RED).r(4, 29, 24, 1, REDD).r(3, 27, 2, 1, RED).r(27, 27, 2, 1, RED)
// a chair for two
const chair = new L(24, 28); chair.r(11, 0, 2, 9, STEELL).r(12, 0, 1, 9, STEEL).r(2, 9, 20, 1, STEEL).r(2, 9, 1, 13, STEEL).r(21, 9, 1, 13, STEEL)
for (const [x, c, d] of [[3, RED, REDD], [13, BLUE, BLUED]]) { chair.r(x, 14, 8, 6, CLAY).r(x + 1, 15, 1, 1, INK).r(x + 6, 15, 1, 1, INK).r(x - 0, 13, 8, 1, IVORY).r(x, 11, 8, 2, c).r(x + 6, 11, 2, 2, d).r(x + 3, 10, 2, 1, IVORY); for (const q of [1, 6]) chair.r(x + q, 22, 1, 3, CLAY); chair.r(x - 1, 25, 9, 1, c === RED ? AMB : PINE) }
chair.r(2, 20, 20, 2, WOOD).r(2, 21, 20, 1, WOODD)

const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 270' preserveAspectRatio='xMaxYMax slice'><rect width='480' height='270' fill='#1a1e34'/><g transform='translate(0 .5)' stroke-width='1' fill='none' shape-rendering='crispEdges'>`
  + big(sky.svg() + bg.svg() + gates.svg() + who.svg())
  + '</g></svg>'
write('christmas/slopes', svg, [['SLIDE', slide], ['FLY', fly], ['CARVE', carve], ['SPIN', spin], ['CHAIR', chair]])
