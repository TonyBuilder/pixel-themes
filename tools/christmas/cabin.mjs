// Draws the cabin's room. Run from the mod's folder:
//   node tools/christmas/cabin.mjs [preview.svg]
// It writes the still room, and the moving mascot's sprite into magic.ts beside it.
// The chat covers the middle, so the tree stands left of x 110 and the fireplace right of x 272.
// The style is the mascot's: big flat blocks, one color and one darker side, no dithering.
import { AMB, AMBD, BONE, CLAY, INK, IVORY, L, PINE, PINED, RED, REDD, SHADE, SN, SND, W, WOOD, WOODD, at, big, random, write } from '../art.mjs'
const rnd = random(23)
const bg = new L()
const BLUE = '#6f94b5', BLUED = '#547491', LOG = '#4b3327', LOGL = '#573c2e', LOGD = '#37241b', BEAM = '#664635', BEAML = '#775341', BEAMD = '#472f23'
const FLOOR = 172

// ---- walls of logs, a plank ceiling, and the beam that carries it
for (let y = 32, k = 0; y < FLOOR; y += 10, k++) {
  bg.r(0, y, W, 10, LOG).r(0, y, W, 2, LOGL).r(0, y + 8, W, 2, LOGD)
  for (let x = 20 + (k * 53) % 90; x < W; x += 96) bg.r(x, y, 1, 10, LOGD)
  for (let x = 60 + (k * 71) % 110; x < W; x += 120) bg.r(x, y + 4, 4, 2, LOGD).r(x + 1, y + 4, 2, 1, LOGL)
}
bg.r(0, 0, W, 24, '#30201a'); for (let x = 6; x < W; x += 16) bg.r(x, 0, 1, 24, '#241712')
bg.r(0, 24, W, 8, BEAM).r(0, 24, W, 1, BEAML).r(0, 30, W, 2, BEAMD)
// two posts with braces, at the edges of the chat
for (const [x, way] of [[110, 1], [272, -1]]) {
  for (let i = 0; i < 9; i++) bg.r(way > 0 ? x + 8 + i * 2 : x - 2 - i * 2, 49 - i * 2, 2, 5, BEAM).r(way > 0 ? x + 8 + i * 2 : x - 2 - i * 2, 53 - i * 2, 2, 1, BEAMD)
  bg.r(x, 32, 8, FLOOR - 32, BEAM).r(x, 32, 1, FLOOR - 32, BEAML).r(x + 6, 32, 2, FLOOR - 32, BEAMD).r(x - 1, FLOOR - 5, 10, 5, BEAMD)
}
bg.r(0, FLOOR - 4, 110, 4, BEAMD).r(118, FLOOR - 4, 154, 4, BEAMD).r(280, FLOOR - 4, W, 4, BEAMD)

// ---- floor boards, wider as they come closer
;[[172, 5, '#5d3e2f'], [177, 7, '#654433'], [184, 9, '#5d3e2f'], [193, 11, '#654433'], [204, 12, '#5d3e2f']].forEach(([y, h, c], k) => {
  bg.r(0, y, W, h, c).r(0, y + h - 1, W, 1, '#432b20')
  for (let x = 14 + k * 37 % 60; x < W; x += 74) bg.r(x, y, 1, h, '#432b20')
})
bg.r(0, FLOOR, W, 1, '#38241b')
const shadow = (x, y, w) => set.r(x, y, w, 1, '#38241b')

