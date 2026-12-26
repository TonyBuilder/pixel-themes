// Everything that moves or answers the mouse, laid over the still workshop.
// It works on the drawing's own grid: 384 by 216 cells, pinned to the bottom
// right as the Svg is, y down. Numbers are kept plain (no vector arithmetic),
// so tools/preview.mjs can run this same file without a GPU.
import {
  abs, atan, buffer, clamp, cos, dt, first, floor, fract, int, max, min, mod, picture, pointers, shader,
  sign, signed, sin, size, sqrt, table, values, vec2, vec4,
} from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

// sprites, written by tools/christmas/workshop.mjs
const DUCK = table([0, 0, 0, 0, 0, 1118481, 0, 1118481, 0, 858857745, 0, 858853649, 1092, 1118481, 286331972, 1118481, 286331972, 4369, 286331136, 4369, 286331136, 4369, 1145323776, 5188, 348160, 1360, 348160, 1360], 'int')
const DUCK_INK = 0
const CAR = table([0, 0, 0, 0, 286326784, 273, 304152576, 290, 304152576, 290, 304152576, 290, 286331152, 53678353, 286331152, 53678353, 286331152, 53678353, 286331152, 53678353, 340017424, 54805521, 72695808, 4543488, 72695808, 4543488, 71581696, 4473856], 'int')
const CAR_INK = 5
const DOLL = table([286330880, 69905, 286330880, 69905, 572662304, 35791394, 858993408, 3355443, 858993408, 3355443, 859063040, 3425075, 859063040, 3425075, 858993408, 3355443, 858993408, 3355443, 858993408, 3355443, 858993408, 3355443, 53490432, 3343152, 53490432, 3343152, 53490432, 3343152], 'int')
const DOLL_INK = 10
const BOX = table([0, 0, 17825792, 272, 17825792, 272, 304226848, 53617185, 304226848, 53617185, 304226848, 53617185, 304226848, 53617185, 286331152, 17895697, 304226848, 53617185, 304226848, 53617185, 304226848, 53617185, 304226848, 53617185, 304226848, 53617185, 304226848, 53617185], 'int')
const BOX_INK = 14
const BOXED = table([0, 0, 17825792, 272, 17825792, 272, 304226848, 53617185, 304226848, 53617185, 304226848, 53617185, 304226848, 53617185, 286331152, 17895697, 304226848, 53617185, 304226848, 53617185, 304226848, 53617185, 304226848, 53617185, 304226848, 53617185, 304226848, 53617185], 'int')
const BOXED_INK = 17
const TRAIN = table([0, 0, 0, 0, 286261248, 1118481, 0, 0, 139808, 0, 53673984, 1107296256, 1342317636, 85, 1145307136, 139808, 1711276032, 53675622, 1107296256, 1342317636, 85, 1145307136, 139808, 1711276032, 53675622, 1107296256, 1342317636, 85, 1145307136, 139808, 1711276032, 53675622, 570425344, 572662306, 546, 2004317952, -2005436553, -1718026232, -1717986919, 570428074, 572662306, 546, 2004317952, -2005436553, -1718026232, -1717986919, 570428074, 572662306, 1118754, 2004317952, -2005436553, -1718026232, -1717986919, 570428074, 572662306, 1118754, 2004317952, -2005436553, -1718026232, -1717986919, 570428074, 572662306, 1118754, 2004317952, -2005436553, -1718004392, -1717986919, 576019114, 572662306, 1118754, 1968527104, -2058004617, 1431896072, 1431935381, 1375734437, 1377969493, 1119573, 96161792, 96161792, -1152385024, -1152385019, 1342177285, 1342178747, 1467, 96161792, 96161792, -1152385024, -1152385019, 1342177285, 1342178747, 1467, 89477120, 89477120, 1431306240, 1431306245, 1342177285, 1342178645, 1365], 'int')
const TRAIN_INK = 20
const INKS = table([[240, 198, 116], [23, 22, 20], [217, 119, 87], [194, 163, 106], [201, 79, 67], [201, 79, 67], [111, 148, 181], [156, 58, 50], [23, 22, 20], [201, 196, 182], [79, 130, 98], [240, 238, 230], [217, 119, 87], [23, 22, 20], [240, 198, 116], [79, 130, 98], [58, 100, 75], [240, 238, 230], [201, 79, 67], [156, 58, 50], [156, 58, 50], [201, 79, 67], [217, 119, 87], [240, 198, 116], [23, 22, 20], [240, 238, 230], [79, 130, 98], [58, 100, 75], [111, 148, 181], [84, 116, 145], [194, 163, 106]])
// end of sprites

