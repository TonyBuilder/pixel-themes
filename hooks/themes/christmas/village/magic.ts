// Everything that moves or answers the mouse, laid over the still village.
// It works on the drawing's own grid: 384 by 216 cells, pinned to the bottom
// right as the Svg is, y down. Numbers are kept plain (no vector arithmetic),
// so tools/preview.mjs can run this same file without a GPU.
import {
  abs, buffer, clamp, cos, dt, first, floor, fract, int, max, min, mod, picture, pointers, shader, sign, sin, size,
  signed, sqrt, table, values, vec2, vec4,
} from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

// sprites, written by tools/christmas/village.mjs
const WALKER = table([0, 0, 0, 0, 0, 0, 0, 35786752, 0, 0, 0, 0, 0, 0, 35786752, 0, 0, 0, 0, 0, 0, 841093120, 1145324611, 0, 0, 0, 0, 0, 841093120, 1145324611, 0, 0, 0, 0, 0, 855638016, 1145324595, 1092, 0, 0, 0, 0, 855638016, 1145324595, 1092, 0, 0, 0, 0, 805306368, 1145324611, 279620, 0, 0, 0, 0, 805306368, 1145324611, 279620, 0, 0, 0, 0, 572522496, 572662306, 35791394, 0, 0, 0, 0, 572522496, 572662306, 35791394, 0, 0, 0, 0, 1426063360, 1431655765, 5592405, 0, 0, 0, 0, 1426063360, 1431655765, 5592405, 0, 0, 0, 0, 1426063360, 1431655765, 5592405, 0, 0, 0, 0, 1426063360, 1431655765, 5592405, 0, 0, 0, 0, 1426063360, 1431655765, 5592405, 0, 0, 0, 0, 1432704256, 1431655765, 1448432981, 85, 0, 0, 0, 1432704256, 1431655765, 1448432981, 85, 0, 0, 0, 1432704256, 1431655765, 1448432981, 1877, 0, 0, 0, 1432704256, 1431655765, 1448432981, 30549, 0, 0, 0, 1426063360, 1431655765, 5592405, 487424, -2004320256, 0, 0, 1426063360, 1431655765, 5592405, 7798784, -2004320256, 0, 0, 1426063360, 1431655765, 5592405, 124780544, -2004318080, 136, 0, 0, 0, 0, -1761607680, -2004318071, 43690, 0, 0, 0, 0, -1879048192, -2004318071, 43690, 0, 0, 0, 0, -1879048192, -2004318071, 43690, 0, 0, 0, 0, -1879048192, -1717986919, 153, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 'int')
const WALKER_INK = 0
const SLEIGH = table([0, 0, 0, 0, 0, 0, 0, 0, 285212672, 8738, 0, 0, 0, 0, 0, 0, 285212672, 8738, 0, 855846912, 805306368, 13059, 855846912, 0, 268435456, 69905, 0, 50528256, 0, 771, 50528256, 0, 1073741824, 279620, 0, 50528256, 0, 771, 50528256, 0, 1181110272, 291911, 0, -2004353024, 0, 34952, -2004353024, 0, 1181112729, 279620, 0, -2021130240, 0, 34696, -2021130240, 0, 1181112729, 279620, 0, -2004353024, 0, 34952, -2004353024, 10, 1181112729, 279620, -1157627904, -2004318072, -2004305152, -1157592952, -2004318072, 0, 572664217, 35791394, -1157627904, 559240, -2004305152, -1157627896, 559240, 0, 572664217, -1037950430, -1144206132, -859273080, -2004304948, -1144206136, 559240, 0, 572662304, 35791394, -1157627904, 559240, -2004305152, -1157627896, 559240, 0, 572662304, 35791394, 184549376, 526344, 134744832, 184549384, 526344, 0, 12288, 196608, 184549379, 526344, 134744832, 184549384, 526344, 0, 858993456, 858993459, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 'int')
const SLEIGH_INK = 10
const SKATER = table([0, 0, 0, 0, 17825792, 0, 0, 17965602, 0, 570425344, 3351074, 0, 570425344, 3351074, 0, 286261248, 17895697, 0, 1140850688, 4473924, 0, 1140850688, 1145324612, 0, 1140850688, 1145324612, 0, 1145307136, 4473924, 0, 1145307136, 4473924, 0, 570425344, 2236962, 0, 67108864, 4210692, 0, 67108864, 4210692, 0, 1431306240, 89477125, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 'int')
const SKATER_INK = 22
const INKS = table([[201, 196, 182], [240, 238, 230], [156, 58, 50], [201, 79, 67], [217, 119, 87], [184, 95, 69], [169, 128, 92], [235, 243, 251], [154, 153, 148], [194, 216, 238], [240, 238, 230], [201, 79, 67], [194, 163, 106], [217, 119, 87], [105, 67, 50], [138, 90, 67], [23, 22, 20], [150, 105, 79], [156, 58, 50], [255, 107, 87], [116, 80, 60], [107, 104, 97], [240, 238, 230], [111, 148, 181], [84, 116, 145], [217, 119, 87], [213, 216, 222]])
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

// Whoever looks at the mouse: body's left and top, eye size, second eye, and
// the row the eyes rest on. The last two move, so their place is worked out.
const CAMPER_X = 76
const CAMPER_Y = 181
const HELPER_X = 320
const HELPER_Y = 138
const BIG_X = 350
const BIG_Y = 182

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

  // ---- bulbs breathe in four groups, and light up as the mouse comes near
  const span = floor((x - 6) / 64)
  const along = x - 6 - span * 64
  const nth = floor((along - 4) / 11)
  const start = nth * 11 + 5
  if (nth >= 0 && nth < 6 && y < 36) {
    const sag = (start - 32) / 32
    const top = 19 + floor(8 * (1 - sag * sag) + 0.5)
    const kind = mod((span + 1) * 6 + nth, 4)
    const lit = on * clamp((40 - far) / 16, 0, 1)
    const isBulb = along >= start && along < start + 2 && y >= top && y < top + 3
    const isHalo = along >= start - 2 && along < start + 4 && y >= top - 1 && y < top + 5
    if (isBulb) {
      r = 25
      g = 25
      b = 24
      a = 0.32 - 0.32 * cos(t * 1.2 + kind * 1.6)
    }
    if (lit > 0 && (isBulb || isHalo)) {
      r = kind < 1 ? 255 : kind < 2 ? 255 : kind < 3 ? 160 : 255
      g = kind < 1 ? 150 : kind < 2 ? 222 : kind < 3 ? 225 : 120
      b = kind < 1 ? 115 : kind < 2 ? 140 : kind < 3 ? 175 : 110
      a = (isBulb ? 1 : 0.28) * lit
    }
  }

  const eave = floor((x - 42) / 5)
  if (eave >= 0 && eave < 9 && inBox(x - 42 - eave * 5, y - 156 - mod(eave, 2), 0, 0, 2, 2)) {
    r = 60
    g = 40
    b = 30
    a = 0.32 - 0.32 * cos(t * 1.2 + mod(eave, 4) * 1.6)
  }

  // ---- smoke from the chimney
  for (let k = 0; k < 2; k++) {
    const life = fract(t / 9 + k * 0.5)
    const sx = x - floor(71 + life * 9)
    const sy = y - floor(126 - life * 28)
    const isPuff = (inBox(sx, sy, 0, 1, 7, 3) || inBox(sx, sy, 1, 0, 5, 5)) && a < 0.9
    if (isPuff) {
      r = 111
      g = 109
      b = 105
      a = 0.55 * (1 - life) * clamp(life * 8, 0, 1)
    }
  }

  // ---- the sleigh, once in a while
  const trip = fract(t / 80 + 0.2)
  const way = clamp((trip - 0.3) / 0.42, 0, 1)
  const lx = x - floor(-70 + way * 470)
  const ly = y - floor(54 - way * 20)
  if (inBox(lx, ly, 0, 0, 62, 18)) {
    const ink = (SLEIGH.at(ly * 8 + floor(lx / 8)) >> int(mod(lx, 8) * 4)) & 15
    if (ink > 0) {
      const c = INKS.at(SLEIGH_INK + signed(ink) - 1)
      r = c.x
      g = c.y
      b = c.z
      a = 1
    }
  }

  // ---- the campfire: taller with the mouse beside it
  const warm = on * clamp((26 - max(abs(mx - 102), abs(my - 184))) / 8, 0, 1)
  const col = x - 97
  const up = 187 - y
  if (col >= 0 && col < 10 && up >= 0 && up < 24) {
    const mid = 5 - abs(col - 4.5)
    const tall = floor(2 + mid * 2.1 + sin(t * 3 + col * 1.9) * 1.6 + warm * mid * 1.6)
    if (up < tall) {
      const isCore = mid > 1.6 && up < tall * 0.55
      r = isCore ? 240 : 217
      g = isCore ? 198 : 119
      b = isCore ? 116 : 87
      a = 1
    }
  }
  for (let k = 0; k < 5; k++) {
    const life = fract(t * 0.23 + k * 0.21)
    const ex = floor(102 + sin(k * 2.4 + life * 5) * (2 + life * 6))
    const ey = floor(176 - life * (14 + warm * 22))
    if (x === ex && y === ey) {
      r = 240
      g = 170
      b = 90
      a = 1 - life
    }
  }

  // ---- sparks off the sparkler
  for (let k = 0; k < 9; k++) {
    const life = fract(t * 0.6 + k * 0.37)
    const turn = k * 2.4 + floor(t * 0.6 + k * 0.37) * 1.7
    const reach = 2.5 + life * 5.5
    if (x === floor(368.5 + cos(turn) * reach) && y === floor(178.5 + sin(turn) * reach)) {
      r = 240
      g = 198
      b = 116
      a = 1 - life * 0.6
    }
  }

  // ---- the tree: it glitters a little, and more with the mouse, whose visit gives the star rays
  const treeX = abs(x - 346)
  const isTree = y > 100 && y < 180 && treeX < 4 + (y - 100) * 0.26
  const keen = on * clamp((34 - max(abs(mx - 346), abs(my - 138) - 20)) / 8, 0, 1)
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
  const rayX = abs(x - 345.5)
  const rayY = abs(y - 97)
  const ray = 7.5 + keen * 4 + sin(t * 1.6) * 1.5
  if ((rayX < 1 && rayY > 6 && rayY < ray) || (rayY < 1 && rayX > 6 && rayX < ray)) {
    r = 240
    g = 198
    b = 116
    a = 0.35 + keen * 0.6
  }

  // ---- the skater
  const lap = fract(t / 22)
  const glide = lap < 0.5 ? lap * 2 : 2 - lap * 2
  const skX = floor(266 + (glide * glide * (3 - 2 * glide)) * 29)
  const skY = 174
  const kx = x - skX
  const ky = y - skY
  if (inBox(kx, ky, 0, 0, 20, 18)) {
    const ink = (SKATER.at(ky * 3 + floor(kx / 8)) >> int(mod(kx, 8) * 4)) & 15
    if (ink > 0) {
      const c = INKS.at(SKATER_INK + signed(ink) - 1)
      r = c.x
      g = c.y
      b = c.z
      a = 1
    }
  }

  // ---- the one with the shovel
  const wkX = floor(mod(t * 4 + 60, 440)) - 52
  const wkY = 183
  const wx = x - wkX
  const wy = y - wkY
  if (inBox(wx, wy, 0, 0, 52, 30)) {
    const ink = (WALKER.at(wy * 7 + floor(wx / 8)) >> int(mod(wx, 8) * 4)) & 15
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
    const bx = k === 0 ? BIG_X : k === 1 ? CAMPER_X : k === 2 ? HELPER_X : k === 3 ? skX + 6 : wkX + 6
    const by = k === 0 ? BIG_Y : k === 1 ? CAMPER_Y : k === 2 ? HELPER_Y : k === 3 ? skY + 6 : wkY + 11
    const isBig = k === 0 || k === 4
    const s = isBig ? 2 : 1
    const one = 1 * s - (isBig ? 1 : 0)
    const two = k === 0 ? 12 : k === 4 ? 13 : 6
    const row = s
    const toX = mx - (bx + 4 * s)
    const toY = my - (by + 3 * s)
    const lookX = on > 0.1 && abs(toX) > 3 * s ? sign(toX) : 0
    const lookY = on > 0.1 && abs(toY) > 6 * s ? sign(toY) : 0
    const ex = x - bx
    const ey = y - by
    // The rest of the face is flat, so skin over the drawn eyes hides them.
    const start = k === 4 ? 3 : one
    if (ey >= row && ey < row + s && ((ex >= start && ex < start + s) || (ex >= two && ex < two + s))) {
      r = 217
      g = 119
      b = 87
      a = 1
    }
    const isShut = v.motion > 0.5 && fract(t / 5.3 + k * 0.29) > 0.965
    const eyeY = row + (isBig ? lookY : max(lookY, 0))
    const high = isShut ? s - 1 : 0
    const at1 = start + lookX
    const at2 = two + lookX
    if ((s > 1 || !isShut) && ey >= eyeY + high && ey < eyeY + s && ((ex >= at1 && ex < at1 + s) || (ex >= at2 && ex < at2 + s))) {
      r = 23
      g = 22
      b = 20
      a = 1
    }
    const visit = on * clamp((13 * s - max(abs(toX), abs(toY + 2 * s))) / 3, 0, 1)
    const hx = x - (bx + 4 * s - 2)
    const hy = y - (by - (isBig ? 18 : 12) - floor(sin(t * 2.4 + k) + 0.5))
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
            r = 235
            g = 243
            b = 251
            a = min(1, (0.9 - q.age) * 3)
          }
        }
      }
    }
  }

  return vec4((r / 255) * a, (g / 255) * a, (b / 255) * a, a)
})

