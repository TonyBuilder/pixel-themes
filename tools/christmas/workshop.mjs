// Draws the toy workshop. Run from the mod's folder:
//   node tools/christmas/workshop.mjs [preview.svg]
// It writes the still room, and the toys' sprites into magic.ts beside it.
// The chat covers the middle: the machine stands left of x 110, the wrapping right of x 264.
// The style is the mascot's: big flat blocks, one color and one darker side, no dithering.
import { AMB, AMBD, BONE, CLAY, H, INK, IVORY, L, PINE, PINED, RED, REDD, SHADE, SN, W, WOOD, WOODD, big, elf, eyes, gift, mascot, random, santa, write } from '../art.mjs'
const rnd = random(11)
const BLUE = '#6f94b5', BLUED = '#547491', COP = '#c08552', COPD = '#8f5c38', COPL = '#dba873', IRON = '#4a4b52', IROND = '#35363c'
const WALL = '#2f4a48', WALLL = '#385754', WALLD = '#263d3c'

// ---- the room: green boards, a red rail, a tiled floor
const bg = new L()
bg.r(0, 0, W, 158, WALL)
for (let x = 0; x < W; x += 12) bg.r(x, 0, 1, 158, WALLD).r(x + 1, 0, 1, 158, WALLL)
bg.r(0, 124, W, 34, '#6b3230').r(0, 124, W, 2, '#8a4640').r(0, 126, W, 1, '#512523'); for (let x = 5; x < W; x += 24) bg.r(x, 131, 19, 21, '#5c2a29').r(x, 131, 19, 1, '#512523').r(x, 151, 19, 1, '#7a3b37')
bg.r(0, 155, W, 3, '#512523')
for (let y = 158, j = 0; y < H; y += j < 2 ? 8 : 12, j++) { const h = j < 2 ? 8 : 12, w = 24 + j * 6; for (let x = -w, i = 0; x < W + w; x += w, i++) bg.r(x + (j % 2) * (w >> 1), y, w, h, (i + j) % 2 ? '#5d4238' : '#523a32'); bg.r(0, y, W, 1, '#46312b') }
// beams overhead, lamps on cords
bg.r(0, 0, W, 18, '#54382c').r(0, 0, W, 2, '#6a4737').r(0, 15, W, 3, '#402a22'); for (let x = 20; x < W; x += 54) bg.r(x, 18, 8, 5, '#54382c').r(x + 6, 18, 2, 5, '#402a22')
// two arched windows, and the snow outside
for (const x of [142, 206]) { bg.r(x, 52, 40, 58, WOOD).r(x + 3, 48, 34, 4, WOOD).r(x + 8, 45, 24, 3, WOOD).r(x + 37, 52, 3, 58, WOODD); bg.r(x + 3, 54, 34, 53, '#20263a').r(x + 6, 51, 28, 3, '#20263a').r(x + 11, 48, 18, 3, '#20263a').r(x + 3, 92, 34, 15, '#6d7599').r(x + 3, 100, 34, 7, '#cfd9ee').r(x + 18, 48, 3, 59, WOOD).r(x + 3, 76, 34, 3, WOOD).r(x - 2, 110, 44, 4, WOOD).r(x - 2, 113, 44, 1, WOODD).r(x - 1, 109, 42, 1, SN) }
bg.r(186, 60, 16, 20, AMBD).r(188, 62, 12, 16, IVORY).r(193, 64, 2, 7, INK).r(194, 69, 4, 2, INK)
// copper pipes run from the machine along the wall
const pipe = (x, y, w, h) => w > h ? bg.r(x, y, w, h, COP).r(x, y, w, 1, COPL).r(x, y + h - 1, w, 1, COPD) : bg.r(x, y, w, h, COP).r(x, y, 1, h, COPL).r(x + w - 1, y, 1, h, COPD)
pipe(64, 30, 199, 5); pipe(64, 35, 6, 6); pipe(258, 35, 5, 90); pipe(258, 124, 8, 5); for (const x of [84, 150, 210, 240]) bg.r(x, 28, 4, 9, COPD).r(x, 28, 3, 9, COPL)
// lights on a string under the beam
for (let x = 0; x < W; x++) { const u = (x % 48 - 24) / 24; bg.r(x, 21 + Math.round(6 * (1 - u * u)), 1, 1, '#1f1a18') }
const BULB = [CLAY, AMB, '#7fb08a', RED]
for (let s = 0; s < 8; s++) for (let i = 0; i < 4; i++) { const a = i * 11 + 7, u = (a - 24) / 24, y = 21 + Math.floor(6 * (1 - u * u) + .5); bg.r(s * 48 + a, y, 2, 1, '#7d7c78').r(s * 48 + a, y + 1, 2, 3, BULB[i]) }

