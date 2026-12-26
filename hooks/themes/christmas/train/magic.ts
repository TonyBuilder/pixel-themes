// Everything that moves or answers the mouse, laid over the still carriage.
// It works on the drawing's own grid: 384 by 216 cells, pinned to the bottom
// right as the Svg is, y down. Numbers are kept plain (no vector arithmetic),
// so tools/preview.mjs can run this same file without a GPU.
import {
  abs, buffer, clamp, cos, dt, first, floor, fract, int, max, min, mod, picture, pointers, shader, sign,
  signed, sin, size, sqrt, table, values, vec2, vec4,
} from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

// sprites, written by tools/christmas/train.mjs
const BALL = table([4096, 4096, 2236928, 35791392, 71443232, 71442976, 71442976, 35791392, 2236928], 'int')
const BALL_INK = 0
const INKS = table([[240, 198, 116], [111, 148, 181], [240, 238, 230], [84, 116, 145]])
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
    if (q.down < 0.5 && q.gone <= 0 && v.mouse > 0.5 && (mx < 100 || mx > 284) && my > 44 && my < 114) {
      pace = 3
    }
  }
  const step = min(dt, 0.1) * v.motion
  return vec4(isNew ? 98 : was.x + step, isNew ? 1 : min(was.y + 1, 9), 1 - was.z, isNew ? 98 : was.w + step * pace)
})

const HEART = table([10, 31, 31, 14, 4], 'int')

