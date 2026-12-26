// Draws the Christmas train from inside. Run from the mod's folder:
//   node tools/christmas/train.mjs [preview.svg]
// It writes the still carriage. The country outside the windows is drawn by magic.ts beside it,
// over the resting one here, so nothing may stand in front of the glass but what magic.ts knows of.
// The chat covers the middle: a table stands left of x 110, the seats right of x 264.
// The style is the mascot's: big flat blocks, one color and one darker side, no dithering.
import { AMB, AMBD, BONE, CLAY, H, INK, IVORY, L, PINE, PINED, RED, REDD, SHADE, SN, SND, W, WOOD, WOODD, beanie, big, eyes, gift, mascot, santa, write } from '../art.mjs'
const BLUE = '#6f94b5', BLUED = '#547491', GOLD = '#d9a94e', GOLDD = '#a88036', PLUM = '#4b2434', PLUMD = '#3a1b29', PLUML = '#5d3043', IRON = '#3b3a44', IROND = '#292831'

// ---- the wall: plum panels between walnut posts, a brass line, and a carpet
const bg = new L()
bg.r(0, 0, W, 162, PLUM)
bg.r(0, 0, W, 16, '#5b3a2c').r(0, 13, W, 3, WOODD).r(0, 0, W, 2, WOOD); for (let x = 22; x < W; x += 48) bg.r(x, 3, 20, 8, '#4a2e23').r(x, 3, 20, 1, '#38221a').r(x, 10, 20, 1, WOOD)
for (let x = 0; x < W; x += 8) bg.r(x, 16, 1, 104, PLUMD).r(x + 4, 16, 1, 104, PLUML)
bg.r(0, 120, W, 42, '#5b3a2c').r(0, 120, W, 1, GOLD).r(0, 121, W, 2, GOLDD).r(0, 159, W, 3, '#38221a'); for (let x = 6; x < W; x += 32) bg.r(x, 128, 26, 27, '#4a2e23').r(x, 128, 26, 1, '#38221a').r(x, 154, 26, 1, WOOD)
bg.r(0, 162, W, 54, '#54362a').r(0, 162, W, 1, '#38221a'); for (let y = 172; y < H; y += 11) bg.r(0, y, W, 1, '#462c22')
bg.r(0, 180, W, 30, '#7d2f33').r(0, 180, W, 2, GOLDD).r(0, 208, W, 2, GOLDD).r(0, 183, W, 1, '#94414a').r(0, 206, W, 1, '#94414a'); for (let x = 8; x < W; x += 24) bg.r(x, 193, 8, 3, '#94414a').r(x + 2, 191, 4, 7, '#94414a').r(x + 3, 193, 2, 3, GOLD)

// ---- the windows, and the country at rest in them
const WINDOWS = [[12, 84], [116, 68], [200, 68], [288, 84]], TOP = 46, TALL = 66
const hills = x => 92 + Math.round(5 * Math.sin(x / 26) + 3 * Math.sin(x / 11))
// one peak every 58 cells: how far from its middle, in steps of two
const side = x => Math.floor((((x % 58) + 58) % 58) / 2) * 2 - 28
const far = x => 66 + Math.round(Math.abs(side(x)) * .9)
for (const [x, w] of WINDOWS) {
  bg.r(x - 5, TOP - 5, w + 10, TALL + 10, WOOD).r(x - 5, TOP - 5, w + 10, 1, '#a0705a').r(x + w + 2, TOP - 4, 3, TALL + 9, WOODD).r(x - 5, TOP + TALL + 2, w + 10, 3, WOODD).r(x - 1, TOP - 1, w + 2, TALL + 2, GOLDD)
  ;[[0, '#1a2140'], [16, '#242d52'], [30, '#343a66'], [40, '#4a4676']].forEach(([y, c]) => bg.r(x, TOP + y, w, TALL - y, c))
  for (let i = x; i < x + w; i++) { const m = far(i), h = hills(i); const cap = 77 + (Math.floor(side(i) / 4) % 2 ? 3 : 0), right = side(i) > 0; bg.r(i, m, 1, TOP + TALL - m, right ? '#4b5080' : '#5a5f8c').r(i, m, 1, Math.max(0, cap - m), right ? '#8d97c0' : '#b9c2e0').r(i, h, 1, TOP + TALL - h, '#8f9ec8').r(i, h, 1, 2, '#cfd9ee').r(i, 104, 1, 8, '#c3cfe6').r(i, 104, 1, 1, '#eef3fb') }
  bg.r(x - 7, TOP + TALL + 4, w + 14, 4, '#a0705a').r(x - 7, TOP + TALL + 7, w + 14, 1, WOODD)
}
const set = new L(), who = new L()
// curtains, tied back beside the glass, and a rail
for (const [x, w] of WINDOWS) { set.r(x - 12, 36, w + 24, 2, GOLD).r(x - 14, 35, 3, 4, AMB).r(x + w + 11, 35, 3, 4, AMB)
  for (const [a, s] of [[x - 11, 1], [x + w + 2, -1]]) set.r(a, 38, 9, 62, RED).r(a + 2, 38, 1, 62, REDD).r(a + 5, 38, 1, 62, REDD).r(a + (s > 0 ? 0 : 7), 38, 2, 62, REDD).r(a, 82, 9, 3, AMB).r(a, 100, 9, 2, GOLD)
  set.r(x - 2, 38, w + 4, 3, RED).r(x - 2, 41, w + 4, 1, REDD); for (let i = x; i < x + w - 4; i += 12) set.r(i + 2, 38, 8, 5, RED).r(i + 3, 43, 6, 1, GOLD) }
