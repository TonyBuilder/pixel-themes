// Everything that moves or answers the mouse, laid over the still ice.
// It works on the drawing's own grid: 384 by 216 cells, pinned to the bottom
// right as the Svg is, y down. Numbers are kept plain (no vector arithmetic),
// so tools/preview.mjs can run this same file without a GPU.
import {
  abs, buffer, clamp, cos, dt, first, floor, fract, int, max, min, mod, picture, pointers, shader, sign,
  signed, sin, size, sqrt, table, values, vec2, vec4,
} from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

// sprites, written by tools/christmas/pole.mjs
const KAYAK = table([0, 0, 285212672, 33, 0, 0, 0, 0, 285212672, 33, 0, 0, 0, 0, 858993408, 4473651, 0, 0, 0, 0, 858993408, 4473651, 0, 0, 0, 0, 858993459, 1145320243, 0, 0, 0, 0, 858993459, 1145320243, 0, 0, 0, 0, 858993459, 1145320243, 0, 0, 0, 268435456, 286331153, 286331153, 1, 0, 0, 268435456, 286331153, 286331153, 1, 0, 0, 0, 1431655765, 1431655765, 0, 0, 0, 0, 1431655765, 1431655765, 0, 0, 0, 0, 1431656037, 1432769877, 0, 0, 0, 0, 1431656037, 1432769877, 0, 0, 0, 0, 1431655765, 1431655765, 0, 0, 0, 0, 2004318071, 2004318071, 0, 0, 0, 0, 2004318071, 2004318071, 0, 0, 0, 0, 1431655765, 1431655765, 0, 0, 0, 0, 1431655765, 1431655765, 0, 0, 0, 0, 1431655765, 1431655765, 0, 0, 286361728, 286331153, 286331153, 286331153, 286331153, 161026321, -2004318080, -2004318072, -2004318072, -2004318072, -1717986936, 161061273, -2004318080, -2004318072, -2004318072, -2004318072, -1717986936, 161061273, -2004353024, -2004318072, -2004318072, -2004318072, -1717986936, 39321, -2004353024, -2004318072, -2004318072, -2004318072, -1717986936, 39321, 0, -1717986919, -1717986919, -1717986919, -1717986919, 0, 0, 0, 0, 0, 0, 0], 'int')
const KAYAK_INK = 0
const SLIDER = table([0, 268435456, 1118481, 0, 0, 2236962, 0, 3355443, 2236962, 572661760, 573780787, 2442274, 572661760, 572662306, 2376738, 572663398, 572662306, 1713652770, 572663398, 572662306, 2236962, 572663392, 572662306, 1118482, 1145316960, 1145324612, 1118484, 1145307136, 1145324612, 68, 0, 0, 0, 0, 0, 0], 'int')
const SLIDER_INK = 9
const FISH = table([285212944, 17, 572653840, 8738, 572657920, 140066, 572657920, 139810, 572657920, 139810, 1145176336, 9284, 272, 0, 0, 0], 'int')
const FISH_INK = 15
const INKS = table([[240, 238, 230], [201, 196, 182], [79, 130, 98], [58, 100, 75], [217, 119, 87], [23, 22, 20], [240, 198, 116], [201, 79, 67], [156, 58, 50], [201, 79, 67], [35, 42, 59], [42, 49, 67], [240, 238, 230], [23, 22, 20], [240, 198, 116], [84, 116, 145], [111, 148, 181], [23, 22, 20], [201, 196, 182]])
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

// Who stands still, by the left and top of the body.
const WHO_X = table([60, 6, 260, 290], 'int')
const WHO_Y = table([164, 190, 160, 182], 'int')