const set = new L()
const shadow = (x, y, w) => set.r(x, y, w, 1, '#38261f')
// ---- the gate, open on the night and the sleigh
{ const x = 318; set.r(x, 72, 62, 86, WOODD).r(x + 5, 66, 52, 6, WOODD).r(x + 12, 62, 38, 4, WOODD).r(x, 72, 2, 86, WOOD).r(x + 5, 66, 52, 1, WOOD)
  set.r(x + 5, 75, 52, 83, '#20263a').r(x + 10, 70, 42, 5, '#20263a').r(x + 15, 67, 32, 3, '#20263a')
  for (const [a, b] of [[14, 74], [24, 80], [36, 72], [48, 78], [30, 90], [9, 92], [52, 94]]) set.r(x + a, b, 1, 1, '#8a90b4')
  set.r(x + 5, 128, 52, 30, '#a9b6d5').r(x + 5, 126, 30, 2, '#cfd9ee').r(x + 35, 128, 22, 1, '#cfd9ee').r(x + 5, 142, 52, 16, '#cfd9ee')
  for (const [a, b, n] of [[12, 127, 4], [48, 129, 5]]) for (let i = 0; i < n; i++) set.r(x + a - 1 - i, b - (n - i) * 4, 2 + i * 2, 4, '#34405a').r(x + a, b - (n - i) * 4, 1 + i, 4, '#2a344c')
  // the sleigh
  set.r(x + 16, 128, 28, 9, RED).r(x + 12, 122, 7, 12, RED).r(x + 42, 125, 6, 7, RED).r(x + 40, 130, 5, 7, REDD).r(x + 12, 121, 8, 2, AMB).r(x + 41, 124, 8, 2, AMB).r(x + 18, 133, 26, 1, AMB).r(x + 18, 137, 2, 4, IRON).r(x + 38, 137, 2, 4, IRON).r(x + 12, 141, 36, 2, IRON).r(x + 47, 138, 2, 3, IRON)
  gift(set, x + 21, 119, 9, 9, PINE, PINED, AMB); gift(set, x + 31, 121, 8, 7, BLUE, BLUED, IVORY)
  // doors folded back
  set.r(x + 57, 75, 5, 83, PINE).r(x + 60, 75, 2, 83, PINED).r(x + 1, 75, 4, 83, PINE).r(x + 4, 75, 1, 83, PINED)
  // a wreath over it
  set.r(x + 26, 55, 10, 2, PINE).r(x + 24, 57, 14, 8, PINE).r(x + 26, 65, 10, 2, PINED).r(x + 34, 58, 4, 7, PINED).r(x + 28, 58, 6, 6, WALL).r(x + 28, 64, 6, 3, RED).r(x + 25, 59, 1, 1, RED).r(x + 35, 62, 1, 1, AMB).r(x + 29, 56, 1, 1, AMB) }