// Each is 0 when the person turned it off. The mouse effect rests with the motion.
const v = values({ motion: [0, 1], mouse: [0, 1] })

// The scene's own time. Turning animations off stops it, and on again goes on
// from there: nothing is loaded or swapped, so the app never stutters.
// It also counts: how long it has run (up to 9), and odd frames from even.
// The last number is the machinery's own time, which runs faster with the mouse on it.
const clock: Buffer = buffer({ size: [1, 1], float: 32 }, () => {
  const was = clock.at(vec2(0, 0))
  const isNew = first || was.y < 1
  const cell = max(size.x / 480, size.y / 270) * 1.25
  let pace = 1
  for (const q of pointers) {
    const mx = 384 - (size.x - q.at.x) / cell
    const my = 216 - q.at.y / cell
    if (q.down < 0.5 && q.gone <= 0 && v.mouse > 0.5 && mx < 96 && my > 40 && my < 168) {
      pace = 3
    }
  }
  const step = min(dt, 0.1) * v.motion
  return vec4(isNew ? 98 : was.x + step, isNew ? 1 : min(was.y + 1, 9), 1 - was.z, isNew ? 98 : was.w + step * pace)
})

const HEART = table([10, 31, 31, 14, 4], 'int')

// Who stands still, by the left and top of the body.
const WHO_X = table([2, 24, 58, 268, 354], 'int')
const WHO_Y = table([148, 172, 190, 188, 190], 'int')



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
// frame: all the while animations are off, and every other frame while the
// mouse rests, as these small steps look the same at 15 a second.
const drawn: Buffer = buffer({ size: [384, 216], filter: 'nearest' }, p => {
  const now = clock.at(vec2(0, 0))
  const t = now.x
  const run = now.w
  let isBusy = now.z < 0.5
  for (const q of pointers) {
    if (q.down > 0.5 || q.gone > 0 || q.age < 0.5 || abs(q.at.x - q.was.x) + abs(q.at.y - q.was.y) > 0.1) {
      isBusy = true
    }
  }
  if (now.y > 4 && (v.motion < 0.002 || !isBusy)) {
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

  // ---- bulbs breathe in four groups, and light up as the mouse comes near
  const span = floor((x - 0) / 48)
  const along = x - 0 - span * 48
  const nth = floor((along - 5) / 11)
  const start = nth * 11 + 7
  if (nth >= 0 && nth < 4 && y < 34) {
    const bow = (start - 24) / 24
    const top = 22 + floor(6 * (1 - bow * bow) + 0.5)
    const kind = mod(span * 4 + nth, 4)
    const lit = on * clamp((40 - far) / 16, 0, 1)
    const isBulb = along >= start && along < start + 2 && y >= top && y < top + 3
    const isHalo = along >= start - 2 && along < start + 4 && y >= top - 1 && y < top + 5
    if (isBulb) {
      r = 48
      g = 32
      b = 24
      a = 0.32 - 0.32 * cos(t * 1.2 + kind * 1.6)
    }
    if (lit > 0 && (isBulb || isHalo)) {
      r = kind === 2 ? 160 : 255
      g = kind < 1 ? 150 : kind < 2 ? 222 : kind < 3 ? 225 : 120
      b = kind < 1 ? 115 : kind < 2 ? 140 : kind < 3 ? 175 : 110
      a = (isBulb ? 1 : 0.28) * lit
    }
  }

  // ---- snow outside the two windows and the gate
  if ((y >= 54 && y < 107 && (y < 76 || y > 78) && ((x >= 145 && x < 179 && abs(x - 161) > 1) || (x >= 209 && x < 243 && abs(x - 225) > 1))) ||
    (x >= 324 && x < 375 && y >= 76 && y < 118)) {
    for (let k = 0; k < 2; k++) {
      const down = y - floor(t * (k === 0 ? 3 : 5))
      const u = x - floor(sin(t * 0.5 + k) * 1.5)
      const tx = floor(u / 7)
      const ty = floor(down / 9)
      if (u - tx * 7 === floor(hash(tx + k * 31, ty) * 7) && down - ty * 9 === floor(hash(ty + 57, tx + k * 13) * 9)) {
        const tone = k === 0 ? 146 : 226
        r = tone
        g = tone
        b = tone + 6
        a = 1
      }
    }
  }

  // ---- the machine: two gears that mesh, a gauge, lamps, and a lever that is pulled
  {
    const gx = x - 38
    const gy = y - 88
    const reach = sqrt(gx * gx + gy * gy)
    if (reach < 11.6) {
      const isTooth = sin(atan(gy, gx) * 8 - run * 1.6) > 0
      const isGear = reach < 8 || (reach < 11.2 && isTooth)
      const isHub = reach < 2.3
      const isRing = reach > 4.05 && reach < 6.48
      r = isHub ? 23 : !isGear ? 59 : isRing ? 143 : 192
      g = isHub ? 22 : !isGear ? 35 : isRing ? 92 : 133
      b = isHub ? 20 : !isGear ? 32 : isRing ? 56 : 82
      a = 1
    }
  }
  {
    const gx = x - 50
    const gy = y - 106
    const reach = sqrt(gx * gx + gy * gy)
    if (reach < 9.6) {
      const isTooth = sin(atan(gy, gx) * 6 + run * 1.6) > 0
      const isGear = reach < 6 || (reach < 9.2 && isTooth)
      const isHub = reach < 2.3
      const isRing = reach > 3.15 && reach < 5.04
      r = isHub ? 23 : !isGear ? 59 : isRing ? 141 : 194
      g = isHub ? 22 : !isGear ? 35 : isRing ? 115 : 163
      b = isHub ? 20 : !isGear ? 32 : isRing ? 69 : 106
      a = 1
    }
  }
  if (inBox(x, y, 66, 76, 9, 7)) {
    const aim = 1.57 + sin(run * 1.7) * 1.1
    const out = max(1, floor(82.5 - y))
    const isHand = y <= 82 && y > 77 && x === floor(71.5 + cos(aim) * out)
    r = isHand ? 23 : 240
    g = isHand ? 22 : 238
    b = isHand ? 20 : 230
    a = 1
  }
  const lamp = floor((x - 65) / 5)
  if (lamp >= 0 && lamp < 3 && x - 65 - lamp * 5 < 3 && y >= 92 && y < 95 && mod(floor(run * 1.5), 3) !== lamp) {
    r = 59
    g = 35
    b = 32
    a = 0.6
  }
  const grip = floor(143 + 3 * sin(run * 1.6))
  if (inBox(x, y, 18, grip, 2, 152 - grip)) {
    r = 143
    g = 92
    b = 56
    a = 1
  }
  if (inBox(x, y, 17, grip - 3, 4, 4)) {
    r = 201
    g = 79
    b = 67
    a = 1
  }
  for (let k = 0; k < 3; k++) {
    const life = fract(run / 5 + k * 0.333)
    const wide = 3 + floor(life * 4)
    if (inBox(x, y, floor(85 + life * 7 + sin(life * 6 + k) * 2), floor(122 - life * 26), wide, wide)) {
      r = 201
      g = 196
      b = 182
      a = 0.5 * (1 - life)
    }
  }

  // ---- the belt: toys go into the arch, gifts come out and drop into the sack
  const moved = floor(run * 6)
  if (x >= 88 && x < 328 && y >= 152 && y < 154 && mod(x - moved, 8) < 3) {
    r = 106
    g = 107
    b = 115
    a = 1
  }
  const item = floor((x - moved) / 34)
  const col = x - moved - item * 34
  const left = x - col
  const row = y - 136 - floor(max(0, left - 317) * 1.3)
  const isSeen = x >= 94 && x < 350 && (x < 264 || x >= 298) && (left < 317 || y < 145)
  if (isSeen && inBox(col, row, 0, 0, 16, 14)) {
    const at = row * 2 + floor(col / 8)
    const kind = mod(item, 3)
    const isToy = x < 264
    const cells = isToy ? (kind < 1 ? DUCK.at(at) : kind < 2 ? CAR.at(at) : DOLL.at(at)) : kind < 1.5 ? BOX.at(at) : BOXED.at(at)
    const from = isToy ? (kind < 1 ? DUCK_INK : kind < 2 ? CAR_INK : DOLL_INK) : kind < 1.5 ? BOX_INK : BOXED_INK
    const ink = (cells >> int(mod(col, 8) * 4)) & 15
    if (ink > 0) {
      const c = INKS.at(from + signed(ink) - 1)
      r = c.x
      g = c.y
      b = c.z
      a = 1
    }
  }

  // ---- a hammer on the bench, and a brush on the horse
  const isDown = fract(t * 0.8) > 0.72
  const isHead = isDown ? inBox(x, y, 9, 180, 4, 4) : inBox(x, y, 15, 169, 5, 4)
  const isHandle = isDown ? inBox(x, y, 13, 181, 8, 2) : inBox(x, y, 17, 173, 2, 9)
  if (isHead || isHandle) {
    r = isHead ? 106 : 138
    g = isHead ? 107 : 90
    b = isHead ? 115 : 67
    a = 1
  }
  const dab = floor(sin(t * 2.2) * 2.4 + 0.5)
  if (inBox(x, y, 74, 193 + dab, 4, 4)) {
    r = 184
    g = 95
    b = 69
    a = 1
  }
  if (inBox(x, y, 78, 194 + dab, 6, 1)) {
    r = 105
    g = 67
    b = 50
    a = 1
  }
  if (inBox(x, y, 84, 193 + dab, 3, 3)) {
    r = 201
    g = 79
    b = 67
    a = 1
  }

  // ---- a toy train crosses the floor now and then
  const trainX = floor(mod(t * 16, 900)) - 60
  const tx = x - trainX
  if (inBox(tx, y, 0, 202, 56, 14)) {
    const ink = (TRAIN.at((y - 202) * 7 + floor(tx / 8)) >> int(mod(tx, 8) * 4)) & 15
    if (ink > 0) {
      const c = INKS.at(TRAIN_INK + signed(ink) - 1)
      r = c.x
      g = c.y
      b = c.z
      a = 1
    }
  }
  for (let k = 0; k < 3; k++) {
    const life = fract(t * 0.9 + k * 0.333)
    const wide = 2 + floor(life * 3)
    if (inBox(x, y, floor(trainX + 47 - life * 16), floor(200 - life * 10), wide, wide)) {
      r = 201
      g = 196
      b = 182
      a = 0.6 * (1 - life)
    }
  }

  // ---- eyes on the mouse, a blink now and then, and a heart for a visit.
  for (let k = 0; k < 5; k++) {
    const bx = signed(WHO_X.at(k))
    const by = signed(WHO_Y.at(k))
    const s = 2
    const one = 1
    const two = 12
    const row = s
    const toX = mx - (bx + 4 * s)
    const toY = my - (by + 3 * s)
    const lookX = on > 0.1 && abs(toX) > 3 * s ? sign(toX) : 0
    const lookY = on > 0.1 && abs(toY) > 6 * s ? sign(toY) : 0
    const ex = x - bx
    const ey = y - by
    // The rest of the face is flat, so skin over the drawn eyes hides them.
    const start = one
    if (ey >= row && ey < row + s && ((ex >= start && ex < start + s) || (ex >= two && ex < two + s))) {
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
    if (ey >= eyeY + high && ey < eyeY + s && ((ex >= at1 && ex < at1 + s) || (ex >= at2 && ex < at2 + s))) {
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

  // ---- a click throws confetti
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
            const kind = mod(k, 4)
            r = kind < 1 ? 240 : kind < 2 ? 201 : kind < 3 ? 79 : 111
            g = kind < 1 ? 198 : kind < 2 ? 79 : kind < 3 ? 130 : 148
            b = kind < 1 ? 116 : kind < 2 ? 67 : kind < 3 ? 98 : 181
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