// ---- windows: a frame, the night, a snowy hill and a pine outside
const pane = (x, y, w, h, moon) => {
  bg.r(x - 3, y - 3, w + 6, h + 6, BEAMD).r(x - 2, y - 2, w + 4, h + 4, '#8a6048').r(x, y, w, h, '#1f2430')
  if (moon) bg.r(x + 4, y + 4, 5, 5, IVORY).r(x + 3, y + 5, 7, 3, IVORY).r(x + 8, y + 6, 2, 2, BONE).r(x + 7, y + 8, 2, 1, BONE)
  bg.r(x, y + h - 9, w, 9, '#5b5f69').r(x, y + h - 11, w >> 1, 2, '#5b5f69').r(x, y + h - 12, w >> 1, 1, '#9297a3').r(x + (w >> 1), y + h - 10, w - (w >> 1), 1, '#9297a3')
  const px = moon ? x + w - 6 : x + 6; for (const [q, j] of [[1, 20], [2, 18], [3, 15], [4, 12]]) bg.r(px - q, y + h - j, q * 2, 3, '#2f4238').r(px, y + h - j, q, 3, '#26352e'); bg.r(px - 1, y + h - 9, 2, 3, '#26352e')
  bg.r(x, y + h - 2, w, 2, SN).r(x, y + h - 4, 4, 2, SN).r(x + w - 5, y + h - 3, 5, 1, SND)
  bg.r(x + (w >> 1) - 1, y, 2, h, '#8a6048').r(x, y + (h >> 1) - 1, w, 2, '#8a6048')
  bg.r(x - 5, y + h + 2, w + 10, 3, BEAML).r(x - 5, y + h + 4, w + 10, 1, BEAMD)
}
const curtains = (x, y, w, h) => { bg.r(x - 7, y - 6, w + 14, 2, AMBD).r(x - 8, y - 7, 2, 4, AMB).r(x + w + 6, y - 7, 2, 4, AMB); for (const [q, d] of [[x - 5, 0], [x + w - 2, 1]]) { bg.r(q, y - 4, 7, h + 5, RED).r(q + 2, y - 4, 1, h + 5, REDD).r(q + 5, y - 4, 2, h + 5, REDD).r(q, y + (h >> 1) + 4, 7, 2, AMB); bg.r(d ? q : q + 6, y + (h >> 1) + 7, 1, 8, REDD) } }
pane(8, 54, 24, 32, true); curtains(8, 54, 24, 32)
pane(351, 54, 24, 32, false); curtains(351, 54, 24, 32)

// ---- the rug
;[[4, 104], [2, 108], [0, 112], [0, 112], [2, 108], [4, 104]].forEach(([q, w], j) => { const y = 183 + j * 3; bg.r(264 + q, y, w, 3, '#8a3d35').r(264 + q, y, 3, 3, AMBD).r(264 + q + w - 3, y, 3, 3, AMBD) })
bg.r(268, 183, 104, 1, AMBD).r(268, 200, 104, 1, AMBD).r(268, 201, 104, 1, '#38241b').r(270, 186, 100, 1, '#6d2f29').r(270, 197, 100, 1, '#6d2f29'); for (let x = 274; x < 366; x += 12) bg.r(x, 191, 6, 2, AMBD).r(x + 2, 190, 2, 4, AMBD)

// ---- the furniture, on a layer of its own so the firelight falls behind it
const set = new L()
// ---- books
const spines = [RED, BLUE, PINE, AMBD, '#8d6a9c', IVORY, SHADE, BLUED, PINED]
const books = (x, base, w, tall) => { let q = 0, last = -1; while (q < w - 1) { const t = 2 + (rnd() * 2 | 0), h = tall - (rnd() * 4 | 0); let n = rnd() * spines.length | 0; if (n === last) n = (n + 4) % spines.length; last = n; const c = spines[n]; if (q + t > w) break; if (rnd() < .92) { set.r(x + q, base - h, t, h, c); if (t > 2) set.r(x + q, base - 3, t, 1, c === AMBD ? WOODD : AMBD) }; q += t } }
const shelf = (x, y, w, h, rows) => { set.r(x, y, w, h, WOOD).r(x + 2, y + 2, w - 4, h - 4, '#2b1b15').r(x + w - 2, y, 2, h, WOODD).r(x - 1, y - 1, w + 2, 2, '#a0705a'); const step = Math.floor((h - 4) / rows); for (let k = 1; k <= rows; k++) { const base = y + 2 + k * step; books(x + 3, base - 2, w - 6, step - 5); set.r(x + 2, base - 2, w - 4, 2, WOOD) } set.r(x, y + h - 3, w, 3, WOODD) }
shelf(86, 92, 22, 80, 5)
shelf(0, 124, 34, 48, 3)
// a snow globe and a photo on the low shelf, a clock over the tall one
set.r(4, 120, 10, 3, WOODD).r(5, 112, 8, 8, '#33415a').r(6, 111, 6, 1, '#33415a').r(5, 117, 8, 3, SN).r(8, 113, 2, 4, PINE).r(7, 115, 4, 2, PINE).r(6, 113, 1, 2, '#8fa9c4')
set.r(18, 111, 13, 12, AMBD).r(20, 113, 9, 8, '#4d6b80').r(22, 115, 5, 4, CLAY).r(23, 116, 1, 1, INK).r(25, 116, 1, 1, INK).r(22, 119, 1, 1, CLAY).r(26, 119, 1, 1, CLAY).r(20, 120, 9, 1, PINED)
set.r(90, 48, 14, 16, WOOD).r(102, 48, 2, 16, WOODD).r(88, 46, 18, 2, '#a0705a').r(91, 44, 12, 2, '#a0705a').r(94, 42, 6, 2, '#a0705a').r(92, 50, 9, 9, IVORY).r(96, 51, 1, 4, INK).r(96, 54, 3, 1, INK).r(92, 64, 10, 12, WOODD).r(93, 64, 8, 11, '#2b1b15')
// a portrait of the family
set.r(48, 48, 26, 20, AMBD).r(50, 50, 22, 16, '#5d4638').r(48, 67, 26, 1, '#8f7647'); for (const [x, y] of [[53, 56], [62, 58]]) set.r(x, y, 7, 5, CLAY).r(x + 1, y + 1, 1, 1, INK).r(x + 5, y + 1, 1, 1, INK).r(x, y + 5, 1, 2, CLAY).r(x + 2, y + 5, 1, 2, CLAY).r(x + 4, y + 5, 1, 2, CLAY).r(x + 6, y + 5, 1, 2, CLAY); set.r(53, 54, 7, 2, RED).r(62, 57, 7, 1, IVORY).r(50, 65, 22, 1, PINED)

