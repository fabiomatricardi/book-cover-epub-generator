import type { MotifId } from '../types'
import { rand, randInt, type Rng } from './rng'

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

export interface MotifCtx {
  rng: Rng
  box: Box
  color: string
  accent: string
  strokeWidth: number
  mono: boolean
  monoFont: string
}

const n = (v: number) => Math.round(v * 100) / 100

/* ------------------------------------------------------------------ */
/* Geometry motifs (SVG)                                               */
/* ------------------------------------------------------------------ */

function histogram({ rng, box, color, accent, strokeWidth }: MotifCtx): string {
  const count = randInt(rng, 16, 28)
  const gap = box.w / count
  const barW = Math.max(2, gap * 0.5)
  const accentStart = randInt(rng, 1, Math.max(2, Math.floor(count * 0.4)))
  const parts: string[] = []
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1)
    const envelope = 0.35 + 0.65 * Math.abs(Math.sin(t * Math.PI * 1.4 + 0.6))
    const jitter = 0.7 + rng() * 0.3
    const h = Math.max(6, box.h * 0.82 * envelope * jitter)
    const isAccent = i >= accentStart && i < accentStart + Math.max(1, Math.floor(count * 0.12))
    parts.push(
      `<rect x="${n(box.x + i * gap)}" y="${n(box.y + box.h - h)}" width="${n(barW)}" height="${n(h)}" fill="${isAccent ? accent : color}" />`,
    )
  }
  return `<g stroke-width="${strokeWidth}">${parts.join('')}</g>`
}

function dotmatrix({ rng, box, color, accent }: MotifCtx): string {
  const cols = randInt(rng, 10, 16)
  const rows = Math.max(6, Math.round((cols * box.h) / box.w))
  const cw = box.w / cols
  const ch = box.h / rows
  const cx = cols / 2
  const cy = rows / 2
  const parts: string[] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const d = Math.hypot((c - cx) / cx, (r - cy) / cy)
      const falloff = Math.max(0, 1 - d * 1.05)
      const jitter = 0.55 + rng() * 0.45
      const rad = Math.max(0.8, (Math.min(cw, ch) / 2) * 0.82 * falloff * jitter)
      if (rad < 1) continue
      const hot = falloff > 0.78 && rng() > 0.6
      parts.push(
        `<circle cx="${n(box.x + cw * (c + 0.5))}" cy="${n(box.y + ch * (r + 0.5))}" r="${n(rad)}" fill="${hot ? accent : color}" />`,
      )
    }
  }
  return `<g>${parts.join('')}</g>`
}

function waveform({ rng, box, color, accent, strokeWidth }: MotifCtx): string {
  const points: string[] = []
  const steps = 48
  const amp = box.h * 0.42
  const freq = rand(rng, 0.8, 1.6)
  const phase = rng() * Math.PI
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const y = box.y + box.h / 2 - Math.sin(t * Math.PI * 2 * freq + phase) * amp * (0.4 + 0.6 * Math.sin(t * Math.PI))
    points.push(`${n(box.x + t * box.w)},${n(y)}`)
  }
  const marker = rand(rng, 0.3, 0.8)
  const my =
    box.y +
    box.h / 2 -
    Math.sin(marker * Math.PI * 2 * freq + phase) * amp * (0.4 + 0.6 * Math.sin(marker * Math.PI))
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="${strokeWidth}">
    <polyline points="${points.join(' ')}" stroke="${color}" />
    <circle cx="${n(box.x + marker * box.w)}" cy="${n(my)}" r="${n(strokeWidth * 2.4)}" fill="${accent}" stroke="none" />
  </g>`
}

function flowchart({ rng, box, color, accent, strokeWidth, mono }: MotifCtx): string {
  const rows = randInt(rng, 2, 4)
  const gap = 18
  const blockH = (box.h - gap * (rows - 1)) / rows
  const parts: string[] = []
  let accentPlaced = false
  for (let i = 0; i < rows; i++) {
    const indent = i === 0 ? 0 : rand(rng, 0, box.w * 0.18)
    const width = box.w * rand(rng, 0.72, 1) - indent
    const x = box.x + indent
    const y = box.y + i * (blockH + gap)
    parts.push(
      `<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(blockH)}" rx="${mono ? 2 : 4}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" />`,
    )
    if (!accentPlaced && rng() > 0.5) {
      accentPlaced = true
      parts.push(`<circle cx="${n(x + width - 9)}" cy="${n(y + 9)}" r="3.4" fill="${accent}" />`)
    }
    if (i < rows - 1) {
      const cx = x + width * 0.2
      parts.push(
        `<line x1="${n(cx)}" y1="${n(y + blockH)}" x2="${n(cx)}" y2="${n(y + blockH + gap)}" stroke="${color}" stroke-width="${strokeWidth}" />`,
      )
    }
  }
  return `<g stroke-linecap="square">${parts.join('')}</g>`
}