// ---- luggage racks: brass rails, and what the passengers brought
const rack = (x, w) => { set.r(x, 32, w, 2, GOLD).r(x, 33, w, 1, GOLDD).r(x + 4, 26, 1, 6, GOLDD).r(x + w - 5, 26, 1, 6, GOLDD).r(x, 27, w, 1, GOLD) }
rack(8, 92); rack(284, 92)
set.r(14, 19, 24, 13, WOOD).r(34, 19, 4, 13, WOODD).r(23, 17, 6, 2, WOODD).r(17, 19, 2, 13, AMBD).r(31, 19, 2, 13, AMBD).r(22, 24, 4, 4, RED); gift(set, 42, 22, 14, 10, PINE, PINED, AMB)
set.r(60, 21, 18, 11, BLUE).r(75, 21, 3, 11, BLUED).r(66, 19, 6, 2, BLUED).r(60, 26, 18, 1, BLUED).r(68, 25, 2, 3, AMB); set.r(81, 24, 14, 8, '#c9a27a').r(92, 24, 3, 8, '#a07c58').r(86, 24, 2, 8, WOODD)
gift(set, 290, 20, 12, 12, RED, REDD, IVORY); set.r(306, 22, 26, 10, '#7a4a3a').r(328, 22, 4, 10, '#5d3629').r(315, 20, 7, 2, '#5d3629').r(309, 22, 2, 10, AMBD).r(324, 22, 2, 10, AMBD).r(313, 25, 5, 4, PINE); set.r(337, 26, 32, 2, RED).r(337, 29, 32, 2, RED).r(366, 24, 4, 2, RED).r(368, 28, 4, 1, RED).r(350, 25, 2, 7, INK); gift(set, 352, 17, 10, 8, BLUE, BLUED, AMB)
// ---- brass lamps on the posts
for (const x of [106, 192, 276]) set.r(x - 1, 60, 3, 12, GOLD).r(x + 1, 60, 1, 12, GOLDD).r(x - 3, 70, 7, 2, GOLDD).r(x - 3, 52, 7, 8, AMB).r(x - 2, 50, 5, 2, AMB).r(x + 2, 52, 2, 8, '#ffe2a0').r(x - 2, 78, 5, 3, PINE).r(x - 3, 76, 7, 2, PINE).r(x - 1, 77, 3, 3, RED)

