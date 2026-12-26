// Draws the Christmas scene. Run from the mod's folder:
//   node tools/christmas/village.mjs [preview.svg]
// It writes the still village, and the moving mascots' sprites into magic.ts beside it.
// The chat covers the middle, so whatever is worth seeing stands left of x 120 or right of x 270.
// The style is the mascot's: big flat blocks, one color and one darker side, no dithering.
import { AMB, AMBD, BONE, CLAY, H, INK, IVORY, L, PINE, PINED, RED, REDD, SHADE, SN, SND, W, WOOD, WOODD, at, big, random, write } from '../art.mjs'
const rnd = random(11)

// ---- still world, far to near
const bg = new L()
const NIGHT = '#222221'
for (const [x, y, w] of [[92, 34, 34], [98, 31, 18], [150, 62, 44], [160, 59, 20], [262, 44, 40], [272, 41, 16], [12, 74, 30], [20, 71, 12], [214, 88, 36], [318, 72, 26]]) bg.r(x, y, w, 3, NIGHT)
// moon: a stepped disc with a darker side
{ const X = 70, Y = 40; [[6, 10], [3, 16], [1, 20], [1, 20], [0, 22], [0, 22], [0, 22], [1, 20], [1, 20], [3, 16], [6, 10]].forEach(([x, w], j) => { bg.r(X + x, Y + j * 2, w, 2, IVORY); bg.r(X + x + w - (j > 7 ? 7 : 4), Y + j * 2, j > 7 ? 7 : 4, 2, BONE) }); bg.r(X + 5, Y + 6, 4, 4, BONE).r(X + 11, Y + 12, 3, 2, BONE).r(X + 12, Y + 4, 2, 2, BONE).r(X + 5, Y + 15, 2, 2, BONE).r(X - 8, Y + 17, 22, 2, NIGHT).r(X - 2, Y + 15, 9, 2, NIGHT) }
// mountains: steps of three, snow on top, the right side darker
const peak = (cx, top, base) => { for (let y = top; y < base; y += 3) { const h = Math.round((y - top) * 1.15) + 2, j = (y - top) / 3; bg.r(cx - h, y, h * 2, 3, '#2f3035').r(cx + 1, y, h - 1, 3, '#28292d'); if (j < 4) bg.r(cx - h, y, h + 1, 3, '#8b919d').r(cx + 1, y, h - 1, 3, '#666b76'); else if (j < 7) { const q = 7 - j; bg.r(cx - h, y, q * 2, 3, '#8b919d').r(cx - 5 + j - 4, y, q + 1, 3, '#8b919d').r(cx + 4, y, q, 3, '#666b76').r(cx + h - q * 2, y, q * 2, 3, '#666b76') } } }
peak(118, 112, 170); peak(262, 108, 170); peak(172, 98, 170); peak(224, 118, 170); peak(318, 122, 170); peak(16, 116, 170); peak(60, 126, 170)
// A hill wears its snow in bands under the crest, so what stands there has ground.
const crest = (f, step, x) => Math.round(f(Math.floor(x / step) * step) / 2) * 2
const hill = (f, step, body, ...bands) => { for (let x = 0; x < W; x += step) { const y = crest(f, step, x); bg.r(x, y, step, H - y, body); let q = 0; for (const [n, c] of bands) { bg.r(x, y + q, step, n, c); q += n } } }
// The lowest crest under a width: standing there, nothing hangs in the air.
const foot = (f, step, x, w) => { let y = 0; for (let i = x; i < x + w; i++) y = Math.max(y, crest(f, step, i)); return y + 1 }
const pine = (cx, base, n, c, d, snow) => { for (let i = 0; i < n; i++) { const y = base - 2 - (n - i) * 5; [[1 + i, 2], [3 + i, 3]].forEach(([hw, h], k) => { const yy = y + k * 2; bg.r(cx - hw, yy, hw * 2, h, c).r(cx + hw - Math.max(1, hw >> 1), yy, Math.max(1, hw >> 1), h, d) }); if (snow) bg.r(cx - 3 - i, y + 4, 2 + i, 1, snow).r(cx, y + 2, 2, 1, snow) } bg.r(cx - 1, base - 2, 2, 3, d) }
const side = x => Math.min(1, Math.max(0, (Math.abs(x - 196) - 50) / 90))
const f1 = x => 154 - 24 * side(x) + 2 * Math.sin(x / 15)
hill(f1, 6, '#30323a', [1, '#7b818c'], [2, '#5b5f69'], [4, '#454852'], [5, '#393b44'])
// where the far village stands; its trees keep off
const built = [[36, 12], [54, 9], [89, 16], [273, 11], [289, 13], [306, 9], [371, 11]]
for (let x = 4; x < W; x += 7 + rnd() * 9 | 0) if (rnd() < .3 + side(x) && !built.some(([q, w]) => x > q - 2 && x < q + w + 2)) pine(x, Math.round(f1(x)) + 5, 2, '#232625', '#1e2120')
// the village in the valley
const house = (x, y, w, h, lit) => { bg.r(x, y - h, w, h, '#4a3a33').r(x, y - h, 2, h, '#3b2e29'); for (let j = 0; j < 3; j++) bg.r(x - 1 + j * 2, y - h - 1 - j, w + 2 - j * 4, 1, j === 0 ? '#8b919d' : '#a9afba'); lit.forEach(q => bg.r(x + q, y - h + 2, 2, 2, AMB)) }
{ const y = (x, w) => foot(f1, 6, x, w)
  for (const [x, w, h, lit] of [[36, 12, 7, [3, 8]], [54, 9, 6, [4]], [273, 11, 7, [3, 7]], [289, 13, 7, [3, 8]], [306, 9, 6, [4]], [371, 11, 7, [4, 8]]]) house(x, y(x, w), w, h, lit)
  const q = 89, c = y(q, 16); bg.r(q, c - 9, 16, 9, '#4a3a33').r(q, c - 9, 2, 9, '#3b2e29').r(q - 1, c - 10, 18, 1, '#8b919d').r(q + 1, c - 11, 14, 1, '#a9afba').r(q + 4, c - 18, 7, 18, '#54423a').r(q + 4, c - 18, 2, 18, '#3b2e29').r(q + 3, c - 19, 9, 1, '#a9afba').r(q + 5, c - 21, 5, 2, '#8b919d').r(q + 6, c - 24, 3, 3, '#8b919d').r(q + 7, c - 28, 1, 4, AMBD).r(q + 6, c - 27, 3, 1, AMBD).r(q + 7, c - 15, 2, 2, AMB).r(q + 7, c - 5, 2, 5, AMB).r(q + 12, c - 6, 2, 3, AMB) }
