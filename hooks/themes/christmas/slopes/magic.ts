// Everything that moves or answers the mouse, laid over the still mountain.
// It works on the drawing's own grid: 384 by 216 cells, pinned to the bottom
// right as the Svg is, y down. Numbers are kept plain (no vector arithmetic),
// so tools/preview.mjs can run this same file without a GPU.
import {
  abs, buffer, clamp, cos, dt, first, floor, fract, int, max, min, mod, picture, pointers, shader, sign, sin, size,
  signed, sqrt, table, values, vec2, vec4,
} from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

// sprites, written by tools/christmas/slopes.mjs
const SLIDE = table([0, 0, 0, 0, 0, 285212672, 33, 0, 0, 285212672, 33, 0, 0, 285212672, 33, 0, 0, 858993408, 4473651, 0, 0, 858993408, 4473651, 0, 0, 858993459, 1145320243, 0, 0, 858993459, 1145320243, 0, 0, 858993459, 1145320243, 0, 268435456, 286331153, 286331153, 1, 268435456, 286331153, 286331153, 1, 0, 1431655765, 1431655765, 0, 0, 1717986918, 1717986918, 0, 0, 1735856485, 1450668310, 0, 0, 1735882597, 1450669942, 0, 0, 1717986917, 1449551462, 0, 34944, 1431655765, 1431655765, 1369, 1431996544, -1431655766, -1431655766, 1369, 1432027136, -1431655766, -1431655766, 2905, 1432027136, 1431655765, 1431655765, 2816, 45056, 1431655765, 1431655765, 45056, 45056, 1431655765, 1431655765, 45056, 2816, 1431655765, 1431655765, 720896, 0, 5570645, 1426085120, 0, 0, 5570645, 1426085120, 0, 0, 5570645, 1426085120, 0, 0, 5570645, 1426085120, 0, 0, 5570645, 1426085120, 213909504, -858993664, -858993460, -858993460, 13421772, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 'int')
const SLIDE_INK = 0
const FLY = table([0, 0, 0, 0, 0, 285212672, 33, 0, 0, 285212672, 33, 0, 0, 285212672, 33, 0, 0, 858993408, 4473651, 0, 0, 858993408, 4473651, 0, 0, 858993459, 1145320243, 0, 0, 858993459, 1145320243, 0, 0, 858993459, 1145320243, 0, 268455936, 286331153, 286331153, 327681, 268455936, 286331153, 286331153, 327681, 20480, 1717986918, 1717986918, 327680, 20480, 2004318071, 2004318071, 327680, 1717961984, 2022183286, 1736999191, 5269097, 1717961984, 2022213750, 1737001095, 5269097, 1717961984, 2004318070, 1735882615, 5269097, 43680, 1717986918, 1717986918, 0, -1145328992, -1145324613, -1145324613, 0, -1145372672, -1145324613, -1145324613, 0, 0, 1717986918, 1717986918, 0, 0, 1717986918, 1717986918, 0, 0, 1717986918, 1717986918, 0, 0, 1717986918, 1717986918, 0, 0, 6684774, 1711302144, 0, 0, 6684774, 1711302144, 0, 0, 6684774, 1711302144, 0, 0, 6684774, 1711302144, 0, 0, 6684774, 1711302144, 213909504, -858993664, -858993460, -858993460, 13421772, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 'int')
const FLY_INK = 12
const CARVE = table([0, 0, 0, 0, 0, 285212672, 33, 0, 0, 285212672, 33, 0, 0, 285212672, 33, 0, 0, 858993408, 4473651, 0, 0, 858993408, 4473651, 0, 0, 858993459, 1145320243, 0, 0, 858993459, 1145320243, 0, 0, 858993459, 1145320243, 0, 268435456, 286331153, 286331153, 1, 268435456, 286331153, 286331153, 1, 0, 1431655765, 1431655765, 0, 0, 1717986918, 1717986918, 0, 0, 1735856485, 1450668310, 0, 1431633920, 1735882597, 1450669942, 0, 1431633920, 1717986917, 1449551462, 21848, 1431633920, 1431655765, 1431655765, 21848, 1431633920, 1431655765, 1431655765, 21848, 0, 1431655765, 1431655765, 21848, 0, 1431655765, 1431655765, 0, 0, 1431655765, 1431655765, 0, 0, 1431655765, 1431655765, 0, 0, 1431655765, 1431655765, 0, 0, 5570645, 1426085120, 0, 0, 5570645, 1426085120, 0, 0, 5570645, 1426085120, 0, 0, 5570645, 1426085120, 0, 626688, 5570645, 1426085120, 626688, -1718026240, -1717986919, -1717986919, 39321, -1431699456, -1431655766, -1431655766, 43690, 0, 0, 0, 0, 0, 0, 0, 0], 'int')
const CARVE_INK = 24
const SPIN = table([0, 0, 0, 0, 0, 285212672, 33, 0, 0, 285212672, 33, 0, 0, 285212672, 33, 0, 0, 858993408, 4473651, 0, 0, 858993408, 4473651, 0, 0, 858993459, 1145320243, 0, 0, 858993459, 1145320243, 0, 0, 858993459, 1145320243, 0, 268435456, 286331153, 286331153, 1, 268435456, 286331153, 286331153, 1, 1431633920, 1431655765, 1431655765, 0, 1431633920, 1717986918, 1717986918, 0, 1431633920, 1735856485, 1450668310, 0, 1431633920, 1735882597, 1450669942, 0, 0, 1717986917, 1449551462, 0, 0, 1431655765, 1431655765, 0, 0, 1431655765, 1431655765, 1368, 0, 1431655765, 1431655765, 1368, 0, 1431655765, 1431655765, 1368, 0, 1431655765, 1431655765, 1368, 0, 1431655765, 1431655765, 1368, 0, 1431655765, 1431655765, 1368, 0, 5570645, 1426085120, 1368, 0, 5570645, 1426085120, 1368, 0, 5570645, 1426085120, 0, 0, 5570645, 1426085120, 0, 626688, 5570645, 1426085120, 626688, -1718026240, -1717986919, -1717986919, 39321, -1431699456, -1431655766, -1431655766, 43690, 0, 0, 0, 0, 0, 0, 0, 0], 'int')
const SPIN_INK = 34
const CHAIR = table([0, 135168, 0, 0, 135168, 0, 0, 135168, 0, 0, 135168, 0, 0, 135168, 0, 0, 135168, 0, 0, 135168, 0, 0, 135168, 0, 0, 135168, 0, 572662272, 572662306, 2236962, 855638528, 0, 2097203, 1145324032, 1717568852, 2586214, 1145324032, 1717568852, 2586214, 858993152, 858784563, 2306867, -2004319744, -2004875128, 2656392, -2004254208, -1988097896, 2660488, -2004319744, -2004875128, 2656392, -2004319744, -2004875128, 2656392, -2004319744, -2004875128, 2656392, -2004319744, -2004875128, 2656392, -1431655936, -1431655766, 11184810, -1145324800, -1145324613, 12303291, 524288, 134217856, 32768, 524288, 134217856, 32768, 524288, 134217856, 32768, -858993664, -572715828, 908765, 0, 0, 0, 0, 0, 0], 'int')
const CHAIR_INK = 44
const INKS = table([[240, 238, 230], [201, 196, 182], [201, 79, 67], [156, 58, 50], [217, 119, 87], [23, 22, 20], [127, 180, 217], [194, 163, 106], [184, 95, 69], [240, 198, 116], [58, 60, 82], [111, 148, 181], [240, 238, 230], [201, 196, 182], [201, 79, 67], [156, 58, 50], [58, 60, 82], [217, 119, 87], [23, 22, 20], [127, 180, 217], [184, 95, 69], [194, 163, 106], [240, 198, 116], [111, 148, 181], [240, 238, 230], [201, 196, 182], [79, 130, 98], [58, 100, 75], [217, 119, 87], [23, 22, 20], [127, 180, 217], [184, 95, 69], [201, 79, 67], [156, 58, 50], [240, 238, 230], [201, 196, 182], [79, 130, 98], [58, 100, 75], [217, 119, 87], [23, 22, 20], [127, 180, 217], [184, 95, 69], [201, 79, 67], [156, 58, 50], [86, 90, 118], [58, 60, 82], [240, 238, 230], [201, 79, 67], [156, 58, 50], [111, 148, 181], [84, 116, 145], [217, 119, 87], [23, 22, 20], [138, 90, 67], [105, 67, 50], [240, 198, 116], [79, 130, 98]])
// end of sprites

// Each is 0 when the person turned it off. The mouse effect rests with the motion.
const v = values({ motion: [0, 1], mouse: [0, 1] })

// The scene's own time. Turning animations off stops it, and on again goes on
// from there: nothing is loaded or swapped, so the app never stutters.
// It also counts: how long it has run (up to 9), and odd frames from even.
const clock: Buffer = buffer({ size: [1, 1], float: 32 }, () => {
  const was = clock.at(vec2(0, 0))
  const isNew = first || was.y < 1
  return vec4(isNew ? 98 : was.x + min(dt, 0.1) * v.motion, isNew ? 1 : min(was.y + 1, 9), 1 - was.z, 0)
})

const HEART = table([10, 31, 31, 14, 4], 'int')


// Who stands still, by the left and top of the body: on the bench, on crossed
// skis, the three judges, and the one in the snow, who has no eyes to show.
const WHO_X = table([74, 36, 297, 317, 337, 364], 'int')
const WHO_Y = table([184, 194, 192, 192, 192, 203], 'int')

// The gates' flags, by the left and top of the cloth.
const FLAG_X = table([17, 49, 81, 187], 'int')
const FLAG_Y = table([91, 99, 107, 133], 'int')

const STAR_X = table([44, 118, 171, 226, 292, 366], 'int')
const STAR_Y = table([52, 27, 41, 24, 47, 33], 'int')

// One run: down the hill and up the ramp, the jump, and the way out.
const SECONDS_DOWN = 6.2
const SECONDS_UP = 2.2
const LIP = 246
const LANDING = 304

// The top of the snow, as tools/christmas/slopes.mjs draws it.
const ground = (x: number): number =>
  x <= 216 ? 104 + x * 0.25 : x <= LIP ? 158 - ((x - 216) * 8) / 30 : x < 320 ? 172 + (x - 248) * 0.25 : 190

const hash = (x: number, y: number): number => {
  const a = fract(x * 0.1031 + 0.17)
  const b = fract(y * 0.1137 + 0.31)
  const d = a * (b + 33.33) + b * (a + 21.77)
  return fract((a + d) * (b + d) * 1.37)
}

const inBox = (x: number, y: number, left: number, top: number, w: number, h: number): boolean =>
  x >= left && x < left + w && y >= top && y < top + h

// Worked out once for each cell of the drawing, not on the screen's pixels: far
// less work, and the same hard edges. With nothing new to show it keeps the last
// frame: all the while animations are off.
const drawn: Buffer = buffer({ size: [384, 216], filter: 'nearest' }, p => {
  const now = clock.at(vec2(0, 0))
  const t = now.x
  if (now.y > 4 && v.motion < 0.002) {
    return drawn.sample(p.uv)
  }
  const cell = max(size.x / 480, size.y / 270) * 1.25
  const gx = p.uv.x * 384
  const gy = (1 - p.uv.y) * 216
  const x = floor(gx)
  const y = floor(gy)

  // What is painted so far: a color, 0 to 255, and how solid it is.
  let r = 0
  let g = 0
  let b = 0
  let a = 0

  // ---- the mouse
  let mx = -999
  let my = -999
  let on = 0
  for (const q of pointers) {
    if (q.down < 0.5) {
      mx = 384 - (size.x - q.at.x) / cell
      my = 216 - q.at.y / cell
      on = v.motion * v.mouse * clamp(q.age * 3, 0, 1) * (1 - clamp(q.gone * 2, 0, 1))
    }
  }
  const nearX = x - floor(mx)
  const nearY = y - floor(my)
  const far = sqrt(nearX * nearX + nearY * nearY)

  // It carries a lantern: two flat steps of warm light.
  if (far < 24) {
    r = 240
    g = 198
    b = 116
    a = (far < 13 ? 0.17 : 0.08) * on
  }

  // ---- a few stars twinkle, and one falls now and then
  for (let k = 0; k < 6; k++) {
    const sx = abs(x - signed(STAR_X.at(k)))
    const sy = abs(y - signed(STAR_Y.at(k)))
    const shine = sin(t * 1.3 + k * 2.1)
    if (sx + sy < 1 || (sx + sy < 2 && shine > 0.6)) {
      r = 214
      g = 220
      b = 245
      a = sx + sy < 1 ? 0.6 + 0.4 * shine : 0.4
    }
  }
  const fall = fract(t / 23) * 23
  const tail = x - floor(120 + fall * 90)
  if (fall < 1.2 && tail > -12 && tail <= 0 && y === floor(26 + fall * 24) + floor(tail / 4)) {
    r = 240
    g = 238
    b = 230
    a = (1 + tail / 12) * (1 - fall / 1.2)
  }

  // ---- flags ripple, and smoke leaves the lodge
  for (let k = 0; k < 4; k++) {
    const fx = x - signed(FLAG_X.at(k))
    if (inBox(fx, y, 0, signed(FLAG_Y.at(k)), 7, 5) && mod(fx - floor(t * 5) + k * 2, 6) < 2) {
      r = 255
      g = 240
      b = 225
      a = 0.22
    }
  }
  for (let k = 0; k < 4; k++) {
    const life = fract(t / 9 + k * 0.25)
    const wide = 3 + floor(life * 4)
    if (inBox(x, y, floor(44 + life * 12 + sin(life * 7 + k) * 2), floor(116 - life * 34), wide, wide)) {
      r = 176
      g = 170
      b = 196
      a = 0.55 * (1 - life)
    }
  }

  // ---- the chairlift, always on its way up
  const lift = x + t * 5
  const seat = floor(lift / 104)
  const chairX = floor(seat * 104 - t * 5 + 0.5)
  const px = x - chairX
  const py = y - (34 + floor((chairX + 12) * 0.073))
  if (inBox(px, py, 0, 0, 24, 28)) {
    const ink = (CHAIR.at(py * 3 + floor(px / 8)) >> int(mod(px, 8) * 4)) & 15
    if (ink > 0) {
      const c = INKS.at(CHAIR_INK + signed(ink) - 1)
      r = c.x
      g = c.y
      b = c.z
      a = 1
    }
  }

  // ---- steam off the cocoa, and stars round the head of the one who can't ski yet
  for (let k = 0; k < 3; k++) {
    const life = fract(t / 4 + k * 0.333)
    if (inBox(x, y, floor(92 + sin(life * 6 + k) * 1.5), floor(184 - life * 11), 2, 2)) {
      r = 240
      g = 238
      b = 230
      a = 0.6 * (1 - life)
    }
    const turn = t * 2 + k * 2.094
    if (inBox(x, y, floor(43 + cos(turn) * 12), floor(180 + sin(turn) * 2.5), 2, 2)) {
      r = 240
      g = 198
      b = 116
      a = sin(turn) > -0.3 ? 1 : 0.45
    }
  }

  // ---- two of them ride by turns: one on skis, one on a board with a flip
  let flyX = -999
  let flyY = -999
  // The judges sit in front of the way out.
  const isHidden =
    inBox(x, y, 292, 190, 66, 26) || inBox(x, y, 316, 187, 18, 5) || inBox(x, y, 319, 185, 12, 2) || inBox(x, y, 323, 182, 4, 3)
  let isFound = false
  let foundX = 0
  let foundY = 0
  let pose = 0
  for (let k = 0; k < 2; k++) {
    const go = mod(t + k * 8.5, 17)
    const isDown = go < SECONDS_DOWN
    const up = (go - SECONDS_DOWN) / SECONDS_UP
    const isUp = up >= 0 && up < 1
    const out = go - SECONDS_DOWN - SECONDS_UP
    const cx = isDown ? go * 43.5 - 24 : isUp ? LIP + (LANDING - LIP) * up : LANDING + out * 34
    const feet = isUp ? 150 + 36 * up - 168 * up * (1 - up) : ground(cx)
    if (isUp) {
      flyX = cx
      flyY = feet - 14
    }
    const left = floor(cx) - 16
    const top = floor(feet) - 28
    let sx = x - left
    let sy = y - top
    // Skis lie along the snow: rising on the ramp, and turning over in the air.
    const steep = isDown ? 0.25 - 0.52 * clamp((cx - 208) / 14, 0, 1) : isUp ? -0.27 + 0.52 * up : cx < 316 ? 0.25 : 0
    const isFlip = k === 1 && isUp
    if (isFlip) {
      const quarter = mod(floor(up * 4.99), 4)
      const ux = sx
      const uy = sy
      sx = quarter === 1 ? 31 - uy : quarter === 2 ? 31 - ux : quarter === 3 ? uy : ux
      sy = quarter === 1 ? ux : quarter === 2 ? 31 - uy : quarter === 3 ? 31 - ux : uy
    } else if (sy >= 23) {
      sy = max(23, sy - floor((sx - 15.5) * steep + 0.5))
    }
    if (!isHidden && inBox(sx, sy, 0, 0, 32, 32)) {
      isFound = true
      foundX = sx
      foundY = sy
      pose = k * 2 + (isUp ? 1 : 0)
    }
    // Snow flies up behind them, and higher where they land.
    const behind = cx - 9 - x
    if (!isUp && !isHidden && behind > 0 && behind < 16) {
      const high = floor(ground(x)) - y
      const burst = isDown ? 0 : max(0, 1 - out * 1.6)
      const bit = hash(floor(x / 2) + floor(t * 9) * 3, floor(y / 2) + k)
      if (high > 0 && high < 3 + burst * 12 + behind * 0.3 && bit > 0.72 + behind * 0.012) {
        r = 238
        g = 243
        b = 251
        a = 1 - behind * 0.04
      }
    }
  }
  if (isFound) {
    const at = foundY * 4 + floor(foundX / 8)
    const cells = pose < 1 ? SLIDE.at(at) : pose < 2 ? FLY.at(at) : pose < 3 ? CARVE.at(at) : SPIN.at(at)
    const from = pose < 1 ? SLIDE_INK : pose < 2 ? FLY_INK : pose < 3 ? CARVE_INK : SPIN_INK
    const ink = (cells >> int(mod(foundX, 8) * 4)) & 15
    if (ink > 0) {
      const c = INKS.at(from + signed(ink) - 1)
      r = c.x
      g = c.y
      b = c.z
      a = 1
    }
  }

  // ---- light snow over everything, blown aside by the mouse
  for (let k = 0; k < 2; k++) {
    const push = far < 26 ? on * (26 - far) * 0.35 * sign(nearX) : 0
    const u = x + floor(t * (k === 0 ? 2 : 4) + sin(t * 0.4 + k * 2) * 3 - push)
    const down = y - floor(t * (k === 0 ? 5 : 9))
    const wide = k === 0 ? 26 : 38
    const tx = floor(u / wide)
    const ty = floor(down / wide)
    if (u - tx * wide === floor(hash(tx + k * 31, ty) * wide) && down - ty * wide === floor(hash(ty + 57, tx + k * 13) * wide)) {
      r = 226
      g = 233
      b = 246
      a = k === 0 ? 0.5 : 0.85
    }
  }

  // ---- eyes on the mouse, a blink now and then, and a heart for a visit. The
  // judges watch whoever is in the air.
  for (let k = 0; k < 6; k++) {
    const bx = signed(WHO_X.at(k))
    const by = signed(WHO_Y.at(k))
    const isJudge = k > 1 && k < 5 && flyX > 0
    const hasEyes = k < 5
    const s = 2
    const one = 1
    const two = 12
    const row = s
    const toX = mx - (bx + 4 * s)
    const toY = my - (by + 3 * s)
    const seeX = isJudge ? flyX - (bx + 4 * s) : toX
    const seeY = isJudge ? flyY - (by + 3 * s) : toY
    const isLooking = isJudge || on > 0.1
    const lookX = isLooking && abs(seeX) > 3 * s ? sign(seeX) : 0
    const lookY = isLooking && abs(seeY) > 6 * s ? sign(seeY) : 0
    const ex = x - bx
    const ey = y - by
    // The rest of the face is flat, so skin over the drawn eyes hides them.
    const start = one
    if (hasEyes && ey >= row && ey < row + s && ((ex >= start && ex < start + s) || (ex >= two && ex < two + s))) {
      r = 217
      g = 119
      b = 87
      a = 1
    }
    const isShut = v.motion > 0.5 && fract(t / 5.3 + k * 0.29) > 0.965
    const eyeY = row + lookY
    const high = isShut ? s - 1 : 0
    const at1 = start + lookX
    const at2 = two + lookX
    if (hasEyes && ey >= eyeY + high && ey < eyeY + s && ((ex >= at1 && ex < at1 + s) || (ex >= at2 && ex < at2 + s))) {
      r = 23
      g = 22
      b = 20
      a = 1
    }
    const visit = on * clamp((13 * s - max(abs(toX), abs(toY + 2 * s))) / 3, 0, 1)
    const hx = x - (bx + 4 * s - 2)
    const hy = y - (by - 18 - floor(sin(t * 2.4 + k) + 0.5))
    if (visit > 0 && inBox(hx, hy, 0, 0, 5, 5)) {
      if (((HEART.at(hy) >> int(hx)) & 1) > 0) {
        const isShine = hx < 2 && hy < 2
        r = isShine ? 255 : 226
        g = isShine ? 170 : 86
        b = isShine ? 160 : 80
        a = visit
      }
    }
  }

  // ---- a click throws a snowball
  for (const q of pointers) {
    if (v.motion > 0.5 && v.mouse > 0.5 && q.down > 0.5 && q.age < 0.9) {
      const cx = 384 - (size.x - q.at.x) / cell
      const cy = 216 - q.at.y / cell
      const isNear = max(abs(x - cx), abs(y - cy)) < 34
      if (isNear) {
        for (let k = 0; k < 10; k++) {
          const turn = k * 0.628 + 0.3
          const pace = 20 + mod(k * 7, 5) * 4
          const px = floor(cx + cos(turn) * pace * q.age)
          const py = floor(cy + sin(turn) * pace * q.age + 26 * q.age * q.age)
          const big = q.age < 0.45 ? 2 : 1
          if (inBox(x, y, px, py, big, big)) {
            const isLit = mod(k, 2) < 1
            r = isLit ? 240 : 194
            g = isLit ? 245 : 216
            b = isLit ? 252 : 238
            a = min(1, (0.9 - q.age) * 3)
          }
        }
      }
    }
  }

  return vec4((r / 255) * a, (g / 255) * a, (b / 255) * a, a)
})

export const magic = picture(p => {
  const cell = max(size.x / 480, size.y / 270) * 1.25
  const across = 1 - (size.x - p.point.x) / cell / 384
  return drawn.sample(vec2(across, p.point.y / cell / 216))
})

export default shader({ fps: 30, passes: [clock, drawn, magic] })