const SNORE = table([15, 8, 6, 1, 15], 'int')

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

  // ---- the northern lights drift, and burn brighter over the mouse
  if (y < 84) {
    const fx = floor(x / 4) * 4
    for (let k = 0; k < 2; k++) {
      const low = floor((k === 0 ? 48 : 66) + 9 * sin(fx / 34 + k * 2 + t * 0.16) + 5 * sin(fx / 13 + k - t * 0.23) + 0.5)
      const high = floor(((k === 0 ? 34 : 26) + 8 * sin(fx / 9 + k * 3 + t * 0.4)) / 4 + 0.5)
      const layer = floor((low - 1 - y) / high)
      if (layer >= 0 && layer < 4) {
        const near = my < 100 ? on * clamp(1 - abs(fx - mx) / 60, 0, 1) : 0
        const wave = 0.5 + 0.5 * sin(fx / 24 + t * 0.6 + k * 2)
        r = layer < 1 ? 127 : layer < 2 ? 79 : layer < 3 ? 63 : 106
        g = layer < 1 ? 227 : layer < 2 ? 199 : layer < 3 ? 143 : 95
        b = layer < 1 ? 180 : layer < 2 ? 159 : layer < 3 ? 174 : 176
        a = (0.36 - layer * 0.07) * wave + near * 0.3
      }
    }
  }
  const fall = fract(t / 23) * 23
  const tail = x - floor(120 + fall * 90)
  if (fall < 1.2 && tail > -12 && tail <= 0 && y === floor(82 + fall * 18) + floor(tail / 4)) {
    r = 240
    g = 238
    b = 230
    a = (1 + tail / 12) * (1 - fall / 1.2)
  }

  // ---- the ice and the sea glitter
  const seed = hash(x, y)
  const wave = sin(t * 1.6 + seed * 400)
  if (seed > 0.9972 && y > 128 && wave > 0.55 && a < 0.5) {
    const isSea = y < 150
    r = isSea ? 111 : 255
    g = isSea ? 200 : 255
    b = isSea ? 190 : 255
    a = (wave - 0.55) * 2
  }

  // ---- a kayak goes by, behind all that stands on the ice
  const kx = x - floor(mod(t * 6, 480)) + 50
  const ky = y - 124 - floor(sin(t * 1.3) + 0.5)
  const domeX = (x - 36) / 34
  const domeY = (y - 180) / 42
  const isTree = x > 350 && abs(x - 366) < (y - 118) * 0.32 + 4
  const isHidden = domeX * domeX + domeY * domeY < 1 || (x >= 36 && x < 47) || (x >= 92 && x < 101) || inBox(x, y, 81, 136, 31, 12) || isTree
  if (!isHidden && inBox(kx, ky, 0, 0, 48, 26)) {
    const ink = (KAYAK.at(ky * 6 + floor(kx / 8)) >> int(mod(kx, 8) * 4)) & 15
    if (ink > 0) {
      const c = INKS.at(KAYAK_INK + signed(ink) - 1)
      r = c.x
      g = c.y
      b = c.z
      a = 1
    }
    const isLeft = sin(t * 2) > 0
    if (inBox(kx, ky, isLeft ? 9 : 35, 16, 4, 6) || (ky === 16 && kx > 10 && kx < 37 && (kx < 17 || kx > 31))) {
      r = 194
      g = 163
      b = 106
      a = 1
    }
  }

  // ---- penguins flap by turns
  for (let k = 0; k < 4; k++) {
    const px = k < 3 ? 38 + k * 14 : 368
    const py = k === 0 ? 193 : k === 1 ? 195 : 192
    if (fract(t / 3.7 + k * 0.27) < 0.2 && mod(floor(t * 7), 2) < 1 && (inBox(x, y, px - 2, py + 4, 2, 2) || inBox(x, y, px + 10, py + 4, 2, 2))) {
      r = 35
      g = 42
      b = 59
      a = 1
    }
  }

  // ---- the line in the water, and a fish that leaps past it
  const dip = floor(sin(t * 1.7) + 0.5)
  if (x === 329 && y > 181 && y < 196 + dip) {
    r = 201
    g = 215
    b = 238
    a = 0.6
  }
  if (inBox(x, y, 328, 196 + dip, 3, 2)) {
    r = 201
    g = 79
    b = 67
    a = 1
  }
  const leap = fract(t / 11) * 8
  if (leap < 1) {
    const jx = x - floor(320 + leap * 12)
    const jy = y - floor(195 - 88 * leap * (1 - leap))
    const row = leap < 0.5 ? jy : 6 - jy
    if (y < 198 && inBox(jx, row, 0, 0, 16, 8)) {
      const ink = (FISH.at(row * 2 + floor(jx / 8)) >> int(mod(jx, 8) * 4)) & 15
      if (ink > 0) {
        const c = INKS.at(FISH_INK + signed(ink) - 1)
        r = c.x
        g = c.y
        b = c.z
        a = 1
      }
    }
  }

  // ---- the bear snores
  for (let k = 0; k < 2; k++) {
    const life = fract(t / 5 + k * 0.5)
    const zx = x - floor(320 - life * 6 + sin(life * 6) * 2)
    const zy = y - floor(162 - life * 22)
    if (inBox(zx, zy, 0, 0, 4, 5) && ((SNORE.at(zy) >> int(zx)) & 1) > 0) {
      r = 240
      g = 238
      b = 230
      a = min(1, (1 - life) * 2)
    }
  }

  // ---- a penguin slides across on its belly
  const slide = floor(mod(t * 34, 1300)) - 40
  const bx = x - slide
  const by = y - 203
  if (inBox(bx, by, 0, 0, 24, 12)) {
    const ink = (SLIDER.at(by * 3 + floor(bx / 8)) >> int(mod(bx, 8) * 4)) & 15
    if (ink > 0) {
      const c = INKS.at(SLIDER_INK + signed(ink) - 1)
      r = c.x
      g = c.y
      b = c.z
      a = 1
    }
  }
  if (y > 210 && y < 215 && bx < 2 && bx > -26 && hash(x, y + floor(t * 8)) > 0.8 - bx * 0.012 - 0.3) {
    r = 255
    g = 255
    b = 255
    a = 1 + bx / 26
  }

  // ---- eyes on the mouse, a blink now and then, and a heart for a visit.
  for (let k = 0; k < 4; k++) {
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