const f2 = x => 168 - 11 * side(x) + 1.5 * Math.sin(x / 17)
hill(f2, 8, '#4b4e58', [1, '#9297a3'], [2, '#737883'], [4, '#5c606b'])
// a second house on the near hill
{ const x = 107, y = 168; bg.r(x - 2, y, 27, 1, '#9297a3').r(x - 3, y + 1, 29, 1, '#737883'); for (const [a, k, w] of [[13, 2, 7], [12, 4, 8], [10, 6, 9], [8, 8, 10]]) bg.r(x + a, y + k, w, 2, '#737883'); bg.r(x + 14, y - 23, 4, 8, REDD).r(x + 13, y - 24, 6, 1, SN).r(x, y - 12, 22, 12, '#6e4a3a').r(x, y - 12, 3, 12, '#533629'); for (const j of [9, 5]) bg.r(x, y - j, 22, 1, '#533629')
  ;[[-2, 26], [1, 20], [4, 14], [7, 8]].forEach(([q, w], j) => bg.r(x + q, y - 14 - j * 2, w, 2, SN).r(x + q + w - 4, y - 14 - j * 2, 4, 2, SND)); bg.r(x + 5, y - 9, 5, 5, INK).r(x + 6, y - 8, 3, 3, AMB).r(x + 14, y - 9, 5, 9, PINED).r(x + 17, y - 5, 1, 1, AMB) }
