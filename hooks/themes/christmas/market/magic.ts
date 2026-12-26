// Everything that moves or answers the mouse, laid over the still square.
// It works on the drawing's own grid: 384 by 216 cells, pinned to the bottom
// right as the Svg is, y down. Numbers are kept plain (no vector arithmetic),
// so tools/preview.mjs can run this same file without a GPU.
import {
  abs, buffer, clamp, cos, dt, first, floor, fract, int, max, min, mod, picture, pointers, shader, sign,
  signed, sin, size, sqrt, table, values, vec2, vec4,
} from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

// sprites, written by tools/christmas/market.mjs
const WHITE = table([0, 4096, 0, 0, 4096, 0, 0, 4096, 0, 0, 4096, 0, 0, 8736, 0, 0, 8736, 0, 858783744, 1145254707, 0, 858783744, 1145254707, 0, 572653568, 572662306, 2, 1431306240, 1431655765, 0, 1431306240, 357913941, 1, 1448083456, 358962517, 35791393, 1431306240, 357913941, 36053537, 1431306240, 357913941, 35791393, 1431306240, 357913941, 35791473, 1431306240, 357913941, 8737, 89128960, 357774131, 8737, 572662032, 572732211, 8738, 572662032, 572732211, 8738, 572662032, 573011831, 34, 572662032, 572662306, 34, 572662032, 572662306, 34, -2004319984, -2004318072, 136, -2145255424, 142610440, 34, -2145255424, 142610440, 34, -2145255424, 142610440, 34, -2145255424, 142610440, 34, 2228224, 4096, 34, 0, 4096, 0, 0, 4096, 0, 0, 4096, 0, 0, 4096, 0, 0, 4096, 0, 0, 4096, 0], 'int')
const WHITE_INK = 0
const BROWN = table([0, 4096, 0, 0, 4096, 0, 0, 4096, 0, 0, 4096, 0, 0, 8736, 0, 0, 8736, 0, 858783744, 1145254707, 0, 858783744, 1145254707, 0, 572653568, 572662306, 2, 1431306240, 1431655765, 0, 1431306240, 626349397, 2, 1448083456, 627397973, 125269874, 1431306240, 626349397, 125204338, 1431306240, 626349397, 125269874, 1431306240, 626349397, 125269890, 1431306240, 626349397, 30578, 89128960, 626209587, 30578, 2004316704, 2004038451, 30583, 2004316704, 2004038451, 30583, 2004316704, 2004387976, 119, 2004316704, 2004318071, 119, 2004316704, 2004318071, 119, -1717988832, -1717986919, 153, -1871249408, 160436233, 119, -1871249408, 160436233, 119, -1871249408, 160436233, 119, -1871249408, 160436233, 119, 7798784, 4096, 119, 0, 4096, 0, 0, 4096, 0, 0, 4096, 0, 0, 4096, 0, 0, 4096, 0, 0, 4096, 0], 'int')
const BROWN_INK = 8
const INKS = table([[217, 169, 78], [240, 238, 230], [201, 79, 67], [156, 58, 50], [217, 119, 87], [23, 22, 20], [240, 198, 116], [201, 196, 182], [217, 169, 78], [240, 238, 230], [111, 148, 181], [84, 116, 145], [217, 119, 87], [23, 22, 20], [160, 112, 90], [240, 198, 116], [105, 67, 50]])
const DARK = table([[-1, 102, 6, 9], [41, 81, 4, 6], [45, 99, 6, 9], [32, 133, 6, 9], [73, 96, 6, 9], [61, 130, 6, 9], [84, 130, 6, 9], [100, 95, 6, 9], [113, 129, 6, 9], [260, 104, 6, 9], [295, 85, 4, 6], [286, 103, 6, 9], [315, 98, 6, 9], [338, 98, 6, 9], [327, 132, 6, 9], [368, 79, 4, 6]])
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
    if (q.down < 0.5 && q.gone <= 0 && v.mouse > 0.5 && mx > 266 && mx < 344 && my > 90 && my < 190) {
      pace = 3
    }
  }
  const step = min(dt, 0.1) * v.motion
  return vec4(isNew ? 98 : was.x + step, isNew ? 1 : min(was.y + 1, 9), 1 - was.z, isNew ? 98 : was.w + step * pace)
})

const HEART = table([10, 31, 31, 14, 4], 'int')

// Who stands still, by the left and top of the body.
const WHO_X = table([24, 78, 112, 86, 22, 272, 294, 316, 350], 'int')
const WHO_Y = table([150, 150, 180, 190, 192, 195, 195, 195, 194], 'int')