function ring({ rng, box, color, accent, strokeWidth }: MotifCtx): string {
  const cx = box.x + box.w / 2
  const cy = box.y + box.h / 2
  const r = Math.min(box.w, box.h) * 0.38
  const arc = rand(rng, 0.4, 0.85) * Math.PI * 2
  const start = rng() * Math.PI * 2
  const end = start + arc
  const p = (a: number, radius = r) => `${n(cx + Math.cos(a) * radius)},${n(cy + Math.sin(a) * radius)}`
  const large = arc > Math.PI ? 1 : 0
  const ticks = randInt(rng, 2, 4)
  const tickParts: string[] = []
  for (let i = 0; i < ticks; i++) {
    const a = start + (arc * (i + 0.5)) / ticks
    tickParts.push(
      `<line x1="${n(cx + Math.cos(a) * (r - 10))}" y1="${n(cy + Math.sin(a) * (r - 10))}" x2="${n(cx + Math.cos(a) * (r + 10))}" y2="${n(cy + Math.sin(a) * (r + 10))}" stroke="${color}" stroke-width="${strokeWidth}" />`,
    )
  }
  const nodeA = start + arc * rand(rng, 0.2, 0.8)
  return `<g fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round">
    <path d="M ${p(start)} A ${r} ${r} 0 ${large} 1 ${p(end)}" />
    <path d="M ${p(start + 0.12)} A ${r - 14} ${r - 14} 0 ${large} 1 ${p(end - 0.05)}" opacity="0.55" />
    ${tickParts.join('')}
    <circle cx="${n(box.x + box.w / 2)}" cy="${n(box.y + box.h / 2)}" r="12" fill="none" />
    <circle cx="${n(box.x + box.w / 2)}" cy="${n(box.y + box.h / 2)}" r="5" fill="${color}" stroke="none" />
    <circle cx="${n(cx + Math.cos(nodeA) * r)}" cy="${n(cy + Math.sin(nodeA) * r)}" r="4.5" fill="${accent}" stroke="none" />
  </g>`
}

function brace({ rng, box, color, accent, strokeWidth }: MotifCtx): string {
  const midY = box.y + box.h / 2
  const indent = box.w * 0.14
  const x1 = box.x
  const x2 = box.x + box.w
  const path = [
    `M ${n(x1 + 12)} ${n(box.y)}`,
    `L ${n(x1)} ${n(box.y + 12)}`,
    `L ${n(box.x + indent)} ${n(midY - 26)}`,
    `L ${n(box.x + indent)} ${n(midY)}`,
    `L ${n(box.x + indent * 0.35)} ${n(midY + 5)}`,
    `L ${n(box.x + indent)} ${n(midY + 10)}`,
    `L ${n(box.x + indent)} ${n(box.y + box.h - 12)}`,
    `L ${n(x1 + 12)} ${n(box.y + box.h)}`,
    `M ${n(x2 - 12)} ${n(box.y)}`,
    `L ${n(x2)} ${n(box.y + 12)}`,
    `L ${n(x2 - indent)} ${n(midY - 26)}`,
    `L ${n(x2 - indent)} ${n(midY)}`,
    `L ${n(x2 - indent * 0.35)} ${n(midY + 5)}`,
    `L ${n(x2 - indent)} ${n(midY + 10)}`,
    `L ${n(x2 - indent)} ${n(box.y + box.h - 12)}`,
    `L ${n(x2 - 12)} ${n(box.y + box.h)}`,
  ].join(' ')
  const lines = randInt(rng, 2, 4)
  const lineParts: string[] = []
  for (let i = 0; i < lines; i++) {
    const w = box.w * rand(rng, 0.18, 0.34)
    lineParts.push(
      `<line x1="${n(box.x + box.w / 2 - w / 2)}" y1="${n(midY - 12 + i * 14)}" x2="${n(box.x + box.w / 2 + w / 2)}" y2="${n(midY - 12 + i * 14)}" stroke="${color}" stroke-width="${strokeWidth}" />`,
    )
  }
  return `<g fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">
    <path d="${path}" />
    ${lineParts.join('')}
    <circle cx="${n(box.x + box.w / 2 + 26)}" cy="${n(midY + 2)}" r="4.5" fill="${accent}" stroke="none" />
  </g>`
}

function textlines({ rng, box, color, accent, strokeWidth }: MotifCtx): string {
  const count = randInt(rng, 6, 11)
  const lh = box.h / (count + 1)
  const parts: string[] = []
  for (let i = 0; i < count; i++) {
    const w = box.w * rand(rng, 0.45, 1)
    const y = box.y + lh * (i + 0.8)
    parts.push(
      `<line x1="${n(box.x)}" y1="${n(y)}" x2="${n(box.x + w)}" y2="${n(y)}" stroke="${color}" stroke-width="${strokeWidth}" />`,
    )
  }
  parts.push(
    `<circle cx="${n(box.x + box.w * 0.72)}" cy="${n(box.y + lh * (Math.floor(count / 2) + 0.8))}" r="${n(strokeWidth * 1.6)}" fill="${accent}" />`,
  )
  return `<g stroke-linecap="round">${parts.join('')}</g>`
}