// ---- the chimney, stone on stone from the beam to the floor
const CX = 292, CW = 48
set.r(CX, 0, CW, FLOOR, '#463e3b')
for (let y = 0, k = 0; y < FLOOR; y += 8, k++) for (let x = CX - (k % 2) * 6; x < CX + CW;) {
  const w = 9 + (rnd() * 5 | 0), from = Math.max(x, CX), to = Math.min(x + w - 1, CX + CW), c = ['#6b635e', '#756c66', '#615955'][rnd() * 3 | 0]
  if (to - from > 2) { set.r(from, y, to - from, 7, c).r(from, y + 5, to - from, 2, '#544c48').r(from, y, 1, 1, '#463e3b').r(to - 1, y, 1, 1, '#463e3b').r(to - 1, y + 6, 1, 1, '#463e3b') }
  x += w
}
set.r(CX + CW - 3, 0, 3, FLOOR, '#4b4340')
// a plush reindeer on a wooden shield
set.r(307, 41, 18, 16, WOODD).r(309, 57, 14, 3, WOODD).r(312, 60, 8, 2, WOODD).r(307, 41, 18, 1, WOOD).r(322, 42, 3, 15, '#543629').r(320, 57, 3, 3, '#543629')
set.r(311, 44, 10, 9, '#b08061').r(313, 53, 6, 4, '#b08061').r(319, 44, 2, 9, '#96694f').r(312, 47, 2, 2, INK).r(318, 47, 2, 2, INK).r(314, 52, 4, 3, RED).r(308, 45, 3, 2, '#96694f').r(321, 45, 3, 2, '#96694f')
for (const s of [-1, 1]) { const q = (x, y, w, h) => set.r(s < 0 ? 316 - x - w : 316 + x, y, w, h, AMBD); q(3, 38, 2, 6); q(5, 36, 2, 4); q(7, 33, 2, 5); q(1, 35, 2, 4); q(9, 36, 2, 2) }
// a wreath with a bow
{ const X = 316, Y = 82; for (let j = -11; j < 11; j++) for (let i = -11; i < 11; i++) { const d = Math.hypot(i + .5, j + .5); if (d < 11 && d > 5.5) set.r(X + i, Y + j, 1, 1, i > 4 || j > 6 ? PINED : PINE) }
  for (const [x, y] of [[-9, -2], [-7, 5], [-1, 8], [6, 5], [8, -3], [-5, -8]]) set.r(X + x, Y + y, 2, 2, x > 4 ? REDD : RED); for (const [x, y] of [[-8, 2], [3, 7], [7, 1]]) set.r(X + x, Y + y, 1, 1, AMB)
  set.r(X - 7, Y - 12, 6, 5, RED).r(X + 1, Y - 12, 6, 5, RED).r(X + 5, Y - 12, 2, 5, REDD).r(X - 1, Y - 11, 2, 3, REDD).r(X - 4, Y - 7, 2, 5, RED).r(X + 2, Y - 7, 2, 5, REDD) }