for (const [x, n] of [[3, 4], [13, 3], [22, 4], [31, 3], [89, 3], [101, 3], [133, 3], [146, 2], [172, 2], [204, 2], [236, 2], [252, 3], [264, 4], [276, 3], [288, 4], [301, 3], [313, 4], [378, 4]]) pine(x, Math.round(f2(x)) + 6 + n % 3, n, '#2f4238', '#26352e', '#7b818c')
// near snow, in flat drifts
const f3 = x => 178 + 1.6 * Math.sin(x / 50 + .6)
hill(f3, 12, '#8e929d', [1, '#d5d8de'])
for (let x = 0; x < W; x += 12) { const y = 189 + 2 * Math.round(1.3 * Math.sin(x / 36 + 2)); bg.r(x, y, 12, H - y, '#7f838e').r(x, y + 9, 12, H, '#70747f').r(x, y + 18, 12, H, '#5f636d') }
for (let i = 0; i < 34; i++) { const x = rnd() * W | 0, y = 184 + rnd() * 30 | 0; bg.r(x, y, 3 + rnd() * 5 | 0, 1, y < 196 ? '#b4b8c2' : '#9297a3') }
// the frozen pond
{ const X = 268, Y = 183; [[8, 34], [3, 44], [0, 50], [0, 50], [2, 46], [7, 36]].forEach(([x, w], j) => bg.r(X + x, Y + j * 2, w, 2, '#5d7f9c')); bg.r(X + 8, Y - 1, 34, 1, SN).r(X + 3, Y + 1, 5, 1, SN).r(X + 42, Y + 1, 5, 1, SN).r(X, Y + 3, 3, 1, SN).r(X + 47, Y + 3, 3, 1, SN).r(X + 7, Y + 11, 36, 1, '#4b6a85'); for (const [x, y, w] of [[8, 4, 8], [12, 5, 4], [28, 3, 7], [34, 7, 9], [16, 9, 9]]) bg.r(X + x, Y + y, w, 1, '#9dbfd8') }
// fences with snow on the posts
const fence = (x, n, y) => { bg.r(x, y - 5, n * 7 - 4, 1, WOOD).r(x, y - 2, n * 7 - 4, 1, WOODD); for (let i = 0; i < n; i++) bg.r(x + i * 7, y - 7, 2, 8, WOOD).r(x + i * 7, y - 7, 1, 8, WOODD).r(x + i * 7 - 1, y - 8, 4, 1, SN) }
fence(98, 5, 181); fence(272, 6, 181)
// two bullfinches
for (const [x, y] of [[119, 170], [287, 170]]) bg.r(x, y, 4, 3, '#d9635a').r(x - 1, y, 3, 1, '#8d9099').r(x - 2, y + 1, 3, 1, '#6e7079').r(x + 2, y - 1, 2, 1, INK).r(x + 3, y, 1, 1, INK)
// cabin
{ const x = 40, y = 180, h = 25, w = 46
  bg.r(x + 31, y - 47, 7, 20, REDD).r(x + 36, y - 47, 2, 20, '#842f29'); for (const [a, q] of [[32, 45], [34, 42], [32, 39]]) bg.r(x + a, y - q, 3, 1, '#7d2e28'); bg.r(x + 30, y - 49, 9, 2, SN).r(x + 36, y - 49, 3, 2, SND)
  bg.r(x, y - h, w, h, WOOD).r(x, y - h, 5, h, WOODD); for (let j = 4; j < h; j += 4) bg.r(x, y - j, w, 1, WOODD); for (let j = 2; j < h; j += 4) bg.r(x + 1, y - j, 2, 1, '#a9805c')
  ;[[-4, 54], [-1, 48], [3, 40], [7, 32], [11, 24], [15, 16]].forEach(([a, q], j) => bg.r(x + a, y - h - 2 - j * 2, q, 2, SN).r(x + a + q - 8, y - h - 2 - j * 2, 8, 2, SND))
  for (const [a, q] of [[-4, 3], [-1, 1], [4, 2], [8, 1], [13, 3], [18, 1], [24, 2], [30, 1], [35, 3], [41, 1], [46, 2]]) bg.r(x + a, y - h, 1, q, a > 36 ? SND : SN)
  // the gable: planks under the snow, with the roof's dark edge between them
  const gable = [[3, 40], [7, 32], [11, 24], [15, 16]]
  gable.forEach(([a, q], j) => { const top = y - h - 4 - j * 2, up = gable[j + 1]; bg.r(x + a, top, q, 2, '#533629').r(x + a + 1, top + 1, q - 2, 1, WOOD); if (up) bg.r(x + up[0], top, up[1], 1, WOODD) })
  bg.r(x + 20, y - 34, 6, 6, INK).r(x + 21, y - 33, 4, 4, AMB).r(x + 19, y - 28, 8, 1, SN)
  for (const a of [8, 35]) { const q = a > 20 ? 8 : 10; bg.r(x + a, y - 17, q, 9, INK).r(x + a + 1, y - 16, q - 2, 7, AMB).r(x + a + (q >> 1), y - 16, 1, 7, INK).r(x + a + 1, y - 13, q - 2, 1, INK).r(x + a - 1, y - 8, q + 2, 1, SN).r(x + a + 1, y - 16, 1, 3, RED).r(x + a + q - 2, y - 16, 1, 3, RED) }
  bg.r(x + 21, y - 17, 11, 17, INK).r(x + 22, y - 16, 9, 16, RED).r(x + 29, y - 16, 2, 16, REDD).r(x + 24, y - 14, 4, 4, PINE).r(x + 25, y - 13, 2, 2, RED).r(x + 25, y - 10, 2, 1, IVORY).r(x + 29, y - 7, 1, 1, AMB).r(x + 19, y, 15, 1, '#b4b8c2').r(x + 18, y + 1, 17, 1, '#a0a4af')
  // woodpile and a sledge on the wall
  for (const [a, q] of [[47, 0], [50, 0], [53, 0], [48, 3], [51, 3], [50, 6]]) bg.r(x + a, y - 3 - q, 3, 3, '#a9805c').r(x + a + 1, y - 2 - q, 1, 1, WOODD); bg.r(x + 50, y - 10, 3, 1, SN).r(x + 48, y - 7, 2, 1, SN).r(x + 53, y - 7, 1, 1, SN).r(x + 47, y - 4, 1, 1, SN).r(x + 54, y - 4, 2, 1, SN)
  // the path from the door
  for (const [a, q, k] of [[21, 3, 10], [22, 6, 12], [25, 9, 13], [29, 12, 15], [34, 15, 18]]) bg.r(x + a, y + q, k, 1, '#aeb2bc') }