// ---- the machine
{ const x = 22, y = 66
  shadow(x - 2, 165, 72)
  // hopper, stack and whistle
  set.r(x + 6, y - 22, 26, 5, IRON).r(x + 8, y - 17, 22, 5, IRON).r(x + 11, y - 12, 16, 5, IRON).r(x + 14, y - 7, 10, 7, IRON).r(x + 28, y - 22, 4, 5, IROND).r(x + 26, y - 17, 4, 5, IROND).r(x + 23, y - 12, 4, 5, IROND).r(x + 21, y - 7, 3, 7, IROND).r(x + 6, y - 22, 26, 1, '#6a6b73')
  for (const [a, c] of [[9, RED], [14, AMB], [19, BLUE], [24, PINE]]) set.r(x + a, y - 25 - (a % 2) * 2, 4, 3 + (a % 2) * 2, c)
  set.r(x + 40, y - 26, 10, 26, COP).r(x + 40, y - 26, 2, 26, COPL).r(x + 47, y - 26, 3, 26, COPD).r(x + 38, y - 29, 14, 4, COP).r(x + 49, y - 29, 3, 4, COPD).r(x + 38, y - 10, 14, 2, COPD)
  // body
  set.r(x, y, 66, 90, RED).r(x + 60, y, 6, 90, REDD).r(x - 2, y - 2, 70, 4, COP).r(x - 2, y - 2, 70, 1, COPL).r(x + 60, y - 1, 8, 3, COPD).r(x - 2, y + 88, 70, 5, COP).r(x - 2, y + 88, 70, 1, COPL).r(x + 60, y + 89, 8, 4, COPD).r(x + 2, y + 93, 8, 6, IRON).r(x + 54, y + 93, 8, 6, IRON)
  for (let i = 4; i < 60; i += 8) set.r(x + i, y + 4, 1, 1, COPL).r(x + i, y + 85, 1, 1, COPL)
  // panel for the gears, a gauge, lamps and the name
  set.r(x + 4, y + 8, 34, 46, '#3b2320').r(x + 3, y + 7, 36, 1, COPD).r(x + 3, y + 54, 36, 1, COPL)
  set.r(x + 43, y + 9, 13, 13, COP).r(x + 44, y + 10, 11, 11, IVORY).r(x + 49, y + 12, 1, 4, INK).r(x + 45, y + 15, 1, 1, INK).r(x + 53, y + 15, 1, 1, REDD).r(x + 53, y + 10, 2, 11, BONE)
  for (const [i, c] of [[0, AMB], [5, PINE], [10, BLUE]]) set.r(x + 43 + i, y + 26, 3, 3, c)
  set.r(x + 43, y + 33, 14, 20, IRON).r(x + 54, y + 33, 3, 20, IROND); for (let j = 0; j < 4; j++) set.r(x + 45, y + 36 + j * 4, 8, 2, IROND)
  set.r(x + 6, y + 60, 46, 18, IVORY).r(x + 49, y + 60, 3, 18, BONE)
  for (const [a, rows] of [[10, ['###', '.#.', '.#.', '.#.', '.#.']], [18, ['###', '#.#', '#.#', '#.#', '###']], [26, ['#.#', '#.#', '.#.', '.#.', '.#.']], [34, ['###', '#..', '###', '..#', '###']]]) rows.forEach((row, j) => [...row].forEach((c, i) => c === '#' && set.r(x + a + i * 2, y + 64 + j * 2, 2, 2, REDD)))
  // the mouth where toys come out
  set.r(x + 58, y + 62, 14, 22, IRON).r(x + 58, y + 62, 14, 2, '#6a6b73').r(x + 61, y + 66, 11, 18, INK) }
