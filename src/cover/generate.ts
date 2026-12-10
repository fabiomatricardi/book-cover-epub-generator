import type { BookMeta, BookProject, MotifId } from '../types'
import { paletteById, type Palette } from './palettes'
import { escapeXml as esc, renderMotif } from './motifs'
import { mulberry32 } from './rng'
import { charFactor, typographyFor, wrapText, type Typography } from './typography'

export const COVER_W = 400
export const COVER_H = 600

interface TextOpts {
  x: number
  y: number
  content: string
  font: string
  size: number
  fill: string
  weight?: number
  anchor?: 'start' | 'middle' | 'end'
  spacing?: number
  opacity?: number
  italic?: boolean
}

function text(o: TextOpts): string {
  const anchor = o.anchor ?? 'start'
  return `<text x="${o.x}" y="${o.y}" font-family="${o.font}" font-size="${o.size}" font-weight="${o.weight ?? 400}" fill="${o.fill}" text-anchor="${anchor}" letter-spacing="${o.spacing ?? 0}"${o.opacity != null ? ` opacity="${o.opacity}"` : ''}${o.italic ? ' font-style="italic"' : ''}>${esc(o.content)}</text>`
}

function multiline(
  lines: string[],
  x: number,
  y: number,
  leading: number,
  o: Omit<TextOpts, 'content' | 'x' | 'y'>,
): string {
  const tspans = lines
    .map((line, i) => `<tspan x="${x}" dy="${i === 0 ? 0 : leading}">${esc(line)}</tspan>`)
    .join('')
  return `<text x="${x}" y="${y}" font-family="${o.font}" font-size="${o.size}" font-weight="${o.weight ?? 400}" fill="${o.fill}" text-anchor="${o.anchor ?? 'start'}" letter-spacing="${o.spacing ?? 0}"${o.opacity != null ? ` opacity="${o.opacity}"` : ''}${o.italic ? ' font-style="italic"' : ''}>${tspans}</text>`
}

function line(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  stroke: string,
  width = 1,
  opacity = 1,
): string {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}" />`
}

interface Fit {
  lines: string[]
  size: number
  leading: number
}

function fitTitle(
  title: string,
  maxWidth: number,
  maxLines: number,
  startSize: number,
  leadingRatio: number,
  factor: number,
): Fit {
  let size = startSize
  const min = 16
  while (size >= min) {
    const lines = wrapText(title, maxWidth, size, factor)
    if (lines.length <= maxLines) return { lines, size, leading: size * leadingRatio }
    size -= 1
  }
  return { lines: wrapText(title, maxWidth, min, factor), size: min, leading: min * leadingRatio }
}

const has = (s: string) => s.trim().length > 0

/* ------------------------------------------------------------------ */
/* Family renderers                                                    */
/* ------------------------------------------------------------------ */

function renderNeon(p: Palette, t: Typography, m: BookMeta, seed: number, motifId: MotifId): string {
  const rng = mulberry32(seed)
  const motif = renderMotif(motifId, {
    rng,
    box: { x: 66, y: 116, w: 268, h: 246 },
    color: p.ink,
    accent: p.accent,
    strokeWidth: 2.2,
    mono: true,
    monoFont: "'IBM Plex Mono', monospace",
  })
  const fit = fitTitle(m.title, 336, 3, 27, 1.24, charFactor(t.titleFont, true, t.titleWeight))
  const subLines = has(m.subtitle) ? wrapText(m.subtitle, 320, 12, 0.5) : []
  return `
  <defs>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="1" fill="${p.scanlines}" opacity="0.05" />
    </pattern>
    <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="3" result="blur" />
      <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
  </defs>
  <rect width="${COVER_W}" height="${COVER_H}" fill="${p.bg}" />
  <rect width="${COVER_W}" height="${COVER_H}" fill="url(#scan)" />
  <rect x="16" y="16" width="368" height="568" fill="none" stroke="${p.ink}" stroke-width="1" opacity="0.28" />
  ${text({ x: 34, y: 45, content: m.series.toUpperCase(), font: t.metaFont, size: 9, fill: p.ink, spacing: 3, weight: 500, opacity: 0.9 })}
  ${text({ x: 366, y: 45, content: m.year, font: t.metaFont, size: 9, fill: p.ink, spacing: 3, weight: 500, anchor: 'end', opacity: 0.9 })}
  ${line(34, 62, 366, 62, p.ink, 1, 0.22)}
  <g filter="url(#glow)">${motif}</g>
  ${text({ x: 200, y: 404, content: m.issue.toUpperCase(), font: t.metaFont, size: 10, fill: p.ink, spacing: 5, weight: 500, anchor: 'middle' })}
  ${line(170, 417, 230, 417, p.ink, 1, 0.5)}
  ${multiline(fit.lines, 200, 452, fit.leading, {
    font: t.titleFont,
    size: fit.size,
    weight: t.titleWeight,
    fill: p.ink,
    anchor: 'middle',
    spacing: t.titleSpacing,
  })}
  ${
    subLines.length
      ? multiline(subLines, 200, 452 + fit.leading * (fit.lines.length - 1) + 20, 15, {
          font: "'EB Garamond', serif",
          size: 12,
          fill: p.muted,
          anchor: 'middle',
          italic: true,
        })
      : ''
  }
  ${line(34, 552, 366, 552, p.ink, 1, 0.22)}
  ${text({ x: 200, y: 574, content: m.author, font: t.authorFont, size: t.authorSize, fill: p.ink, anchor: 'middle', italic: true, opacity: 0.92 })}`
}