// lamp posts
const lamps = [[136, 183], [262, 183]]
for (const [x, y] of lamps) bg.r(x, y - 28, 2, 28, '#3a3935').r(x - 1, y - 2, 4, 2, '#3a3935').r(x - 2, y - 35, 6, 7, '#3a3935').r(x - 1, y - 34, 4, 5, AMB).r(x - 3, y - 36, 8, 1, SN).r(x - 1, y - 37, 4, 1, SN).r(x - 2, y - 24, 6, 1, PINE).r(x, y - 23, 2, 2, RED)
// the big tree
const TX = 346, TB = 183
bg.r(TX - 4, TB - 5, 8, 7, WOODD).r(TX - 4, TB - 5, 3, 7, WOOD)
const tiers = [[2, 5, 8], [5, 8, 12], [8, 12, 16], [12, 16, 20], [16, 20, 24]]
tiers.forEach((t, i) => t.forEach((hw, j) => { const y = TB - 80 + i * 15 + j * 5, k = Math.ceil(hw / 3)
  bg.r(TX - hw, y, hw * 2, 5, PINE).r(TX + k, y, hw - k, 5, PINED)
  for (let q = -hw + 3; q < hw - 2; q += 6) if (q + (j * 2 + i) % 5 + 2 <= hw) bg.r(TX + q + (j * 2 + i) % 5, y + 3, 2, 1, q < k ? '#5f9573' : '#456f57')
  if (j === 0 && i) bg.r(TX - hw - 1, y, hw * 2 + 2, 1, '#2f5240')
  if (j === 2) bg.r(TX - hw, y + 3, 6 + i, 2, SN).r(TX - hw + 1, y + 2, 3 + i, 1, SN).r(TX - 1 - i, y + 4, 4 + i, 1, SN).r(TX + hw - 5 - i, y + 3, 5 + i, 2, SND)
  // a garland, falling to the right
  if (j === 1) for (let q = -hw; q < hw; q++) bg.r(TX + q, y + 1 + Math.round((q + hw) / hw * 1.6), 1, 1, q < k ? AMB : AMBD) }))