// the mantel, with stockings hung from it
set.r(CX - 5, 117, CW + 10, 3, '#a0705a').r(CX - 5, 120, CW + 10, 2, WOOD).r(CX - 3, 122, CW + 6, 1, WOODD).r(CX - 2, 123, 3, 5, WOODD).r(CX + CW - 1, 123, 3, 5, WOODD)
for (const [x, c, d] of [[297, RED, REDD], [308, PINE, PINED], [319, BLUE, BLUED], [330, RED, REDD]]) set.r(x + 1, 122, 1, 1, INK).r(x, 123, 5, 2, IVORY).r(x, 125, 4, 5, c).r(x + 3, 125, 1, 5, d).r(x, 129, 6, 3, c).r(x + 4, 129, 2, 3, d).r(x, 131, 1, 1, d)
// on it: a candle, a snowman, a little gift, a pine and a second candle
for (const x of [290, 338]) set.r(x, 111, 3, 6, IVORY).r(x + 2, 111, 1, 6, BONE).r(x - 1, 116, 5, 1, AMBD).r(x + 1, 108, 1, 2, AMB).r(x + 1, 110, 1, 1, CLAY)
set.r(299, 111, 7, 6, SN).r(300, 106, 5, 5, SN).r(304, 107, 1, 4, SND).r(305, 112, 1, 5, SND).r(301, 107, 1, 1, INK).r(303, 107, 1, 1, INK).r(302, 109, 2, 1, '#f08a5d').r(300, 111, 6, 1, RED).r(300, 103, 5, 3, '#55554d').r(299, 105, 7, 1, '#6e6f6a')
set.r(311, 110, 9, 7, RED).r(317, 110, 2, 7, REDD).r(314, 110, 2, 7, AMB).r(312, 109, 2, 1, AMB).r(316, 109, 2, 1, AMB)
for (const [q, y] of [[1, 102], [2, 104], [3, 107], [4, 110]]) set.r(328 - q, y, q * 2, 3, PINE).r(328, y, q, 3, PINED); set.r(326, 113, 4, 4, WOODD).r(327, 101, 2, 1, AMB)
// the firebox
set.r(300, 136, 32, 36, '#3d3633').r(302, 134, 28, 2, '#8a807a').r(299, 136, 3, 36, '#8a807a').r(330, 136, 3, 36, '#6b625d').r(301, 135, 2, 2, '#8a807a').r(329, 135, 2, 2, '#6b625d')
set.r(302, 136, 28, 36, '#241713'); for (let y = 138, k = 0; y < 166; y += 4, k++) for (let x = 302 - (k % 2) * 4; x < 330; x += 8) { const a = Math.max(302, x), b = Math.min(330, x + 7); if (b > a) set.r(a, y, b - a, 3, '#3d251c') }
set.r(304, 168, 24, 2, INK).r(305, 164, 2, 7, INK).r(325, 164, 2, 7, INK).r(306, 165, 20, 3, WOODD).r(306, 165, 3, 3, '#a9805c').r(309, 162, 14, 3, WOOD).r(321, 162, 2, 3, '#a9805c')
set.r(287, 172, 58, 3, '#8a807a').r(287, 175, 58, 3, '#5d5551').r(287, 178, 58, 1, '#38241b'); for (const x of [303, 319, 333]) set.r(x, 172, 1, 6, '#5d5551')
// a scarf on a peg, and firewood under it
set.r(281, 92, 9, 2, WOOD).r(285, 94, 2, 2, AMBD).r(283, 95, 5, 16, BLUE).r(286, 95, 2, 16, BLUED); for (const y of [98, 102, 106]) set.r(283, y, 5, 2, IVORY); set.r(283, 111, 1, 2, BLUE).r(285, 111, 1, 2, BLUE).r(287, 111, 1, 2, BLUED)
for (const [x, y] of [[281, 168], [286, 168], [281, 163], [286, 163], [281, 158], [286, 158], [283, 153]]) set.r(x, y, 5, 5, WOODD).r(x, y, 4, 4, '#a9805c').r(x + 1, y + 1, 2, 2, WOOD)