// ---- the belt, from the mouth to the sack
set.r(88, 150, 240, 6, IROND).r(88, 150, 240, 1, '#6a6b73').r(88, 155, 240, 1, INK).r(84, 151, 4, 4, IROND).r(328, 151, 3, 4, IROND)
for (let x = 100; x < 324; x += 32) { set.r(x, 156, 4, 10, IRON).r(x + 3, 156, 1, 10, IROND); shadow(x - 1, 166, 7) }
// ---- shelves of finished toys
{ const x = 266; set.r(x, 62, 40, 3, WOOD).r(x, 65, 40, 1, WOODD).r(x, 92, 40, 3, WOOD).r(x, 95, 40, 1, WOODD); for (const a of [3, 34]) set.r(x + a, 66, 2, 4, WOODD).r(x + a, 96, 2, 4, WOODD)
  // a small mascot doll, a drum, blocks
  set.r(x + 3, 54, 8, 6, CLAY).r(x + 4, 55, 1, 1, INK).r(x + 9, 55, 1, 1, INK).r(x + 3, 60, 1, 2, CLAY).r(x + 5, 60, 1, 2, CLAY).r(x + 8, 60, 1, 2, CLAY).r(x + 10, 60, 1, 2, CLAY).r(x + 3, 53, 8, 1, PINE)
  set.r(x + 15, 53, 11, 9, BLUE).r(x + 15, 53, 11, 2, IVORY).r(x + 15, 60, 11, 2, AMB).r(x + 24, 55, 2, 5, BLUED).r(x + 18, 56, 1, 3, IVORY).r(x + 21, 56, 1, 3, IVORY)
  set.r(x + 30, 57, 5, 5, AMB).r(x + 35, 57, 4, 5, RED).r(x + 32, 52, 5, 5, PINE).r(x + 34, 57, 1, 5, AMBD).r(x + 38, 57, 1, 5, REDD).r(x + 36, 52, 1, 5, PINED)
  // a ball, a rocket, a boat
  set.r(x + 5, 84, 6, 8, RED).r(x + 4, 85, 8, 6, RED).r(x + 4, 87, 8, 2, IVORY).r(x + 10, 85, 2, 2, REDD).r(x + 10, 89, 2, 2, REDD)
  set.r(x + 17, 79, 4, 11, IVORY).r(x + 18, 77, 2, 2, RED).r(x + 20, 79, 1, 11, BONE).r(x + 15, 86, 2, 6, RED).r(x + 21, 86, 2, 6, REDD).r(x + 18, 82, 2, 2, BLUE).r(x + 17, 90, 4, 2, RED)
  set.r(x + 26, 88, 12, 2, WOOD).r(x + 27, 90, 10, 2, WOODD).r(x + 31, 79, 1, 9, WOODD).r(x + 32, 80, 5, 2, IVORY).r(x + 32, 82, 4, 2, IVORY).r(x + 32, 84, 3, 2, BONE) }
// ---- the arch that wraps: toys in on the left, gifts out on the right
set.r(264, 122, 34, 8, PINE).r(264, 122, 34, 2, '#6a9a7c').r(293, 122, 5, 8, PINED).r(264, 130, 6, 21, PINE).r(292, 130, 6, 21, PINED).r(270, 130, 22, 20, INK).r(272, 118, 18, 4, RED).r(286, 118, 4, 4, REDD).r(276, 113, 4, 5, AMB).r(282, 113, 4, 5, AMB).r(280, 115, 2, 3, AMBD).r(268, 125, 2, 2, AMB).r(275, 125, 2, 2, AMB).r(282, 125, 2, 2, AMB)
// ---- the sack at the end of the belt
shadow(328, 170, 28); set.r(332, 148, 20, 22, RED).r(330, 154, 24, 14, RED).r(347, 148, 5, 22, REDD).r(352, 154, 2, 14, REDD).r(331, 145, 22, 4, IVORY).r(348, 145, 5, 4, BONE).r(335, 142, 5, 3, PINE).r(342, 141, 6, 4, AMB).r(344, 141, 2, 4, RED)