for (const [x, y, c] of [[-4, 12, RED], [3, 26, '#7ea6c9'], [-9, 27, IVORY], [-2, 41, RED], [9, 42, IVORY], [-13, 43, '#7ea6c9'], [2, 57, IVORY], [-10, 58, RED], [14, 57, RED], [-18, 73, IVORY], [-5, 72, '#7ea6c9'], [8, 73, RED], [18, 73, IVORY]]) bg.r(TX + x, TB - 80 + y, 3, 3, c).r(TX + x, TB - 80 + y, 1, 1, '#ffffff')
const gift = (x, y, w, h, c, d, rb) => bg.r(x, y - h, w, h, c).r(x + w - 2, y - h, 2, h, d).r(x + (w >> 1) - 1, y - h, 2, h, rb).r(x, y - h + 2, w, 1, d).r(x + (w >> 1) - 3, y - h - 1, 2, 1, rb).r(x + (w >> 1) + 1, y - h - 1, 2, 1, rb)
gift(328, 187, 8, 6, AMB, AMBD, RED); gift(364, 186, 7, 6, '#6f94b5', '#547491', IVORY); gift(376, 187, 7, 9, PINE, PINED, AMB); gift(369, 191, 11, 8, RED, REDD, IVORY)
// ladder at the tree
for (let y = 146; y < 186; y += 4) bg.r(322, y + 2, 5, 1, '#a9805c'); bg.r(321, 143, 1, 43, WOOD).r(327, 143, 1, 43, WOOD)
const star = new L(); star.r(TX - 1, TB - 90, 2, 10, AMB).r(TX - 5, TB - 87, 10, 2, AMB).r(TX - 3, TB - 88, 6, 5, AMB).r(TX + 2, TB - 87, 3, 2, AMBD).r(TX - 4, TB - 83, 2, 2, AMB).r(TX + 2, TB - 83, 2, 2, AMBD)
// rocks, twigs and a dark pine close by
for (const [x, y, w] of [[126, 190, 9], [196, 200, 8], [256, 196, 10], [8, 194, 9], [44, 198, 8]]) bg.r(x, y - 3, w, 4, '#55585f').r(x + w - 3, y - 3, 3, 4, '#44464c').r(x, y - 4, w - 1, 2, SN)
for (const [x, y] of [[116, 199], [226, 194], [316, 202], [60, 206], [330, 205], [158, 196]]) bg.r(x, y - 4, 1, 5, WOOD).r(x + 2, y - 3, 1, 4, WOODD).r(x + 1, y - 5, 1, 2, WOOD).r(x + 3, y - 5, 1, 2, WOODD)

// ---- lamplight: flat, stepped, see-through
const glow = new L(); for (const [x, y, q] of [[137, 151, 12], [263, 151, 12], [102, 184, 16]]) for (let j = -q; j < q; j += 2) { const w = Math.round(Math.sqrt(q * q - (j + 1) ** 2) / 2) * 2; glow.r(x - w, y + j, w * 2, 2, AMB) }
const pool = new L(); for (const [x, y, w] of [[137, 184, 14], [263, 184, 12], [102, 190, 22], [66, 182, 14], [346, 186, 30]]) pool.r(x - w, y, w * 2, 3, AMB).r(x - w + 4, y - 1, w * 2 - 8, 5, AMB)

// ---- lights
const LC = [CLAY, AMB, '#7fb08c', '#d9635a'], lt = LC.map(() => new L()), wire = new L(); let n = 0
for (let s = -1; s < 7; s++) for (let i = 0; i < 64; i++) {
  const x = s * 64 + i + 6, y = 17 + Math.round(8 * (1 - ((i - 32) / 32) ** 2)); wire.r(x, y, 1, 1, '#45433f')
  if (i % 11 === 5) { const k = n++ % 4; wire.r(x, y + 1, 2, 1, '#6b6861'); lt[k].r(x, y + 2, 2, 3, LC[k]) }
  if (i === 0) wire.r(x - 1, y - 1, 3, 3, '#6b6861')
}
for (const [x, y] of [[-1, 8], [4, 16], [-6, 21], [-1, 30], [7, 32], [-11, 36], [4, 46], [-6, 50], [14, 47], [-15, 51], [-1, 64], [8, 65], [-13, 66], [17, 66]]) { const k = n++ % 4; lt[k].r(TX + x, TB - 80 + y, 2, 2, LC[k]) }
for (let i = 0; i < 9; i++) { const k = n++ % 4; lt[k].r(42 + i * 5, 156 + i % 2, 2, 2, LC[k]) }