// ---- a shelf by the chair, with a mug and books
set.r(349, 112, 30, 2, '#a0705a').r(349, 114, 30, 1, WOODD).r(352, 115, 2, 3, WOODD).r(374, 115, 2, 3, WOODD)
set.r(352, 106, 6, 6, RED).r(356, 106, 2, 6, REDD).r(358, 107, 2, 1, RED).r(359, 108, 1, 2, REDD).r(358, 110, 2, 1, REDD).r(352, 106, 6, 1, IVORY)
set.r(364, 102, 3, 10, PINE).r(367, 104, 2, 8, AMBD).r(369, 101, 3, 11, BLUE).r(372, 103, 3, 9, RED)

// ---- the armchair: wings, buttons, rolled arms
{ const x = 345, y = 134; shadow(x + 1, 194, 37)
  set.r(x + 2, 188, 4, 6, WOOD).r(x + 33, 188, 4, 6, WOOD).r(x + 5, 188, 1, 6, WOODD).r(x + 36, 188, 1, 6, WOODD)
  set.r(x + 4, y + 2, 31, 40, '#a5483d').r(x + 7, y, 25, 2, '#a5483d').r(x + 2, y + 4, 3, 24, '#a5483d').r(x + 34, y + 4, 3, 24, '#7d352d').r(x + 31, y + 2, 4, 40, '#7d352d').r(x + 7, y, 25, 1, '#c26052').r(x + 2, y + 4, 1, 24, '#c26052')
  for (const [a, b] of [[8, 5], [15, 5], [22, 5], [28, 5], [11, 10], [25, 10]]) set.r(x + a, y + b, 1, 1, AMBD)
  set.r(x + 6, y + 34, 27, 6, '#c26052').r(x + 28, y + 34, 5, 6, '#a5483d').r(x + 6, y + 40, 27, 14, '#8f3f35').r(x + 6, y + 40, 27, 1, '#6a2c26')
  for (const [a, c, d] of [[0, '#b5534a', '#8f3f35'], [31, '#a5483d', '#7d352d']]) set.r(x + a, y + 28, 8, 26, c).r(x + a + 6, y + 28, 2, 26, d).r(x + a - 1 + (a ? 1 : 0), y + 26, 9, 5, c).r(x + a + 2, y + 27, 3, 3, d).r(x + a, y + 52, 8, 2, d) }

// ---- the tree in its pot
const TX = 62, TB = 192, TOP = 92
shadow(TX - 8, TB, 17); set.r(TX - 7, TB - 9, 14, 9, RED).r(TX + 3, TB - 9, 4, 9, REDD).r(TX - 8, TB - 10, 16, 2, AMB).r(TX + 3, TB - 10, 5, 2, AMBD).r(TX - 2, TB - 13, 5, 3, WOODD)
const tiers = [[2, 5, 8], [5, 9, 13], [9, 13, 17], [12, 16, 20], [15, 19, 23]]
tiers.forEach((t, i) => t.forEach((hw, j) => { const y = TOP + i * 18 + j * 6, k = Math.ceil(hw / 3)
  set.r(TX - hw, y, hw * 2, 6, PINE).r(TX + k, y, hw - k, 6, PINED)
  for (let q = -hw + 3; q < hw - 2; q += 6) if (q + (j * 2 + i) % 5 + 2 <= hw) set.r(TX + q + (j * 2 + i) % 5, y + 4, 2, 1, q < k ? '#5f9573' : '#456f57')
  if (j === 0 && i) set.r(TX - hw - 1, y, hw * 2 + 2, 1, '#2f5240')
  // the lowest row of each tier ends in points
  if (j === 2) for (let q = -hw + 1; q < hw - 1; q += 5) set.r(TX + q, y + 6, 3, 1, q < k ? PINE : PINED)
  // a string of popcorn, falling to the right
  if (j === 1) for (let q = -hw; q < hw; q++) set.r(TX + q, y + 1 + Math.round((q + hw) / hw * 2), 1, q & 1 ? 1 : 2, q < k ? IVORY : BONE) }))
const BALLS = [[-3, 14, RED], [2, 30, BLUE], [-9, 32, AMB], [7, 33, RED], [-3, 47, AMB], [-13, 51, RED], [10, 50, BLUE], [2, 66, RED], [-15, 68, BLUE], [13, 69, AMB], [-6, 69, IVORY], [-19, 86, AMB], [-8, 85, RED], [5, 86, BLUE], [17, 86, RED]]
for (const [x, y, c] of BALLS) set.r(TX + x, TOP + y, 3, 3, c).r(TX + x, TOP + y, 1, 1, '#ffffff').r(TX + x + 1, TOP + y - 1, 1, 1, AMBD)
set.r(TX - 1, TOP - 10, 2, 10, AMB).r(TX - 5, TOP - 7, 10, 2, AMB).r(TX - 3, TOP - 8, 6, 5, AMB).r(TX + 2, TOP - 7, 3, 2, AMBD).r(TX - 4, TOP - 3, 2, 2, AMB).r(TX + 2, TOP - 3, 2, 2, AMBD)

