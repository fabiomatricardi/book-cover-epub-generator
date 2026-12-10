import { useMemo, useState } from 'react'
import { useApp } from '../store'
import { generateCover } from '../cover/generate'
import { paletteById } from '../cover/palettes'
import { coverDataUrl, exportCover, slugify } from '../cover/export'
import type { Family } from '../types'

const FORMATS: { id: 'png' | 'jpeg' | 'svg' | 'pdf'; label: string; note: string }[] = [
  { id: 'png', label: 'PNG', note: '1600 × 2400 · ebook' },
  { id: 'jpeg', label: 'JPG', note: '1600 × 2400 · ebook' },
  { id: 'svg', label: 'SVG', note: 'vector · fonts embedded' },
  { id: 'pdf', label: 'PDF', note: 'print · 3 mm bleed' },
]

const FAMILY_LABEL: Record<Family, string> = {
  neon: 'Neon Schematic',
  poster: 'Letterpress Poster',
  brutalist: 'Brutalist Editorial',
  ascii: 'ASCII Terminal',
}

export function CoverPreview() {
  const project = useApp((s) => s.project)
  const setCoverImage = useApp((s) => s.setCoverImage)
  const setTab = useApp((s) => s.setTab)
  const svg = useMemo(() => generateCover(project), [project])
  const [busy, setBusy] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)

  async function doExport(format: 'png' | 'jpeg' | 'svg' | 'pdf') {
    setBusy(format)
    setNote(null)
    try {
      await exportCover(svg, project.meta.title, format, paletteById(project.cover.paletteId).bg)
      setNote(`Downloaded ${format.toUpperCase()}`)
      setTimeout(() => setNote(null), 2500)
    } catch (err) {
      const msg = (err as Error).message
      setNote(
        /fetch|network|abort/i.test(msg)
          ? 'Export failed — the local service is offline. Restart with start.ps1.'
          : `Export failed: ${msg}`,
      )
    } finally {
      setBusy(null)
    }
  }

  async function sendToEpub() {
    setBusy('epub')
    setNote(null)
    try {
      const dataUrl = await coverDataUrl(svg)
      setCoverImage(dataUrl)
      setTab('epub')
    } catch (err) {
      setNote(`Could not prepare cover: ${(err as Error).message}`)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="preview-wrap">
      <div className="preview-frame" dangerouslySetInnerHTML={{ __html: svg }} />
      <div className="preview-meta">
        <div>
          <div className="preview-family">{FAMILY_LABEL[project.cover.family]}</div>
          <div className="preview-file">
            {slugify(project.meta.title)}-cover · seed {project.cover.seed}
          </div>
        </div>
        <div className="preview-ratio">2 : 3</div>
      </div>

      <div className="export-grid">
        {FORMATS.map((f) => (
          <button
            key={f.id}
            className="export-btn"
            onClick={() => doExport(f.id)}
            disabled={busy !== null}
          >
            <span className="export-label">{busy === f.id ? '…' : f.label}</span>
            <span className="export-note">{f.note}</span>
          </button>
        ))}
      </div>

      <button className="primary wide" onClick={sendToEpub} disabled={busy !== null}>
        {busy === 'epub' ? 'Preparing cover…' : 'Use this cover in the EPUB →'}
      </button>
      {note && <div className="status-note">{note}</div>}
    </div>
  )
}
