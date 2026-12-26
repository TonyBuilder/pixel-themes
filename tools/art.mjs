// What every scene is drawn with: a grid of flat colored cells, written out as an Svg,
// and the packing that hands moving sprites to a theme's shader.
import fs from 'node:fs'
export const W = 384, H = 216
export const random = seed => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296
export class L {
  constructor(w = W, h = H) { this.w = w; this.h = h; this.d = Array(w * h).fill(null) }
  r(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < this.w && j < this.h) this.d[j * this.w + i] = c
    return this
  }
  // Blocks of one color become boxes and single rows become strokes, whichever is
  // shorter: a small drawing loads fast. Rows sit on their middle, so boxes start half a cell up.
  svg() {
    const rows = new Map(), boxes = new Map(), seen = new Uint8Array(this.w * this.h)
    const put = (m, c, v) => { if (!m.has(c)) m.set(c, []); m.get(c).push(v) }
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const i = y * this.w + x, c = this.d[i]; if (!c || seen[i]) continue
      const isSame = (n, j) => this.d[j * this.w + n] === c && !seen[j * this.w + n]
      let n = 1; while (x + n < this.w && isSame(x + n, y)) n++
      let h = 1; down: while (y + h < this.h) { for (let k = 0; k < n; k++) if (!isSame(x + k, y + h)) break down; h++ }
      if (h < 3) h = 1
      for (let j = 0; j < h; j++) seen.fill(1, (y + j) * this.w + x, (y + j) * this.w + x + n)
      if (h > 1) put(boxes, c, [x, y, n, h]); else put(rows, c, [x, y, n])
    }
    let o = ''
    const go = (i, x, y, px, py, up) => i ? `m${x - px}${y < py ? '' : ' '}${y - py}` : `M${x} ${y - up}`
    for (const [c, q] of boxes) { let px = 0, py = 0, d = ''; q.forEach(([x, y, n, h], i) => { d += `${go(i, x, y, px, py, .5)}h${n}v${h}h-${n}z`; px = x; py = y }); o += `<path stroke='none' fill='${c}' d='${d}'/>` }
    for (const [c, q] of rows) { let px = 0, py = 0, d = ''; q.forEach(([x, y, n], i) => { d += `${go(i, x, y, px, py, 0)}h${n}`; px = x + n; py = y }); o += `<path stroke='${c}' d='${d}'/>` }
    return o
  }
}

export const SN = '#ebf3fb', SND = '#c2d8ee'
export const CLAY = '#d97757', SHADE = '#b85f45', INK = '#171614', IVORY = '#f0eee6', BONE = '#c9c4b6'
export const RED = '#c94f43', REDD = '#9c3a32', PINE = '#4f8262', PINED = '#3a644b', AMB = '#f0c674', AMBD = '#c2a36a', WOOD = '#8a5a43', WOODD = '#694332'
// A cell is 1.25 units of the 480 by 270 view box.
export const big = q => `<g transform='translate(0 .125)scale(1.25)'>${q}</g>`
export const at = (x, y, s) => `<g transform='translate(${x} ${y})'>${s}</g>`

// ---- sprites for the shader: eight cells to an int, four bits each, 0 is see-through
const pack = (name, l) => {
  const pal = [...new Set(l.d.filter(Boolean))]; if (pal.length > 15) throw new Error(name + ' has too many colors')
  const ints = []; for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x += 8) { let v = 0; for (let k = 0; k < 8 && x + k < l.w; k++) { const c = l.d[y * l.w + x + k]; if (c) v |= (pal.indexOf(c) + 1) << (k * 4) } ints.push(v | 0) }
  return { name, across: Math.ceil(l.w / 8), pal, ints }
}
// Writes scene.ts and the sprites (and any extra tables) in magic.ts beside it, and a loose Svg when asked for.
// theme is its season and id, such as 'christmas/cabin'
export const write = (theme, svg, sprites, extra = '') => {
  const [, , loose] = process.argv, folder = `hooks/themes/${theme}`
  const file = `${folder}/magic.ts`, ink = []
  let o = ''
  for (const [name, l] of sprites) { const q = pack(name, l); o += `const ${q.name} = table([${q.ints.join(', ')}], 'int')\nconst ${q.name}_INK = ${ink.length}\n`; ink.push(...q.pal) }
  o += `const INKS = table([${ink.map(c => `[${[1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).join(', ')}]`).join(', ')}])\n`
  o += extra
  const was = fs.readFileSync(file, 'utf8'), marks = /(\/\/ sprites, written by tools\/[\w/]+\.mjs\n)[\s\S]*?(\/\/ end of sprites)/
  if (!marks.test(was)) throw new Error(file + ' has no place for the sprites')
  fs.writeFileSync(file, was.replace(marks, (_, a, b) => a + o + b))
  fs.writeFileSync(`${folder}/scene.ts`, `// Written by tools/${theme}.mjs: change the drawing there, then run it again.\nexport const SCENE =\n  \`${svg}\`\n`)
  if (loose) fs.writeFileSync(loose, svg)
  console.log('characters:', svg.length)
}

// ---- the mascot, front on: 16 by 12 cells and four legs. x and y are the body's left and top
export const mascot = (l, x, y, legs = [4, 4, 4, 4]) => { l.r(x, y, 16, 12, CLAY); [0, 4, 10, 14].forEach((q, i) => l.r(x + q, y + 12, 2, legs[i], CLAY)); return l }
export const eyes = (l, x, y) => l.r(x + 1, y + 2, 2, 2, INK).r(x + 12, y + 2, 2, 2, INK)
export const beanie = (l, x, y, c, d) => l.r(x - 1, y - 2, 18, 2, IVORY).r(x, y - 5, 16, 3, c).r(x + 2, y - 7, 12, 2, c).r(x + 12, y - 5, 4, 3, d).r(x + 11, y - 7, 3, 2, d).r(x + 6, y - 10, 4, 3, IVORY).r(x + 9, y - 10, 1, 3, BONE)
export const santa = (l, x, y, c = RED, d = REDD) => l.r(x - 1, y - 2, 18, 2, IVORY).r(x + 1, y - 4, 14, 2, c).r(x + 2, y - 6, 11, 2, c).r(x + 1, y - 8, 9, 2, c).r(x + 1, y - 6, 3, 4, d).r(x, y - 8, 3, 2, d).r(x - 3, y - 8, 4, 4, IVORY).r(x - 3, y - 8, 1, 4, BONE)
export const elf = (l, x, y, c, d) => l.r(x - 1, y - 2, 18, 2, d).r(x + 1, y - 4, 14, 2, c).r(x + 3, y - 6, 10, 2, c).r(x + 5, y - 8, 7, 2, c).r(x + 8, y - 10, 5, 2, c).r(x + 11, y - 4, 4, 2, d).r(x + 10, y - 6, 3, 2, d).r(x + 13, y - 11, 3, 3, AMB)
export const gift = (l, x, y, w, h, c, d, tie) => l.r(x, y, w, h, c).r(x + w - 2, y, 2, h, d).r(x + (w >> 1) - 1, y, 2, h, tie).r(x, y + (h >> 1) - 1, w, 1, tie).r(x + (w >> 1) - 3, y - 2, 2, 2, tie).r(x + (w >> 1) + 1, y - 2, 2, 2, tie)