// ---- gifts
const gift = (x, y, w, h, c, d, rb) => { shadow(x, y, w + 1); set.r(x, y - h, w, h, c).r(x + w - 2, y - h, 2, h, d).r(x + (w >> 1) - 1, y - h, 2, h, rb).r(x, y - h + 3, w, 1, rb).r(x + (w >> 1) - 3, y - h - 2, 2, 2, rb).r(x + (w >> 1) + 1, y - h - 2, 2, 2, rb) }
gift(37, 193, 12, 10, BLUE, BLUED, IVORY); gift(72, 193, 11, 13, AMB, AMBD, RED); gift(44, 199, 15, 8, RED, REDD, AMB); gift(63, 200, 14, 10, PINE, PINED, IVORY)

// ---- mascots: one block of theirs is two cells
const mascot = (l, x, y, hat, hatd) => {
  l.r(x, y, 16, 12, CLAY); for (const q of [0, 4, 10, 14]) l.r(x + q, y + 12, 2, 4, CLAY)
  if (hat) l.r(x - 1, y - 2, 18, 2, IVORY).r(x + 1, y - 4, 14, 2, hat).r(x + 2, y - 6, 11, 2, hat).r(x + 1, y - 8, 9, 2, hat).r(x, y - 6, 4, 2, hatd).r(x - 1, y - 8, 4, 2, hatd).r(x + 1, y - 4, 2, 2, hatd).r(x - 3, y - 10, 4, 4, IVORY).r(x - 3, y - 10, 1, 4, BONE)
  return l
}
const eyes = (l, x, y) => l.r(x + 1, y + 2, 2, 2, INK).r(x + 12, y + 2, 2, 2, INK)
const who = new L()
// one jumps out of an open box; its waving arms are the shader's
mascot(who, 9, 174, RED, REDD); eyes(who, 9, 174)
who.r(5, 187, 24, 15, BLUE).r(25, 187, 4, 15, BLUED).r(4, 185, 26, 3, '#8fb1cd').r(26, 185, 4, 3, BLUE).r(15, 185, 4, 17, AMB).r(4, 202, 26, 1, '#38241b')
who.r(0, 183, 4, 3, '#8fb1cd').r(2, 185, 3, 3, '#8fb1cd').r(30, 183, 4, 3, BLUE).r(29, 185, 3, 3, BLUE)
// one has tangled itself in the lights, antlers and all
{ const x = 90, y = 182; who.r(x - 1, y + 16, 18, 1, '#38241b'); mascot(who, x, y); eyes(who, x, y)
  who.r(x - 1, y - 1, 18, 1, REDD); for (const [q, s] of [[3, -1], [12, 1]]) who.r(x + q, y - 7, 2, 6, AMBD).r(x + q + s * 2, y - 6, 2, 2, AMBD).r(x + q + s * 3, y - 8, 1, 3, AMBD).r(x + q - s, y - 9, 1, 3, AMBD)
  who.r(x + 6, y + 4, 3, 2, RED).r(x - 4, y + 5, 4, 4, CLAY).r(x + 16, y + 5, 3, 4, CLAY).r(x + 16, y + 5, 1, 4, SHADE)
  for (let i = -4; i < 19; i++) who.r(x + i, y + 7 + Math.round(1.6 * Math.sin(i / 3)), 1, 1, '#33413a').r(x + Math.min(15, Math.max(0, i)), y + 10 + (i % 7 === 0 ? 1 : 0), 1, 1, '#33413a')
  for (let i = 0; i < 9; i++) who.r(x - 5 - i, y + 14 + Math.round(1.4 * Math.sin(i / 2)), 1, 1, '#33413a'); who.r(x - 4, y + 9, 1, 5, '#33413a') }