// ---- small mascots: one block of theirs is one cell
const kid = (cap, capd, eyed = true) => { const l = new L(20, 18), x = 6, y = 6; l.r(x, y, 8, 6, CLAY); for (const q of [0, 2, 5, 7]) l.r(x + q, y + 6, 1, 2, CLAY); if (eyed) l.r(x + 1, y + 1, 1, 1, INK).r(x + 6, y + 1, 1, 1, INK); l.r(x - 1, y - 1, 10, 1, IVORY).r(x, y - 3, 8, 2, cap).r(x + 2, y - 4, 5, 1, cap).r(x + 6, y - 3, 2, 2, capd).r(x + 7, y - 5, 2, 2, IVORY); return l }
const skater = kid('#6f94b5', '#547491', false).r(4, 9, 2, 2, CLAY).r(14, 7, 2, 2, CLAY).r(6, 11, 8, 1, '#6f94b5').r(5, 14, 4, 1, '#d5d8de').r(11, 14, 4, 1, '#d5d8de')
const camper = kid(PINE, PINED).r(14, 9, 2, 2, CLAY).r(4, 9, 2, 2, CLAY).r(16, 9, 3, 1, '#a9805c').r(18, 8, 2, 2, IVORY)
const helper = kid(RED, REDD).r(4, 8, 2, 2, CLAY).r(14, 7, 3, 2, CLAY)
const bauble = new L(20, 18).r(16, 9, 3, 3, AMB).r(16, 9, 1, 1, '#ffffff').r(17, 8, 1, 1, '#6b6861')
const log = new L(40, 12).r(0, 4, 14, 4, WOOD).r(0, 4, 3, 4, '#a9805c').r(1, 5, 1, 2, WOODD).r(3, 7, 11, 1, WOODD).r(3, 3, 9, 1, SN)
const pit = new L(20, 18).r(3, 14, 14, 2, WOODD).r(5, 13, 10, 1, WOOD).r(1, 15, 3, 2, '#55585f').r(16, 15, 3, 2, '#55585f').r(6, 16, 3, 2, '#6a6d75').r(11, 16, 3, 2, '#55585f')
const fire = new L(20, 18).r(6, 9, 8, 4, CLAY).r(8, 6, 4, 4, CLAY).r(8, 9, 4, 4, AMB)

// ---- the mascot, one block of it is two cells; its left hand pats the snowman
const mascot = new L(50, 40), X = 12, Y = 12
mascot.r(X, Y, 16, 12, CLAY); for (const x of [0, 4, 10, 14]) mascot.r(X + x, Y + 12, 2, 4, CLAY)
mascot.r(X + 16, Y + 3, 4, 4, CLAY).r(X + 16, Y + 3, 1, 4, SHADE)
mascot.r(X - 1, Y - 2, 18, 2, IVORY).r(X + 1, Y - 4, 14, 2, RED).r(X + 2, Y - 6, 11, 2, RED).r(X + 1, Y - 8, 9, 2, RED).r(X, Y - 6, 4, 2, REDD).r(X - 1, Y - 8, 4, 2, REDD).r(X + 1, Y - 4, 2, 2, REDD).r(X - 3, Y - 10, 4, 4, IVORY).r(X - 3, Y - 10, 1, 4, BONE)
const eyes = new L(50, 40).r(X + 1, Y + 2, 2, 2, INK).r(X + 12, Y + 2, 2, 2, INK)
const arm = new L(50, 40).r(X - 3, Y + 4, 3, 4, CLAY)
const stick = new L(50, 40).r(X + 18, Y - 2, 1, 5, '#9a968c').r(X + 17, Y - 5, 3, 3, AMB)

// ---- the snowman of the app's own holiday picture: steps, and a blue shade on its left
const sm = new L(20, 28)
sm.r(4, 6, 9, 6, SND).r(3, 12, 11, 5, SND).r(2, 17, 13, 3, SND).r(1, 20, 14, 3, SND).r(0, 23, 16, 3, SND)
sm.r(6, 6, 7, 5, SN).r(7, 11, 4, 1, SN).r(6, 13, 8, 5, SN).r(8, 18, 4, 1, SN).r(4, 20, 11, 3, SN).r(5, 23, 11, 2, SN)
sm.r(6, 0, 5, 5, '#55554d').r(3, 5, 11, 1, '#6e6f6a').r(7, 7, 1, 1, INK).r(11, 7, 1, 1, INK).r(10, 8, 5, 1, '#f08a5d').r(10, 13, 1, 1, INK).r(10, 15, 1, 1, INK)