// ---- the table: two at cocoa and cards
const seat = (x, w, y, tall) => { set.r(x, y - tall, w, tall, '#2f5a52').r(x, y - tall, w, 2, '#457a6f').r(x + w - 3, y - tall + 2, 3, tall - 2, '#234640'); for (let j = 8; j < tall - 6; j += 10) for (let i = 5; i < w - 4; i += 9) set.r(x + i, y - tall + j, 1, 1, GOLD) }
seat(2, 24, 172, 52); seat(82, 24, 172, 52); set.r(2, 160, 28, 6, '#457a6f').r(2, 166, 28, 8, '#2f5a52').r(78, 160, 28, 6, '#457a6f').r(78, 166, 28, 8, '#2f5a52').r(4, 174, 3, 4, WOODD).r(25, 174, 3, 4, WOODD).r(80, 174, 3, 4, WOODD).r(101, 174, 3, 4, WOODD)
{ const y = 144; for (const [x, hat, c, d] of [[12, santa, RED, REDD], [80, beanie, BLUE, BLUED]]) { who.r(x, y, 16, 12, CLAY); for (const q of [0, 4, 10, 14]) who.r(x + q, y + 12, 2, 4, CLAY); hat(who, x, y, c, d); eyes(who, x, y) }
  who.r(28, y + 5, 5, 3, CLAY).r(75, y + 5, 5, 3, CLAY)
  who.r(32, 153, 44, 3, '#a0705a').r(32, 155, 44, 1, WOODD).r(52, 156, 4, 20, WOODD).r(46, 176, 16, 2, WOODD)
  who.r(36, 148, 5, 5, IVORY).r(39, 148, 2, 5, BONE).r(41, 149, 1, 3, BONE).r(66, 148, 5, 5, RED).r(69, 148, 2, 5, REDD).r(65, 149, 1, 3, REDD)
  // cards in hand and on the table, and a bowl of oranges
  who.r(31, 144, 3, 5, IVORY).r(33, 143, 3, 5, IVORY).r(34, 145, 1, 1, RED).r(74, 144, 3, 5, IVORY).r(72, 143, 3, 5, IVORY).r(73, 145, 1, 1, INK).r(46, 150, 14, 3, BLUE).r(57, 150, 3, 3, BLUED).r(47, 147, 4, 3, '#e58b3a').r(51, 146, 4, 4, '#e58b3a').r(55, 147, 4, 3, '#c97226') }
// ---- the trolley in the aisle
{ const x = 44; bg.r(x - 2, 211, 44, 1, '#38221a'); who.r(x, 184, 36, 3, GOLD).r(x, 186, 36, 1, GOLDD).r(x + 1, 187, 2, 20, GOLDD).r(x + 33, 187, 2, 20, GOLDD).r(x, 199, 36, 3, WOOD).r(x, 201, 36, 1, WOODD).r(x + 1, 207, 5, 5, IRON).r(x + 30, 207, 5, 5, IRON).r(x + 3, 209, 1, 1, BONE).r(x + 32, 209, 1, 1, BONE).r(x - 3, 180, 3, 2, GOLD).r(x - 1, 181, 2, 5, GOLDD)
  // teapot, cake, cups, and a tin below
  who.r(x + 3, 176, 10, 8, IVORY).r(x + 11, 176, 2, 8, BONE).r(x + 6, 174, 4, 2, RED).r(x + 13, 177, 2, 2, IVORY).r(x + 14, 176, 2, 1, IVORY).r(x + 4, 179, 6, 2, RED).r(x + 18, 178, 12, 6, '#7a4a32').r(x + 18, 176, 12, 3, SN).r(x + 20, 179, 1, 1, SN).r(x + 25, 179, 2, 2, SN).r(x + 23, 174, 2, 2, RED).r(x + 17, 183, 14, 1, IVORY)
  who.r(x + 5, 194, 4, 5, IVORY).r(x + 11, 194, 4, 5, IVORY).r(x + 8, 194, 1, 5, BONE).r(x + 14, 194, 1, 5, BONE).r(x + 19, 191, 12, 8, PINE).r(x + 28, 191, 3, 8, PINED).r(x + 19, 193, 12, 2, AMB)
  mascot(who, 20, 194); bg.r(18, 210, 20, 1, '#38221a'); eyes(who, 20, 194); who.r(20, 201, 16, 5, IVORY).r(32, 201, 4, 5, BONE).r(36, 192, 6, 3, CLAY).r(19, 191, 18, 3, IVORY).r(22, 189, 12, 2, RED).r(30, 189, 4, 2, REDD) }