const TANGLE = [[89, 190, AMB], [94, 189, '#7fb08c'], [100, 190, BLUE], [104, 190, AMB], [92, 193, RED], [98, 193, AMB], [103, 193, '#7fb08c'], [80, 197, RED]]
for (const [x, y, c] of TANGLE) who.r(x, y, 2, 2, c)
// one toasts a marshmallow
{ const x = 278, y = 180; who.r(x - 1, y + 16, 18, 1, '#5b2822'); mascot(who, x, y, PINE, PINED); eyes(who, x, y); who.r(x - 4, y + 5, 4, 4, CLAY).r(x + 16, y + 4, 4, 4, CLAY).r(x + 16, y + 4, 1, 4, SHADE); for (let i = 0; i < 14; i++) who.r(x + 19 + i, y + 4 - i, 2, 1, '#a9805c'); who.r(x + 31, y - 14, 4, 4, IVORY).r(x + 34, y - 14, 1, 4, BONE) }
// one reads in the chair, in a nightcap, with its feet over the edge
{ const x = 356, y = 154; mascot(who, x, y, BLUE, BLUED); eyes(who, x, y); who.r(x - 2, y + 8, 2, 4, CLAY).r(x + 16, y + 8, 2, 4, SHADE)
  who.r(x - 1, y + 6, 18, 8, REDD).r(x, y + 5, 8, 8, IVORY).r(x + 8, y + 5, 8, 8, BONE).r(x + 7, y + 5, 2, 9, AMBD); for (const q of [7, 9, 11]) who.r(x + 1, y + q, 5, 1, '#a8a397').r(x + 10, y + q, 5, 1, '#a8a397') }

// ---- the walker, bringing more gifts
const walk = new L(40, 30), wx = 6, v = 11
mascot(walk, wx, v, RED, REDD).r(wx + 16, v + 6, 5, 4, CLAY).r(wx + 16, v + 6, 1, 4, SHADE)
walk.r(wx + 19, v + 2, 13, 9, PINE).r(wx + 29, v + 2, 3, 9, PINED).r(wx + 24, v + 2, 2, 9, AMB).r(wx + 21, v - 5, 9, 7, RED).r(wx + 28, v - 5, 2, 7, REDD).r(wx + 25, v - 5, 1, 7, AMB).r(wx + 23, v - 7, 2, 2, AMB).r(wx + 26, v - 7, 2, 2, AMB).r(wx + 18, v + 8, 5, 3, CLAY)

// ---- firelight: flat, stepped, see-through
const glow = new L(); const disc = (x, y, q) => { for (let j = -q; j < q; j += 2) { const w = Math.round(Math.sqrt(q * q - (j + 1) ** 2) / 2) * 2; glow.r(x - w, y + j, w * 2, 2, AMB) } }
disc(316, 158, 46); disc(62, 142, 44)
const pool = new L(); for (const [x, y, w] of [[316, 182, 60], [316, 188, 40], [62, 194, 46]]) pool.r(x - w, y, w * 2, 5, AMB).r(x - w + 6, y - 2, w * 2 - 12, 9, AMB)

// ---- string lights from the beam, with a gap for the chimney
const LC = [CLAY, AMB, '#7fb08c', '#d9635a'], lights = new L()
for (let s = 0; s < 8; s++) if (s !== 6) for (let i = 0; i < 48; i++) {
  const x = s * 48 + i + 4, y = 32 + Math.round(6 * (1 - ((i - 24) / 24) ** 2)); lights.r(x, y, 1, 1, '#26201c')
  if (i % 11 === 7) lights.r(x, y + 1, 2, 1, '#6b6861').r(x, y + 2, 2, 3, LC[(s * 4 + (i - 7) / 11) % 4])
  if (i === 0) lights.r(x - 1, y - 2, 2, 2, AMBD)
}
const flame = new L(20, 18).r(5, 9, 10, 5, CLAY).r(8, 5, 4, 5, CLAY).r(8, 9, 4, 5, AMB)

const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 270' preserveAspectRatio='xMaxYMax slice'><rect width='480' height='270' fill='#30201a'/><g transform='translate(0 .5)' stroke-width='1' fill='none' shape-rendering='crispEdges'>`
  + big(bg.svg() + `<g opacity='.1'>${glow.svg()}${pool.svg()}</g>` + set.svg() + lights.svg() + at(306, 151, flame.svg()) + who.svg())
  + '</g></svg>'
write('christmas/cabin', svg, [['WALKER', walk]])