function circuit({ rng, box, color, accent, strokeWidth }: MotifCtx): string {
  const cols = randInt(rng, 3, 4)
  const rows = randInt(rng, 3, 4)
  const cw = box.w / cols
  const ch = box.h / rows
  const parts: string[] = []
  const nodes: { x: number; y: number }[] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = box.x + cw * (c + 0.5) + rand(rng, -4, 4)
      const y = box.y + ch * (r + 0.5) + rand(rng, -4, 4)
      nodes.push({ x, y })
      parts.push(`<circle cx="${n(x)}" cy="${n(y)}" r="4" fill="none" stroke="${color}" stroke-width="${strokeWidth}" />`)
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c
      if (c < cols - 1 && rng() > 0.25) {
        const a = nodes[idx]
        const b = nodes[idx + 1]
        parts.push(
          `<polyline points="${n(a.x)},${n(a.y)} ${n((a.x + b.x) / 2)},${n(a.y)} ${n((a.x + b.x) / 2)},${n(b.y)} ${n(b.x)},${n(b.y)}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" />`,
        )
      }
      if (r < rows - 1 && rng() > 0.35) {
        const a = nodes[idx]
        const b = nodes[idx + cols]
        parts.push(
          `<polyline points="${n(a.x)},${n(a.y)} ${n(a.x)},${n((a.y + b.y) / 2)} ${n(b.x)},${n((a.y + b.y) / 2)} ${n(b.x)},${n(b.y)}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" />`,
        )
      }
    }
  }
  const hot = nodes[randInt(rng, 0, nodes.length - 1)]
  parts.push(`<circle cx="${n(hot.x)}" cy="${n(hot.y)}" r="6" fill="${accent}" />`)
  return `<g stroke-linecap="round" stroke-linejoin="round">${parts.join('')}</g>`
}

/* ------------------------------------------------------------------ */
/* ASCII motif                                                         */
/* ------------------------------------------------------------------ */

const ASCII_CHARS = ['/', '\\', '|', '-', '+', '*', 'o', '.', ':', '=', '~', '^', '#']

function asciiPlot({ rng, box, color, accent, monoFont }: MotifCtx): string {
  const cols = Math.max(14, Math.round(box.w / 9))
  const rows = Math.max(8, Math.round(box.h / 15))
  const fontSize = 9
  const cw = box.w / cols
  const ch = box.h / rows
  const kind = randInt(rng, 0, 2)
  const lines: string[] = []
  for (let r = 0; r < rows; r++) {
    let line = ''
    for (let c = 0; c < cols; c++) {
      const t = c / (cols - 1)
      let active = false
      if (kind === 0) {
        const wave = 0.5 + 0.34 * Math.sin(t * Math.PI * 4 + r * 0.2)
        active = Math.abs(r / (rows - 1) - wave) < 0.09
      } else if (kind === 1) {
        const env = 1 - Math.abs(t - 0.5) * 1.6
        const h = Math.max(0, env)
        active = r / (rows - 1) > 1 - h - 0.06
        if (!active && r / (rows - 1) > 1 - h) active = rng() > 0.5
      } else {
        const d = Math.hypot(t - 0.5, r / (rows - 1) - 0.5)
        active = Math.abs(d - 0.32) < 0.045 || d < 0.05
      }
      if (kind === 2 && d0(t, r, rows) && rng() > 0.55) active = true
      line += active ? ASCII_CHARS[randInt(rng, 0, ASCII_CHARS.length - 1)] : ' '
    }
    lines.push(line)
  }
  const rowsSvg = lines
    .map(
      (line, i) =>
        `<text x="${n(box.x)}" y="${n(box.y + ch * (i + 0.78))}" xml:space="preserve" fill="${i === Math.floor(rows / 2) ? accent : color}">${escapeXml(line)}</text>`,
    )
    .join('')
  return `<g font-family="${monoFont}" font-size="${fontSize}" font-weight="500">${rowsSvg}</g>`

  function d0(t: number, r: number, rr: number) {
    return Math.hypot(t - 0.5, r / (rr - 1) - 0.5) < 0.34
  }
}

export const escapeXml = (s: string): string =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const GEOMETRIC: Record<Exclude<MotifId, 'ascii-plot'>, (ctx: MotifCtx) => string> = {
  histogram,
  dotmatrix,
  waveform,
  flowchart,
  ring,
  brace,
  textlines,
  circuit,
}

export const MOTIF_LABELS: { id: MotifId; name: string }[] = [
  { id: 'histogram', name: 'Histogram' },
  { id: 'dotmatrix', name: 'Dot matrix' },
  { id: 'waveform', name: 'Waveform' },
  { id: 'flowchart', name: 'Flowchart' },
  { id: 'ring', name: 'Orbit ring' },
  { id: 'brace', name: 'Brace frame' },
  { id: 'textlines', name: 'Text lines' },
  { id: 'circuit', name: 'Circuit' },
  { id: 'ascii-plot', name: 'ASCII plot' },
]

export function renderMotif(id: MotifId, ctx: MotifCtx): string {
  if (id === 'ascii-plot') return asciiPlot(ctx)
  return (GEOMETRIC[id] ?? histogram)(ctx)
}
