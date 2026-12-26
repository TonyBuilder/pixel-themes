// Everything that moves or answers the mouse, laid over the still room.
// It works on the drawing's own grid: 384 by 216 cells, pinned to the bottom
// right as the Svg is, y down. Numbers are kept plain (no vector arithmetic),
// so tools/preview.mjs can run this same file without a GPU.
import {
  abs, buffer, clamp, cos, dt, first, floor, fract, int, max, min, mod, picture, pointers, shader, sign, sin, size,
  signed, sqrt, table, values, vec2, vec4,
} from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

// sprites, written by tools/christmas/cabin.mjs
const WALKER = table([0, 0, 0, 0, 0, 35786752, 0, 0, 0, 0, 35786752, 0, 0, 0, 0, 841093120, 1145324611, 0, 0, 0, 841093120, 1145324611, 0, 89128960, 85, 855638016, 1145324595, 1092, 89128960, 85, 855638016, 1145324595, 1092, 1413758976, 13124, 805306368, 1145324611, 279620, 1413758976, 13124, 805306368, 1145324611, 279620, 1413758976, 13124, 572522496, 572662306, 35791394, 1413758976, 13124, 572522496, 572662306, 35791394, 1413758976, 13124, 1711276032, 1717986918, 6710886, 1413758976, 13124, 1711276032, 1717986918, 6710886, 1413758976, 13124, 1711276032, 1717986918, 6710886, 1433892720, 8947575, 1711276032, 1717986918, 6710886, 1433892720, 8947575, 1711276032, 1717986918, 6710886, 1433892720, 8947575, 1711276032, 1717986918, 6710886, 1433892720, 8947575, 1711276032, 1717986918, 1768318566, 1433892726, 8947575, 1711276032, 1717986918, 1768318566, 1433892726, 8947575, 1711276032, 1717986918, 1768318566, 1433822822, 8947575, 1711276032, 1717986918, 1768318566, 1433822822, 8947575, 1711276032, 1717986918, 6710886, 1433822822, 8947575, 1711276032, 1717986918, 6710886, 0, 0, 1711276032, 26112, 6684774, 0, 0, 1711276032, 26112, 6684774, 0, 0, 1711276032, 26112, 6684774, 0, 0, 1711276032, 26112, 6684774, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 'int')
const WALKER_INK = 0
const INKS = table([[201, 196, 182], [240, 238, 230], [156, 58, 50], [201, 79, 67], [240, 198, 116], [217, 119, 87], [79, 130, 98], [58, 100, 75], [184, 95, 69]])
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

// Whose eyes follow the mouse: each body's left and top. The walker's moves.
const BOX_X = 9
const BOX_Y = 174
const TANGLED_X = 90
const TANGLED_Y = 182
const TOASTER_X = 278
const TOASTER_Y = 180
const READER_X = 356
const READER_Y = 154

// The bulbs on the tangled one, as tools/christmas/cabin.mjs draws them.
const TANGLE_X = table([89, 94, 100, 104, 92, 98, 103, 80], 'int')
const TANGLE_Y = table([190, 189, 190, 190, 193, 193, 193, 197], 'int')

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

  // ---- the fire's light wavers on what stands around it
  const warm = on * clamp((34 - max(abs(mx - 316), abs(my - 156))) / 10, 0, 1)
  const fromFire = sqrt((x - 315.5) * (x - 315.5) + (y - 158) * (y - 158))
  if (fromFire < 44 && a < 0.05) {
    r = 240
    g = 170
    b = 90
    a = (fromFire < 26 ? 0.07 : 0.035) * (1 + 0.45 * sin(t * 2.7) * sin(t * 1.1 + 1)) + warm * 0.04
  }

  // ---- snow falls outside the two windows
  const isLeft = x >= 10 && x < 30 && x !== 19 && x !== 20
  const isRight = x >= 353 && x < 373 && x !== 362 && x !== 363
  if ((isLeft || isRight) && y >= 54 && y < 82 && y !== 69 && y !== 70) {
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

  // ---- bulbs breathe in four groups, and light up as the mouse comes near
  const span = floor((x - 4) / 48)
  const along = x - 4 - span * 48
  const nth = floor((along - 5) / 11)
  const start = nth * 11 + 7
  if (span !== 6 && nth >= 0 && nth < 4 && y > 30 && y < 46) {
    const sag = (start - 24) / 24
    const top = 34 + floor(6 * (1 - sag * sag) + 0.5)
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
  for (let k = 0; k < 8; k++) {
    if (inBox(x, y, signed(TANGLE_X.at(k)), signed(TANGLE_Y.at(k)), 2, 2)) {
      r = 48
      g = 32
      b = 24
      a = 0.32 - 0.32 * cos(t * 2 + mod(k, 3) * 2.1)
    }
  }

  // ---- the fire: taller with the mouse beside it, and never past the firebox
  const col = x - 308
  const up = 164 - y
  if (col >= 0 && col < 16 && up >= 0 && up < 26) {
    const mid = 8 - abs(col - 7.5)
    const tall = min(floor(2 + mid * 1.7 + sin(t * 3 + col * 1.7) * 1.8 + sin(t * 5.3 + col * 0.9) + warm * mid * 0.9), 26)
    if (up < tall) {
      const isCore = mid > 2.6 && up < tall * 0.55
      r = isCore ? 240 : 217
      g = isCore ? 198 : 119
      b = isCore ? 116 : 87
      a = 1
    }
  }
  for (let k = 0; k < 5; k++) {
    const life = fract(t * 0.3 + k * 0.21)
    const ex = floor(316 + sin(k * 2.4 + life * 5) * (3 + life * 6))
    const ey = floor(154 - life * 16)
    if (x === ex && y === ey) {
      r = 240
      g = 170
      b = 90
      a = 1 - life
    }
  }
  // Two candles on the mantel: the tip of each flame leans.
  for (let k = 0; k < 2; k++) {
    const lean = floor(sin(t * 2.1 + k * 2) * 1.4 + 0.5)
    if (x === 291 + k * 48 + lean && y === 107) {
      r = 240
      g = 198
      b = 116
      a = 0.9
    }
  }

  // ---- the clock's pendulum, and steam off the mug
  const swing = floor(sin(t * 2.6) * 2 + 0.5)
  if ((x === 96 + floor(swing / 2) && y >= 64 && y < 70) || inBox(x, y, 95 + swing, 70, 3, 3)) {
    r = 194
    g = 163
    b = 106
    a = 1
  }
  for (let k = 0; k < 3; k++) {
    const life = fract(t / 5 + k * 0.333)
    if (inBox(x, y, floor(354 + sin(life * 6 + k) * 1.5), floor(103 - life * 11), 2, 2)) {
      r = 201
      g = 196
      b = 182
      a = 0.4 * (1 - life)
    }
  }

  // ---- the tree: it glitters a little, and more with the mouse, whose visit gives the star rays
  const isTree = y > 93 && y < 182 && abs(x - 61.5) < 2 + (y - 92) * 0.18
  const keen = on * clamp((34 - max(abs(mx - 62), abs(my - 138) - 24)) / 8, 0, 1)
  if (isTree) {
    const seed = hash(x, y)
    const wave = sin(t * 2.2 + seed * 300)
    if (seed > 0.985 - keen * 0.055 && wave > 0.1) {
      r = 255
      g = 236
      b = 190
      a = (0.55 + keen * 0.45) * wave
    }
  }
  const rayX = abs(x - 61.5)
  const rayY = abs(y - 86)
  const ray = 7.5 + keen * 4 + sin(t * 1.6) * 1.5
  if ((rayX < 1 && rayY > 6 && rayY < ray && y < 86) || (rayY < 1 && rayX > 6 && rayX < ray)) {
    r = 240
    g = 198
    b = 116
    a = 0.35 + keen * 0.6
  }

  // ---- the one in the box waves
  const wave = mod(floor(t * 2.5), 2) * 2
  if (inBox(x, y, 5, 180 - wave, 4, 4) || inBox(x, y, 25, 178 + wave, 4, 4)) {
    r = x === 25 ? 184 : 217
    g = x === 25 ? 95 : 119
    b = x === 25 ? 69 : 87
    a = 1
  }

  // ---- the reader turns a page
  const page = fract(t / 12) * 16
  const leaf = floor(371 - page * 15)
  if (page < 1 && x >= leaf && x < leaf + 2 && y >= 158 && y < 167 && leaf >= 356) {
    r = 255
    g = 253
    b = 246
    a = 1
  }

  // ---- the one with the gifts
  const wkX = floor(mod(t * 4 + 60, 440)) - 52
  const wkY = 186
  const wx = x - wkX
  const wy = y - wkY
  if (inBox(wx, wy, 0, 0, 40, 30)) {
    const ink = (WALKER.at(wy * 5 + floor(wx / 8)) >> int(mod(wx, 8) * 4)) & 15
    if (ink > 0) {
      const c = INKS.at(WALKER_INK + signed(ink) - 1)
      r = c.x
      g = c.y
      b = c.z
      a = 1
    }
    const step = mod(floor(t * 1.5), 2)
    const isOdd = (wx >= 10 && wx < 12) || (wx >= 20 && wx < 22)
    const isEven = (wx >= 6 && wx < 8) || (wx >= 16 && wx < 18)
    const foot = isOdd ? 26 + step : 27 - step
    if ((isOdd || isEven) && wy >= 23 && wy < foot) {
      r = 217
      g = 119
      b = 87
      a = 1
    }
  }

  // ---- eyes on the mouse, a blink now and then, and a heart for a visit
  for (let k = 0; k < 5; k++) {
    const bx = k === 0 ? BOX_X : k === 1 ? TANGLED_X : k === 2 ? TOASTER_X : k === 3 ? READER_X : wkX + 6
    const by = k === 0 ? BOX_Y : k === 1 ? TANGLED_Y : k === 2 ? TOASTER_Y : k === 3 ? READER_Y : wkY + 11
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

  // ---- a click throws sparks, like a log that cracked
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
            const isGold = mod(k, 2) < 1
            r = isGold ? 240 : 217
            g = isGold ? 198 : 119
            b = isGold ? 116 : 87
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