// Who stands still, by the left and top of the body.
const WHO_X = table([12, 80, 20, 280], 'int')
const WHO_Y = table([144, 144, 194, 190], 'int')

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
// frame: all the while animations are off.
const drawn: Buffer = buffer({ size: [384, 216], filter: 'nearest' }, p => {
  const now = clock.at(vec2(0, 0))
  const t = now.x
  const run = now.w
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

  // ---- the country outside, near things faster than far ones
  const isGlass = y >= 46 && y < 112 && ((x >= 12 && x < 96) || (x >= 116 && x < 184) || (x >= 200 && x < 268) || (x >= 288 && x < 372))
  // One of them has its nose to the last window.
  const isBack =
    inBox(x, y, 297, 104, 22, 8) || inBox(x, y, 299, 102, 18, 2) || inBox(x, y, 300, 99, 16, 3) || inBox(x, y, 302, 97, 12, 2) || inBox(x, y, 306, 94, 4, 3)
  if (isGlass && !isBack) {
    const down = y - 46
    r = down < 16 ? 26 : down < 30 ? 36 : down < 40 ? 52 : 74
    g = down < 16 ? 33 : down < 30 ? 45 : down < 40 ? 58 : 70
    b = down < 16 ? 64 : down < 30 ? 82 : down < 40 ? 102 : 118
    if (hash(x, y) > 0.985 && down < 28) {
      r = 169
      g = 178
      b = 214
    }
    const moonX = abs(x - 351.5)
    const moonY = abs(y - 57.5)
    if (moonX < 6 && moonY < 6 && moonX + moonY < 9) {
      r = 240
      g = 238
      b = 230
    }

    // peaks, one every 58 cells
    const px = x + floor(run * 3)
    const off = floor(mod(px, 58) / 2) * 2 - 28
    if (y >= 66 + floor(abs(off) * 0.9 + 0.5)) {
      const isCap = y < 77 + mod(floor(off / 4), 2) * 3
      const isRight = off > 0
      r = isCap ? (isRight ? 141 : 185) : isRight ? 75 : 90
      g = isCap ? (isRight ? 151 : 194) : isRight ? 80 : 95
      b = isCap ? (isRight ? 192 : 224) : isRight ? 128 : 140
    }

    // hills, with a lit house here and there
    const hx = x + floor(run * 9)
    const hill = 92 + floor(5 * sin(hx / 26) + 3 * sin(hx / 11) + 0.5)
    if (y >= hill) {
      const isEdge = y < hill + 2
      r = isEdge ? 207 : 143
      g = isEdge ? 217 : 158
      b = isEdge ? 238 : 200
    }
    const plot = floor(hx / 64)
    const lot = hx - plot * 64 - 20
    const mid = plot * 64 + 25
    const floorY = 95 + floor(5 * sin(mid / 26) + 3 * sin(mid / 11) + 0.5)
    if (hash(plot, 3) > 0.35 && lot >= -1 && lot < 12 && y >= floorY - 11 && y < floorY) {
      const isRoof = y < floorY - 6
      const slope = (floorY - 7 - y) * 1.2
      const isLit = !isRoof && y >= floorY - 5 && y < floorY - 2 && ((lot >= 2 && lot < 4) || (lot >= 7 && lot < 9))
      if (isRoof ? abs(lot - 5.5) < 7 - slope : lot >= 0 && lot < 11) {
        r = isLit ? 240 : isRoof ? 235 : 107
        g = isLit ? 198 : isRoof ? 243 : 74
        b = isLit ? 116 : isRoof ? 251 : 72
      }
    }

    // a row of firs, and the snow beside the track
    const tx = x + floor(run * 24)
    const tree = floor(tx / 19)
    const size = 12 + floor(hash(tree, 7) * 9)
    const from = tx - tree * 19 - 9
    const high = 106 - y
    if (hash(tree, 11) > 0.25 && high >= 0 && high < size) {
      const wide = high < 2 ? 1 : 1 + floor((size - high) * 0.42) - mod(floor(high / 2), 2)
      if (abs(from) <= wide) {
        const isRight = from > 0
        const isSnow = !isRight && mod(high, 4) < 1 && high > 2
        r = high < 2 ? 74 : isSnow ? 207 : isRight ? 47 : 63
        g = high < 2 ? 46 : isSnow ? 217 : isRight ? 74 : 97
        b = high < 2 ? 35 : isSnow ? 238 : isRight ? 69 : 86
      }
    }
    if (y >= 104) {
      const isEdge = y < 105
      const isStreak = hash(floor((x + floor(run * 52)) / 9), y) > 0.8
      r = isEdge ? 238 : isStreak ? 168 : 195
      g = isEdge ? 243 : isStreak ? 183 : 207
      b = isEdge ? 251 : isStreak ? 215 : 230
    }

    // telegraph poles flick past, their wires dip between them
    const wx = x + floor(run * 60)
    const pole = mod(wx, 150)
    const bow = (pole - 75) / 75
    if (y === 58 + floor(5 * (1 - bow * bow) + 0.5)) {
      r = 20
      g = 24
      b = 44
    }
    if ((pole < 2 || pole > 148.5) && y > 53) {
      r = 44
      g = 36
      b = 48
    }
    if ((pole < 6 || pole > 144.5) && y >= 57 && y < 59) {
      r = 44
      g = 36
      b = 48
    }

    // snow, blown back along the train
    for (let k = 0; k < 2; k++) {
      const u = x + floor(run * (k === 0 ? 26 : 44))
      const v2 = y - floor(t * (k === 0 ? 7 : 11))
      const sx = floor(u / 17)
      const sy = floor(v2 / 13)
      const at = u - sx * 17 - floor(hash(sx + k * 31, sy) * 14)
      if (at >= 0 && at < 1 + k && v2 - sy * 13 === floor(hash(sy + 57, sx + k * 13) * 13)) {
        r = 228
        g = 233
        b = 246
      }
    }
    // The cursor's light shows on the glass too.
    const isNear = far < 24 ? on * (far < 13 ? 0.17 : 0.08) : 0
    r = r + (240 - r) * isNear
    g = g + (198 - g) * isNear
    b = b + (116 - b) * isNear
    a = 1
  }

  // ---- baubles under the racks sway with the carriage
  for (let k = 0; k < 6; k++) {
    const hang = k < 3 ? 26 + k * 28 : 218 + k * 28
    const drop = y - 34
    const bx = x - hang - floor(sin(t * 2.3 + k * 0.4) * drop * 0.16 + 0.5)
    if (inBox(bx, drop, 0, 0, 8, 9)) {
      const ink = (BALL.at(drop) >> int(mod(bx, 8) * 4)) & 15
      if (ink > 0) {
        const c = INKS.at(BALL_INK + signed(ink) - 1)
        r = c.x
        g = c.y
        b = c.z
        a = 1
      }
    }
  }

  // ---- steam off the cups and the pot
  for (let k = 0; k < 6; k++) {
    const life = fract(t / 4 + k * 0.29)
    const from = mod(k, 3) < 1 ? 37 : mod(k, 3) < 2 ? 67 : 60
    const high = mod(k, 3) < 2 ? 146 : 174
    if (inBox(x, y, floor(from + sin(life * 6 + k) * 1.5), floor(high - life * 10), 2, 2)) {
      r = 240
      g = 238
      b = 230
      a = 0.6 * (1 - life)
    }
  }

  // ---- the sleeper snores
  for (let k = 0; k < 2; k++) {
    const life = fract(t / 5 + k * 0.5)
    const zx = x - floor(358 + life * 6 + sin(life * 6) * 2)
    const zy = y - floor(141 - life * 17)
    if (inBox(zx, zy, 0, 0, 4, 5) && ((SNORE.at(zy) >> int(zx)) & 1) > 0) {
      r = 240
      g = 238
      b = 230
      a = min(1, (1 - life) * 2)
    }
  }

  // ---- the little tree glitters
  const seed = hash(x, y + 5)
  const wave = sin(t * 2.2 + seed * 300)
  if (y > 166 && y < 200 && abs(x - 361.5) < (y - 162) * 0.36 && seed > 0.96 && wave > 0.1) {
    r = 255
    g = 236
    b = 190
    a = wave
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