// ---- the long seat: one looks out, one sleeps under a blanket
seat(280, 100, 174, 54); set.r(278, 160, 104, 6, '#457a6f').r(278, 166, 104, 9, '#2f5a52').r(378, 162, 4, 13, '#234640').r(282, 175, 4, 4, WOODD).r(373, 175, 4, 4, WOODD).r(328, 175, 4, 4, WOODD)
// seen from behind, on the seat with its nose to the glass: magic.ts leaves its place free
{ const x = 300, y = 104; for (const q of [0, 4, 10, 14]) who.r(x + q, y + 12, 2, 4, SHADE); who.r(x, y, 16, 12, CLAY).r(x + 13, y, 3, 12, SHADE).r(x - 3, y + 2, 3, 3, CLAY).r(x + 16, y + 2, 3, 3, SHADE).r(x - 1, y - 2, 18, 2, IVORY).r(x, y - 5, 16, 3, PINE).r(x + 2, y - 7, 12, 2, PINE).r(x + 12, y - 5, 4, 3, PINED).r(x + 6, y - 10, 4, 3, IVORY).r(x, y + 5, 16, 2, AMB).r(x + 3, y + 7, 3, 5, AMBD) }
{ const x = 340, y = 148; who.r(x, y, 16, 12, CLAY); beanie(who, x, y, BLUE, BLUED); who.r(x + 2, y + 4, 3, 1, INK).r(x + 11, y + 4, 3, 1, INK).r(x - 2, y + 6, 24, 11, RED).r(x + 18, y + 6, 4, 11, REDD); for (let i = 0; i < 24; i += 6) who.r(x - 2 + i, y + 6, 2, 11, IVORY); who.r(x - 2, y + 10, 24, 2, PINE).r(x - 2, y + 17, 24, 1, REDD) }
// a guitar case and a parcel on the seat beside
gift(set, 364, 146, 13, 14, PINE, PINED, AMB)
who.r(284, 148, 9, 12, '#7a4a32').r(290, 148, 3, 12, '#5d3629').r(286, 146, 4, 2, '#5d3629').r(286, 151, 3, 3, AMB)
// ---- the conductor checks the watch
{ const x = 280, y = 190; bg.r(x - 2, 206, 22, 1, '#38221a'); mascot(who, x, y); eyes(who, x, y); who.r(x, y + 6, 16, 6, '#2b3f63').r(x + 12, y + 6, 4, 6, '#20304d').r(x + 7, y + 7, 1, 1, AMB).r(x + 7, y + 9, 1, 1, AMB).r(x + 7, y + 11, 1, 1, AMB)
  who.r(x - 1, y - 1, 18, 2, INK).r(x + 1, y - 6, 14, 5, '#2b3f63').r(x + 12, y - 6, 3, 5, '#20304d').r(x, y - 8, 16, 2, '#2b3f63').r(x + 1, y - 3, 14, 1, RED).r(x + 6, y - 6, 4, 3, AMB)
  who.r(x - 4, y + 3, 4, 3, CLAY).r(x + 16, y + 5, 4, 3, CLAY).r(x + 18, y - 3, 8, 8, GOLD).r(x + 19, y - 2, 6, 6, IVORY).r(x + 21, y - 1, 1, 3, INK).r(x + 22, y + 1, 2, 1, INK).r(x + 21, y - 4, 2, 1, GOLDD) }
// ---- a small tree in a bucket, with parcels round it
{ const cx = 362, base = 206; bg.r(cx - 16, 212, 34, 1, '#38221a'); who.r(cx - 6, base - 5, 12, 11, IRON).r(cx + 2, base - 5, 4, 11, IROND).r(cx - 6, base - 3, 12, 1, '#6a6b73').r(cx - 1, base - 9, 3, 4, WOODD)
  for (let i = 0; i < 4; i++) { const y = base - 14 - i * 7, hw = 14 - i * 3; for (let j = 0; j < 2; j++) { const q = hw - (1 - j) * 2; who.r(cx - q, y + j * 4, q * 2, 4, PINE).r(cx + (q >> 1), y + j * 4, q - (q >> 1), 4, PINED) } for (let k = -hw + 2, m = 0; k < hw - 2; k += 6, m++) who.r(cx + k, y + 4 + (m % 2), 2, 2, [RED, AMB, BLUE, IVORY][(i + m) % 4]) }
  who.r(cx - 1, base - 44, 2, 10, AMB).r(cx - 4, base - 41, 8, 3, AMB).r(cx + 2, base - 41, 2, 3, AMBD)
  gift(who, 330, 199, 14, 12, BLUE, BLUED, IVORY); gift(who, 372, 202, 11, 10, RED, REDD, AMB) }

const glow = [106, 276].map(x => { let d = ''; for (let j = -22; j < 22; j += 2) { const h = Math.round(Math.sqrt(484 - j * j)); d += `M${x - h} ${56 + j - .5}h${h * 2}v2h-${h * 2}z` } return `<path stroke='none' fill='#f0c674' opacity='.12' d='${d}'/>` }).join('')
const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 270' preserveAspectRatio='xMaxYMax slice'><rect width='480' height='270' fill='${PLUM}'/><g transform='translate(0 .5)' stroke-width='1' fill='none' shape-rendering='crispEdges'>`
  + big(bg.svg() + glow + set.svg() + who.svg())
  + '</g></svg>'
write('christmas/train', svg, [['BALL', new L(8, 9).r(3, 0, 1, 2, AMB).r(1, 3, 6, 5, BLUE).r(2, 2, 4, 7, BLUE).r(5, 4, 2, 3, BLUED).r(2, 4, 1, 1, IVORY)]])
