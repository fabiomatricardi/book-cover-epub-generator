import type { Family, TypePairId } from '../types'

export const FONT_MONO = "'IBM Plex Mono', ui-monospace, 'Cascadia Mono', monospace"
export const FONT_SERIF = "'EB Garamond', Georgia, 'Times New Roman', serif"
export const FONT_SANS = "'Archivo', 'Helvetica Neue', Arial, sans-serif"

export interface Typography {
  titleFont: string
  titleWeight: number
  titleUppercase: boolean
  titleSpacing: number
  titleAlign: 'center' | 'left'
  metaFont: string
  metaSpacing: number
  authorFont: string
  authorItalic: boolean
  authorSize: number
}

export function typographyFor(family: Family, pair: TypePairId): Typography {
  const base = {
    metaFont: FONT_MONO,
    metaSpacing: 3,
    authorFont: FONT_SERIF,
    authorItalic: true,
    authorSize: 15,
  }
  switch (family) {
    case 'neon':
      return {
        ...base,
        titleFont: FONT_MONO,
        titleWeight: 500,
        titleUppercase: true,
        titleSpacing: 1.5,
        titleAlign: 'center',
      }
    case 'poster':
      return {
        ...base,
        titleFont: FONT_SERIF,
        titleWeight: pair === 'display-sans' ? 600 : 500,
        titleUppercase: false,
        titleSpacing: 0.2,
        titleAlign: 'left',
        authorSize: 16,
      }
    case 'brutalist':
      return {
        ...base,
        titleFont: FONT_SANS,
        titleWeight: 800,
        titleUppercase: true,
        titleSpacing: -0.5,
        titleAlign: 'left',
        metaFont: FONT_SANS,
        metaSpacing: 2,
        authorFont: FONT_SANS,
        authorItalic: false,
        authorSize: 13,
      }
    case 'ascii':
      return {
        ...base,
        titleFont: FONT_MONO,
        titleWeight: 500,
        titleUppercase: true,
        titleSpacing: 1,
        titleAlign: 'center',
      }
  }
}

/** Rough character-width factor for wrapping estimates. */
export function charFactor(font: string, uppercase: boolean, weight: number): number {
  let f = 0.56
  if (font === FONT_SERIF) f = 0.5
  else if (font === FONT_SANS) f = uppercase ? 0.66 : 0.58
  else if (font === FONT_MONO) f = 0.6
  if (weight >= 700) f *= 1.06
  return f
}

export function wrapText(
  text: string,
  maxWidth: number,
  fontSize: number,
  factor: number,
): string[] {
  const maxChars = Math.max(4, Math.floor(maxWidth / (fontSize * factor)))
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (candidate.length > maxChars && line) {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  }
  if (line) lines.push(line)
  return lines.length ? lines : ['']
}