// ---- the same mascot turned to the right, clearing snow
const walk = new L(52, 30), wx = 6, v = 11
walk.r(wx, v, 16, 12, CLAY).r(wx - 4, v + 5, 4, 4, CLAY).r(wx - 1, v + 5, 1, 4, SHADE)
walk.r(wx - 1, v - 2, 18, 2, IVORY).r(wx + 1, v - 4, 14, 2, RED).r(wx + 2, v - 6, 11, 2, RED).r(wx + 1, v - 8, 9, 2, RED).r(wx, v - 6, 4, 2, REDD).r(wx - 1, v - 8, 4, 2, REDD).r(wx + 1, v - 4, 2, 2, REDD).r(wx - 3, v - 10, 4, 4, IVORY).r(wx - 3, v - 10, 1, 4, BONE)
for (let i = 0; i < 9; i++) walk.r(wx + 17 + i, v + 5 + i, 2, 1, '#a9805c')
walk.r(wx + 16, v + 5, 4, 4, CLAY).r(wx + 16, v + 5, 1, 4, SHADE)
walk.r(wx + 27, v + 11, 9, 4, SN).r(wx + 29, v + 9, 5, 2, SN).r(wx + 34, v + 12, 4, 3, SND)
walk.r(wx + 25, v + 12, 2, 4, '#9a9994').r(wx + 25, v + 15, 11, 1, '#9a9994')

// ---- sleigh
const sl = new L(62, 18), DEER = '#96694f', DEERD = '#74503c'
sl.r(1, 9, 14, 4, RED).r(0, 6, 3, 5, REDD).r(1, 14, 16, 1, AMBD).r(16, 13, 1, 1, AMBD).r(3, 13, 1, 1, AMBD).r(12, 13, 1, 1, AMBD).r(3, 5, 4, 4, WOOD).r(3, 5, 1, 4, WOODD)
sl.r(7, 4, 6, 5, CLAY).r(8, 5, 1, 1, INK).r(11, 5, 1, 1, INK).r(7, 3, 6, 1, IVORY).r(8, 1, 4, 2, RED).r(6, 1, 2, 2, IVORY).r(15, 10, 34, 1, '#6b6861')
for (const x of [22, 34, 46]) sl.r(x, 8, 7, 4, DEER).r(x, 8, 2, 4, DEERD).r(x + 6, 5, 4, 4, DEER).r(x + 8, 6, 1, 1, INK).r(x + 6, 2, 1, 3, AMBD).r(x + 8, 2, 1, 3, AMBD).r(x + 5, 2, 1, 1, AMBD).r(x + 9, 2, 1, 1, AMBD).r(x, 12, 1, 2, DEERD).r(x + 2, 12, 1, 2, DEER).r(x + 4, 12, 1, 2, DEER).r(x + 6, 12, 1, 2, DEER)
sl.r(56, 7, 1, 1, '#ff6b57')
const smoke = new L(8, 6).r(1, 0, 5, 5, '#6f6d69').r(0, 1, 7, 3, '#6f6d69')

// ---- snow and stars, on the finer grid so words stay readable
const flakes = (count, z, c) => { const l = new L(480, 270); for (let i = 0; i < count; i++) l.r(rnd() * 480 | 0, rnd() * 268 | 0, z, z, c); return l.svg() }
const F = [flakes(60, 1, '#77767a')]
const stars = new L(480, 270); for (let i = 0; i < 45; i++) { const x = rnd() * 480 | 0, y = 30 + rnd() * 130 | 0; if (Math.hypot(x - 101, y - 64) > 24) stars.r(x, y, 1, 1, '#6a6863') }

const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 270' preserveAspectRatio='xMaxYMax slice'><rect width='480' height='270' fill='#191918'/><g transform='translate(0 .5)' stroke-width='1' fill='none' shape-rendering='crispEdges'>`
  + stars.svg()
  + big(bg.svg())
  + F[0]
  + big(`<g opacity='.11'>${glow.svg()}${pool.svg()}</g>`
    + wire.svg() + lt.map(l => l.svg()).join('') + star.svg()
    + at(72, 184, log.svg()) + at(70, 175, camper.svg())
    + at(92, 175, pit.svg() + fire.svg())
    + at(314, 132, helper.svg() + bauble.svg())
    + at(334, 172, sm.svg())
    + at(338, 170, mascot.svg() + stick.svg() + eyes.svg() + arm.svg()))
  + '</g></svg>'

write('christmas/village', svg, [['WALKER', walk], ['SLEIGH', sl], ['SKATER', skater]])