// ---- a bench where one hammers, and one who paints a horse
shadow(6, 209, 44); set.r(4, 189, 42, 4, WOOD).r(4, 192, 42, 1, WOODD).r(7, 193, 4, 16, WOODD).r(39, 193, 4, 16, WOODD).r(11, 200, 28, 2, WOODD)
set.r(8, 183, 9, 6, WOOD).r(8, 183, 9, 1, '#a0705a').r(9, 188, 2, 2, INK).r(14, 188, 2, 2, INK).r(17, 185, 4, 4, RED)
const who = new L()
const small = new L()
{ const x = 24, y = 172; who.r(x, y, 16, 12, CLAY).r(x, y + 12, 16, 5, CLAY); elf(who, x, y, PINE, PINED); eyes(who, x, y); who.r(x, y + 8, 16, 9, BLUE).r(x + 12, y + 8, 4, 9, BLUED).r(x - 4, y + 9, 4, 3, CLAY) }
who.r(4, 189, 42, 4, WOOD).r(4, 192, 42, 1, WOODD)
{ const x = 58, y = 190; shadow(x - 2, 206, 22); mascot(who, x, y); elf(who, x, y, RED, REDD); eyes(who, x, y); who.r(x - 4, y + 5, 4, 4, CLAY).r(x + 3, y + 8, 2, 2, BLUE)
  // a wooden horse on rockers
  const h = 84; shadow(h - 1, 209, 26); set.r(h + 3, 191, 16, 8, IVORY).r(h + 3, 197, 16, 2, BONE).r(h + 15, 182, 5, 10, IVORY).r(h + 17, 182, 7, 5, IVORY).r(h + 20, 183, 1, 1, INK).r(h + 13, 181, 3, 9, RED).r(h + 16, 180, 2, 2, IVORY).r(h, 191, 3, 7, RED).r(h + 4, 199, 3, 7, IVORY).r(h + 15, 199, 3, 7, BONE).r(h + 7, 190, 6, 5, PINE).r(h + 7, 189, 6, 1, AMB)
  set.r(h - 1, 206, 24, 2, RED).r(h - 3, 204, 3, 2, RED).r(h + 22, 204, 3, 2, REDD)
  // paint
  set.r(x - 14, 201, 8, 7, IRON).r(x - 8, 201, 2, 7, IROND).r(x - 14, 200, 8, 2, RED).r(x - 12, 202, 2, 3, RED) }
// ---- one at the lever
{ const x = 2, y = 148; shadow(x - 1, 164, 18); mascot(who, x, y); elf(who, x, y, AMB, AMBD); eyes(who, x, y); who.r(x + 16, y + 3, 3, 3, CLAY); set.r(18, 150, 2, 8, COPD) }
// ---- one lost in the ribbon
{ const x = 268, y = 188; shadow(x - 3, 204, 24); mascot(who, x, y); eyes(who, x, y); elf(who, x, y, BLUE, BLUED)
  for (let i = -3; i < 19; i++) who.r(x + i, y + 6 + Math.round(1.5 * Math.sin(i / 3)), 1, 2, PINE).r(x + i, y + 10 - Math.round(1.5 * Math.sin(i / 3)), 1, 2, PINED)
  who.r(x - 4, y + 4, 4, 4, CLAY).r(x + 16, y + 5, 4, 4, CLAY); for (let i = 0; i < 22; i++) set.r(x + 18 + i, 203 + Math.round(2 * Math.sin(i / 2.5)), 1, 2, PINE)
  set.r(x + 40, 198, 9, 9, AMB).r(x + 40, 198, 9, 2, BONE).r(x + 42, 200, 5, 5, PINE).r(x + 43, 201, 3, 3, INK); shadow(x + 40, 207, 10) }
// ---- gifts on the floor
shadow(318, 209, 30); gift(set, 318, 192, 14, 17, PINE, PINED, IVORY); gift(set, 330, 198, 16, 11, BLUE, BLUED, AMB); gift(set, 334, 187, 10, 9, RED, REDD, AMB)
// ---- Santa checks the list twice
{ const x = 354, y = 190; shadow(x - 6, 206, 30); mascot(who, x, y); santa(who, x, y); eyes(who, x, y); who.r(x + 3, y + 5, 11, 6, IVORY).r(x + 2, y + 7, 13, 3, IVORY).r(x + 5, y + 11, 7, 2, IVORY).r(x + 6, y + 5, 5, 1, CLAY).r(x + 12, y + 7, 3, 3, BONE).r(x + 16, y + 4, 4, 4, CLAY)
  who.r(x + 18, y - 4, 10, 24, IVORY).r(x + 26, y - 4, 2, 24, BONE).r(x + 17, y - 6, 12, 3, BONE).r(x + 14, y + 19, 14, 3, IVORY).r(x + 14, y + 21, 14, 1, BONE); for (let j = 0; j < 6; j++) who.r(x + 20, y - 1 + j * 3, 1, 1, j < 3 ? PINE : RED).r(x + 22, y - 1 + j * 3, 4 - j % 2, 1, '#8d8a82') }