// Snow alone needs half cells, so it has a finer sheet of its own over the rest.
const snow: Buffer = buffer({ size: [768, 432], filter: 'nearest' }, p => {
  const now = clock.at(vec2(0, 0))
  const t = now.x
  if (now.y > 4 && v.motion < 0.002) {
    return snow.sample(p.uv)
  }
  const cell = max(size.x / 480, size.y / 270) * 1.25
  const gx = p.uv.x * 384
  const gy = (1 - p.uv.y) * 216
  const x = floor(gx)
  const y = floor(gy)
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

  // ---- three depths of flakes, blown aside by the mouse
  const push = on * clamp(1 - far / 34, 0, 1) * 13
  const away = max(far, 1)
  const fx = floor((gx - (nearX / away) * push) * 2)
  const fy = floor((gy - (nearY / away) * push) * 2)
  for (let k = 0; k < 3; k++) {
    const tile = k === 0 ? 48 : k === 1 ? 60 : 92
    const wide = k + 1
    const fall = floor(t * (k === 0 ? 9 : k === 1 ? 14 : 20))
    const sway = floor(sin(t * 0.4 + k * 2 + fy * 0.02) * (1.5 + k))
    const u = fx - sway + k * 17
    const down = fy - fall
    const tx = floor(u / tile)
    const ty = floor(down / tile)
    const atX = floor(hash(tx + k * 31, ty) * (tile - 4))
    const atY = floor(hash(ty + 57, tx + k * 13) * (tile - 4))
    if (inBox(u - tx * tile, down - ty * tile, atX, atY, wide, wide)) {
      const tone = k === 0 ? 122 : k === 1 ? 182 : 228
      r = tone
      g = tone
      b = tone + 4
      a = 1
    }
  }

  return vec4((r / 255) * a, (g / 255) * a, (b / 255) * a, a)
})

export const magic = picture(p => {
  const cell = max(size.x / 480, size.y / 270) * 1.25
  const across = 1 - (size.x - p.point.x) / cell / 384
  const at = vec2(across, p.point.y / cell / 216)
  const top = snow.sample(at)
  const under = drawn.sample(at)
  const left = 1 - top.w
  return vec4(top.x + under.x * left, top.y + under.y * left, top.z + under.z * left, top.w + under.w * left)
})

export default shader({ fps: 30, passes: [clock, drawn, snow, magic] })
