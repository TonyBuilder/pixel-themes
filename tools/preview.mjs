// Runs a theme's magic.ts on the CPU and writes what it paints as a see-through PNG:
//   node tools/preview.mjs christmas/village out.png width height seconds [mouseX mouseY [clickAge]]
// The mouse is in points from the top left. Lay the PNG over the Svg to see the whole scene.
import fs from 'node:fs'
import { registerHooks } from 'node:module'
import { pathToFileURL } from 'node:url'
import zlib from 'node:zlib'
const [theme, out, W, H, T, MX, MY, AGE] = process.argv.slice(2).map((v, i) => (i > 1 ? Number(v) : v))
const near = (down, age) => ({ at: { x: MX, y: H - MY }, was: { x: MX, y: H - MY }, down, age, gone: 0, over: 0 })
const list = MX === undefined ? [] : [near(0, 9), ...(AGE === undefined ? [] : [near(1, AGE)])]
globalThis.__shader = { time: T, size: { x: W, y: H }, pointers: list }
const shim = `const G = globalThis.__shader
export const dt = 0, first = false, size = G.size, pointers = G.pointers
export const { abs, atan2: atan, cos, sin, floor, max, min, sign, sqrt } = Math
export const fract = v => v - Math.floor(v), mod = (a, b) => a - b * Math.floor(a / b), int = v => v | 0, signed = v => v
export const clamp = (v, a, b) => Math.min(Math.max(v, a), b)
export const vec4 = (x, y, z, w) => ({ x, y, z, w })
export const table = rows => ({ at: i => { const q = rows[Math.min(Math.max(Math.floor(i), 0), rows.length - 1)]; return Array.isArray(q) ? { x: q[0], y: q[1], z: q[2] } : q } })
export const vec2 = (x, y) => ({ x, y })
export const buffer = (o, f) => { const [w, h] = o.size, seen = new Map(); if (w === 1) return { at: () => ({ x: G.time, y: 1, z: 0, w: G.time }) }; return { sample: q => { const i = clamp(Math.floor(q.x * w), 0, w - 1), j = clamp(Math.floor(q.y * h), 0, h - 1), k = j * w + i; if (!seen.has(k)) seen.set(k, f({ uv: { x: (i + 0.5) / w, y: (j + 0.5) / h } })); return seen.get(k) } } }
export const values = r => Object.fromEntries(Object.entries(r).map(([k, q]) => [k, q[1]]))
export const picture = f => f, shader = o => o`
registerHooks({ resolve: (id, ctx, next) => (id === 'claude-code/shader' ? { url: 'data:text/javascript,' + encodeURIComponent(shim), shortCircuit: true } : next(id, ctx)) })
const { magic } = await import(pathToFileURL(`hooks/themes/${theme}/magic.ts`).href)
const raw = Buffer.alloc((W * 4 + 1) * H)
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const { x: r, y: g, z: b, w: a } = magic({ point: { x: i + 0.5, y: H - j - 0.5 } }), o = j * (W * 4 + 1) + 1 + i * 4
  if (a > 0) { raw[o] = r / a * 255; raw[o + 1] = g / a * 255; raw[o + 2] = b / a * 255; raw[o + 3] = Math.min(a, 1) * 255 }
}
const chunk = (kind, data) => { const body = Buffer.concat([Buffer.from(kind), data]), len = Buffer.alloc(4), crc = Buffer.alloc(4); len.writeUInt32BE(data.length); crc.writeUInt32BE(zlib.crc32(body)); return Buffer.concat([len, body, crc]) }
const head = Buffer.alloc(13); head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 6
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]))