// ---- what rides the belt, 14 by 14, its foot on the last row
const duck = new L(16, 14); duck.r(2, 7, 10, 5, AMB).r(8, 2, 6, 6, AMB).r(13, 4, 3, 2, CLAY).r(11, 4, 1, 1, INK).r(0, 6, 3, 3, AMBD).r(3, 11, 8, 1, AMBD).r(3, 12, 2, 2, RED).r(9, 12, 2, 2, RED)
const car = new L(16, 14); car.r(1, 6, 14, 5, RED).r(4, 2, 7, 4, RED).r(5, 3, 2, 3, BLUE).r(8, 3, 2, 3, BLUE).r(12, 6, 3, 5, REDD).r(3, 10, 4, 4, INK).r(10, 10, 4, 4, INK).r(4, 11, 2, 2, BONE).r(11, 11, 2, 2, BONE)
const doll = new L(16, 14); doll.r(2, 3, 12, 8, CLAY).r(3, 5, 2, 2, INK).r(11, 5, 2, 2, INK).r(2, 11, 2, 3, CLAY).r(5, 11, 2, 3, CLAY).r(9, 11, 2, 3, CLAY).r(12, 11, 2, 3, CLAY).r(1, 2, 14, 1, IVORY).r(3, 0, 10, 2, PINE)
const box = new L(16, 14); gift(box, 1, 3, 14, 11, PINE, PINED, AMB)
const boxed = new L(16, 14); gift(boxed, 1, 3, 14, 11, RED, REDD, IVORY)
const train = new L(56, 14)
{ const l = train; l.r(38, 4, 13, 7, RED).r(38, 0, 7, 5, RED).r(39, 1, 4, 3, AMB).r(47, 1, 3, 3, INK).r(51, 6, 3, 5, REDD).r(37, 0, 9, 1, REDD); for (const [x, c, d] of [[2, PINE, PINED], [20, BLUE, BLUED]]) l.r(x, 5, 15, 6, c).r(x + 12, 5, 3, 6, d).r(x + 15, 9, 3, 1, INK); l.r(4, 2, 4, 3, AMB).r(9, 1, 4, 4, RED).r(22, 2, 5, 3, IVORY).r(28, 1, 3, 4, CLAY)
  for (const x of [3, 11, 21, 29, 39, 47]) l.r(x, 10, 4, 4, INK).r(x + 1, 11, 2, 2, AMBD) }

// ---- the gears, as the shader draws them at rest
const gear = (cx, cy, r, n, c, d) => { for (let y = cy - r - 3; y <= cy + r + 3; y++) for (let x = cx - r - 3; x <= cx + r + 3; x++) { const a = x - cx, b = y - cy, q = Math.sqrt(a * a + b * b), tooth = Math.sin(Math.atan2(b, a) * n) > 0; if (q < r - 1 || (q < r + 2.2 && tooth)) set.r(x, y, 1, 1, q < 2.3 ? INK : q > r * .45 && q < r * .72 ? d : c) } }
gear(38, 88, 9, 8, COP, COPD); gear(50, 106, 7, 6, AMBD, '#8d7345')

// light falls from the two lamps in one flat step
const light = [120, 254].map(x => { let d = ''; for (let j = 0; j < 14; j++) d += `M${x - 6 - j * 3} ${41.5 + j * 8}h${13 + j * 6}v8h-${13 + j * 6}z`; return `<path stroke='none' fill='#f0c674' opacity='.09' d='${d}'/>` }).join('')
const lamps = new L(); for (const x of [120, 254]) lamps.r(x, 18, 1, 16, INK).r(x - 3, 34, 7, 2, PINE).r(x - 6, 36, 13, 3, PINE).r(x + 3, 36, 4, 3, PINED).r(x - 3, 39, 7, 3, AMB)
const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 270' preserveAspectRatio='xMaxYMax slice'><rect width='480' height='270' fill='${WALL}'/><g transform='translate(0 .5)' stroke-width='1' fill='none' shape-rendering='crispEdges'>`
  + big(bg.svg() + light + set.svg() + lamps.svg() + who.svg())
  + '</g></svg>'
write('christmas/workshop', svg, [['DUCK', duck], ['CAR', car], ['DOLL', doll], ['BOX', box], ['BOXED', boxed], ['TRAIN', train]])