function renderPoster(p: Palette, t: Typography, m: BookMeta, seed: number, motifId: MotifId): string {
  const rng = mulberry32(seed)
  const motif = renderMotif(motifId, {
    rng,
    box: { x: 74, y: 88, w: 252, h: 228 },
    color: p.panelInk,
    accent: p.bg,
    strokeWidth: 2,
    mono: false,
    monoFont: "'IBM Plex Mono', monospace",
  })
  const fit = fitTitle(m.title, 322, 2, 38, 1.1, charFactor(t.titleFont, false, t.titleWeight))
  const subLines = has(m.subtitle) ? wrapText(m.subtitle, 300, 13, 0.5) : []
  const titleTop = 428
  const titleBottom = titleTop + fit.leading * (fit.lines.length - 1)
  return `
  <rect width="${COVER_W}" height="${COVER_H}" fill="${p.bg}" />
  <rect x="38" y="52" width="324" height="300" fill="${p.panel}" />
  <rect x="51" y="65" width="298" height="274" fill="none" stroke="${p.panelInk}" stroke-width="1" opacity="0.55" />
  ${motif}
  ${text({ x: 38, y: 388, content: m.series.toUpperCase(), font: t.metaFont, size: 9, fill: p.ink, spacing: 3, weight: 500, opacity: 0.9 })}
  ${text({ x: 362, y: 388, content: m.year, font: t.metaFont, size: 9, fill: p.ink, spacing: 3, weight: 500, anchor: 'end', opacity: 0.9 })}
  ${multiline(fit.lines, 38, titleTop, fit.leading, {
    font: t.titleFont,
    size: fit.size,
    weight: t.titleWeight,
    fill: p.ink,
    spacing: t.titleSpacing,
  })}
  ${
    subLines.length
      ? multiline(subLines, 38, titleBottom + 22, 16, {
          font: "'EB Garamond', serif",
          size: 13,
          fill: p.ink,
          italic: true,
          opacity: 0.88,
        })
      : ''
  }
  ${line(38, 524, 362, 524, p.ink, 1, 0.75)}
  ${text({ x: 38, y: 552, content: m.author, font: t.authorFont, size: t.authorSize, fill: p.ink, italic: true, opacity: 0.95 })}`
}

function renderBrutalist(p: Palette, t: Typography, m: BookMeta, seed: number, motifId: MotifId): string {
  const rng = mulberry32(seed)
  const motif = renderMotif(motifId, {
    rng,
    box: { x: 54, y: 104, w: 292, h: 188 },
    color: p.panelInk,
    accent: p.accent,
    strokeWidth: 2.4,
    mono: false,
    monoFont: "'IBM Plex Mono', monospace",
  })
  const fit = fitTitle(m.title, 352, 3, 46, 1.02, charFactor(t.titleFont, true, t.titleWeight))
  const subLines = has(m.subtitle) ? wrapText(m.subtitle, 330, 14, 0.54) : []
  return `
  <rect width="${COVER_W}" height="${COVER_H}" fill="${p.bg}" />
  ${text({ x: 26, y: 42, content: m.series.toUpperCase(), font: t.metaFont, size: 10, fill: p.ink, spacing: 2, weight: 700 })}
  ${text({ x: 374, y: 42, content: m.year, font: t.metaFont, size: 10, fill: p.ink, spacing: 2, weight: 700, anchor: 'end' })}
  <rect x="26" y="54" width="348" height="4" fill="${p.ink}" />
  <rect x="26" y="78" width="348" height="238" fill="${p.panel}" />
  ${motif}
  <rect x="26" y="342" width="96" height="24" fill="${p.accent}" />
  ${text({ x: 34, y: 359, content: m.issue.toUpperCase(), font: t.metaFont, size: 10, fill: p.bg, spacing: 2, weight: 700 })}
  ${multiline(fit.lines, 24, 414, fit.leading, {
    font: t.titleFont,
    size: fit.size,
    weight: t.titleWeight,
    fill: p.ink,
    spacing: t.titleSpacing,
  })}
  ${
    subLines.length
      ? multiline(subLines, 26, 414 + fit.leading * (fit.lines.length - 1) + 24, 18, {
          font: "'Archivo', sans-serif",
          size: 14,
          fill: p.ink,
          opacity: 0.85,
        })
      : ''
  }
  <rect x="26" y="544" width="348" height="3" fill="${p.ink}" />
  ${text({ x: 26, y: 570, content: m.author.toUpperCase(), font: t.authorFont, size: t.authorSize, fill: p.ink, weight: 600, spacing: 0.6 })}`
}

