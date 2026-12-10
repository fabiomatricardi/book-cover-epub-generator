// Fonts are inlined as data URLs so exporting works even if the local server
// is stopped after the page has loaded.
import {
  FONT_MONO_400,
  FONT_MONO_500,
  FONT_SANS_800,
  FONT_SERIF_400,
  FONT_SERIF_400_ITALIC,
  FONT_SERIF_600,
} from './fontData'

const FONT_FILES: { data: string; family: string; weight: number; style: string }[] = [
  { data: FONT_MONO_400, family: 'IBM Plex Mono', weight: 400, style: 'normal' },
  { data: FONT_MONO_500, family: 'IBM Plex Mono', weight: 500, style: 'normal' },
  { data: FONT_SERIF_400, family: 'EB Garamond', weight: 400, style: 'normal' },
  { data: FONT_SERIF_400_ITALIC, family: 'EB Garamond', weight: 400, style: 'italic' },
  { data: FONT_SERIF_600, family: 'EB Garamond', weight: 600, style: 'normal' },
  { data: FONT_SANS_800, family: 'Archivo', weight: 800, style: 'normal' },
]

export function getFontCss(): string {
  return FONT_FILES.map(
    (f) =>
      `@font-face{font-family:'${f.family}';font-style:${f.style};font-weight:${f.weight};src:url(${f.data}) format('woff2');}`,
  ).join('\n')
}

/** Return an SVG string with the used webfonts embedded, so it renders anywhere. */
export async function embedFonts(svg: string): Promise<string> {
  const css = getFontCss()
  return svg.replace(/(<svg[^>]*>)/, `$1<style>${css}</style>`)
}

export async function svgToBlob(
  svg: string,
  width: number,
  height: number,
  type: 'image/png' | 'image/jpeg' = 'image/png',
  quality = 0.92,
): Promise<Blob> {
  if (document.fonts?.ready) await document.fonts.ready
  const withFonts = await embedFonts(svg)
  const url = URL.createObjectURL(new Blob([withFonts], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const img = await loadImage(url)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas is not available')
    if (type === 'image/jpeg') {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, width, height)
    }
    ctx.drawImage(img, 0, 0, width, height)
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not encode image'))), type, quality),
    )
  } finally {
    URL.revokeObjectURL(url)
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not render cover'))
    img.src = src
  })
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'cover'

export const EBOOK_W = 1600
export const EBOOK_H = 2400

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ]
}

export async function exportCover(
  svg: string,
  title: string,
  format: 'png' | 'jpeg' | 'svg' | 'pdf',
  bg = '#ffffff',
): Promise<void> {
  const name = slugify(title)
  if (format === 'svg') {
    const embedded = await embedFonts(svg)
    downloadBlob(new Blob([embedded], { type: 'image/svg+xml' }), `${name}-cover.svg`)
    return
  }
  if (format === 'pdf') {
    // JPEG keeps the PDF small (~10x smaller than an uncompressed PNG).
    const img = await svgToBlob(svg, EBOOK_W, EBOOK_H, 'image/jpeg', 0.95)
    const dataUrl = await blobToDataUrl(img)
    const { jsPDF } = await import('jspdf')
    // A 400x600 pt page is 2:3. Add ~3 mm bleed on each side for print.
    const bleed = 8.5
    const pageW = 400 + bleed * 2
    const pageH = 600 + bleed * 2
    const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: [pageW, pageH] })
    const [r, g, b] = hexToRgb(bg)
    doc.setFillColor(r, g, b)
    doc.rect(0, 0, pageW, pageH, 'F')
    doc.addImage(dataUrl, 'JPEG', bleed, bleed, 400, 600, undefined, 'SLOW')
    doc.save(`${name}-cover-print.pdf`)
    return
  }
  const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png'
  const blob = await svgToBlob(svg, EBOOK_W, EBOOK_H, mime)
  downloadBlob(blob, `${name}-cover.${format === 'jpeg' ? 'jpg' : 'png'}`)
}

export async function coverDataUrl(svg: string): Promise<string> {
  const blob = await svgToBlob(svg, EBOOK_W, EBOOK_H, 'image/png')
  return blobToDataUrl(blob)
}