const DARK_COUNT = 16
const NOTE = table([28, 20, 20, 7, 7, 3], 'int')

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

  // ---- dark windows light up near the mouse, and now and then by themselves
  for (let k = 0; k < DARK_COUNT; k++) {
    const q = DARK.at(k)
    if (inBox(x, y, q.x, q.y, q.z, q.w) && x !== q.x + floor(q.z / 2)) {
      const reach = max(abs(q.x + 3 - mx), abs(q.y + 4 - my))
      const isHome = hash(floor(t / 9 + k * 0.37), k) > 0.66
      const glow = max(isHome ? 1 : 0, on * clamp((46 - reach) / 12, 0, 1))
      if (glow > 0) {
        r = 240
        g = 198
        b = 116
        a = glow
      }
    }
  }

  // ---- bulbs breathe in turns, and light up as the mouse comes near
  const span = floor((x - 0) / 64)
  const along = x - 0 - span * 64
  const nth = floor((along - 4) / 10)
  const start = nth * 10 + 6
  if (nth >= 0 && nth < 6 && y < 76) {
    const bow = (start - 32) / 32
    const top = 61 + floor(9 * (1 - bow * bow) + 0.5)
    const kind = mod(span * 6 + nth, 4)
    const lit = on * clamp((40 - far) / 16, 0, 1)
    const isBulb = along >= start && along < start + 2 && y >= top && y < top + 2
    const isHalo = along >= start - 2 && along < start + 4 && y >= top - 1 && y < top + 4
    if (isBulb) {
      r = 20
      g = 26
      b = 60
      a = 0.32 - 0.32 * cos(t * 1.2 + kind * 1.6)
    }
    if (lit > 0 && (isBulb || isHalo)) {
      r = 255
      g = 226
      b = 150
      a = (isBulb ? 1 : 0.28) * lit
    }
  }

  // ---- the tree: it glitters a little, and more with the mouse, whose visit gives the star rays
  const isTree = y > 98 && y < 180 && abs(x - 367.5) < 1 + (y - 96) * 0.26
  const keen = on * clamp((34 - max(abs(mx - 368), abs(my - 140) - 24)) / 8, 0, 1)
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
  const rayX = abs(x - 367.5)
  const rayY = abs(y - 91)
  const ray = 7.5 + keen * 4 + sin(t * 1.6) * 1.5
  if ((rayX < 1 && rayY > 6 && rayY < ray && y < 91) || (rayY < 1 && rayX > 6 && rayX < ray)) {
    r = 240
    g = 198
    b = 116
    a = 0.35 + keen * 0.6
  }

  // ---- the carousel: three riders go round the drum, the far ones behind it
  const isStage = y >= 136 && y < 178
  let isFound = false
  let foundX = 0
  let foundY = 0
  let isNearSide = false
  let isWhite = false
  if (isStage && x > 268 && x < 344) {
    for (let k = 0; k < 3; k++) {
      const turn = run * 0.5 + k * 2.094
      const isFront = sin(turn) > 0
      const left = floor(306 + cos(turn) * 22) - 12
      const top = floor(143 + sin(run * 2 + k * 1.9) * 2 + (isFront ? 1 : -3))
      const col = isFront ? 23 - (x - left) : x - left
      const row = clamp(y - top, 0, 33)
      const isBehind = !isFront && x >= 296 && x < 316
      if (inBox(col, row, 0, 0, 24, 34) && !isBehind && (isFront || !isNearSide)) {
        const at = row * 3 + floor(col / 8)
        const isPart = (((mod(k, 2) < 1 ? WHITE.at(at) : BROWN.at(at)) >> int(mod(col, 8) * 4)) & 15) > 0
        if (isPart) {
          isFound = true
          foundX = col
          foundY = row
          isNearSide = isFront
          isWhite = mod(k, 2) < 1
        }
      }
    }
  }
  if (isFound) {
    const at = foundY * 3 + floor(foundX / 8)
    const ink = ((isWhite ? WHITE.at(at) : BROWN.at(at)) >> int(mod(foundX, 8) * 4)) & 15
    const c = INKS.at((isWhite ? WHITE_INK : BROWN_INK) + signed(ink) - 1)
    const shade = isNearSide ? 1 : 0.72
    r = c.x * shade
    g = c.y * shade
    b = c.z * shade
    a = 1
  }
  const trim = floor((x - 271) / 6)
  if (y >= 132 && y < 134 && trim >= 0 && trim < 12 && x - 271 - trim * 6 < 2) {
    const isOn = mod(trim + floor(run * 2), 3) < 1
    r = 255
    g = 240
    b = 200
    a = isOn ? 1 : 0.15
  }

  // ---- steam off the urn and the cocoa
  for (let k = 0; k < 4; k++) {
    const life = fract(t / 4 + k * 0.25)
    const from = mod(k, 2) < 1 ? 68 : 80
    const high = mod(k, 2) < 1 ? 143 : 189
    if (inBox(x, y, floor(from + sin(life * 6 + k) * 1.5), floor(high - life * 11), 2, 2)) {
      r = 240
      g = 238
      b = 230
      a = 0.6 * (1 - life)
    }
  }

  // ---- the singers open their mouths by turns, and notes rise
  for (let k = 0; k < 3; k++) {
    const isSinging = sin(t * 3 + k * 2.1) > 0
    if (inBox(x, y, 279 + k * 22, 201, 2, isSinging ? 2 : 1)) {
      r = 23
      g = 22
      b = 20
      a = 1
    }
    const life = fract(t / 6 + k * 0.333)
    const nx = x - floor(281 + k * 22 + sin(life * 5 + k) * 3)
    const ny = y - floor(182 - life * 26)
    if (inBox(nx, ny, 0, 0, 5, 6) && ((NOTE.at(ny) >> int(nx)) & 1) > 0) {
      r = 255
      g = 226
      b = 160
      a = min(1, (1 - life) * 2)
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

  // ---- eyes on the mouse, a blink now and then, and a heart for a visit.
  for (let k = 0; k < 9; k++) {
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