function renderAscii(p: Palette, t: Typography, m: BookMeta, seed: number, motifId: MotifId): string {
  const rng = mulberry32(seed)
  const motif = renderMotif(motifId, {
    rng,
    box: { x: 52, y: 104, w: 296, h: 248 },
    color: p.ink,
    accent: p.accent,
    strokeWidth: 1.6,
    mono: true,
    monoFont: "'IBM Plex Mono', monospace",
  })
  const fit = fitTitle(m.title, 344, 3, 26, 1.26, charFactor(t.titleFont, true, t.titleWeight))
  const subLines = has(m.subtitle) ? wrapText(m.subtitle, 320, 12, 0.5) : []
  const corner = (x: number, y: number, dx: number, dy: number) =>
    `<path d="M ${x} ${y + dy * 14} L ${x} ${y} L ${x + dx * 14} ${y}" fill="none" stroke="${p.ink}" stroke-width="1.6" opacity="0.65" />`
  return `
  <rect width="${COVER_W}" height="${COVER_H}" fill="${p.bg}" />
  ${corner(24, 24, 1, 1)}${corner(376, 24, -1, 1)}${corner(24, 576, 1, -1)}${corner(376, 576, -1, -1)}
  ${text({ x: 34, y: 48, content: m.series.toUpperCase(), font: t.metaFont, size: 9, fill: p.ink, spacing: 3, weight: 500 })}
  ${text({ x: 366, y: 48, content: m.year, font: t.metaFont, size: 9, fill: p.ink, spacing: 3, weight: 500, anchor: 'end' })}
  ${text({ x: 200, y: 78, content: '────────────────────────', font: t.metaFont, size: 9, fill: p.ink, anchor: 'middle', opacity: 0.5 })}
  ${motif}
  ${text({ x: 200, y: 400, content: m.issue.toUpperCase(), font: t.metaFont, size: 10, fill: p.ink, spacing: 5, weight: 500, anchor: 'middle' })}
  ${line(170, 413, 230, 413, p.ink, 1, 0.5)}
  ${multiline(fit.lines, 200, 456, fit.leading, {
    font: t.titleFont,
    size: fit.size,
    weight: t.titleWeight,
    fill: p.ink,
    anchor: 'middle',
    spacing: t.titleSpacing,
  })}
  ${
    subLines.length
      ? multiline(subLines, 200, 456 + fit.leading * (fit.lines.length - 1) + 20, 15, {
          font: "'EB Garamond', serif",
          size: 12,
          fill: p.muted,
          anchor: 'middle',
          italic: true,
        })
      : ''
  }
  ${text({ x: 200, y: 556, content: `— ${m.author} —`, font: t.authorFont, size: t.authorSize, fill: p.ink, anchor: 'middle', italic: true, opacity: 0.9 })}`
}

function guides(): string {
  const dash = 'stroke-dasharray="4 6"'
  return `<g stroke="#ff3b7b" stroke-width="0.7" fill="none" opacity="0.65">
    <rect x="20" y="20" width="360" height="560" ${dash} />
    <line x1="200" y1="0" x2="200" y2="600" ${dash} />
    <line x1="0" y1="300" x2="400" y2="300" ${dash} />
    <line x1="133" y1="0" x2="133" y2="600" ${dash} opacity="0.3" />
    <line x1="267" y1="0" x2="267" y2="600" ${dash} opacity="0.3" />
    <line x1="0" y1="200" x2="400" y2="200" ${dash} opacity="0.3" />
    <line x1="0" y1="400" x2="400" y2="400" ${dash} opacity="0.3" />
  </g>`
}

export function generateCover(project: BookProject): string {
  const { meta, cover } = project
  const p = paletteById(cover.paletteId)
  const t = typographyFor(cover.family, cover.typePairId)

  let body: string
  switch (cover.family) {
    case 'poster':
      body = renderPoster(p, t, meta, cover.seed, cover.motifId)
      break
    case 'brutalist':
      body = renderBrutalist(p, t, meta, cover.seed, cover.motifId)
      break
    case 'ascii':
      body = renderAscii(p, t, meta, cover.seed, cover.motifId)
      break
    default:
      body = renderNeon(p, t, meta, cover.seed, cover.motifId)
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${COVER_W}" height="${COVER_H}" viewBox="0 0 ${COVER_W} ${COVER_H}" role="img" aria-label="${esc(meta.title)} cover">
${body}
${cover.showGuides ? guides() : ''}
</svg>`
}
