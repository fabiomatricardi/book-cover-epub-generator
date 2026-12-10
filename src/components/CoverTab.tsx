import { useApp } from '../store'
import type { Family, PaletteId, TypePairId, MotifId } from '../types'
import { AUDIENCES, GENRES, PALETTES, TYPE_PAIRS, palettesFor } from '../cover/palettes'
import { MOTIF_LABELS } from '../cover/motifs'
import { Field, Row, Section, Select, TextInput } from './ui'

const FAMILIES: { id: Family; name: string; note: string }[] = [
  { id: 'neon', name: 'Neon Schematic', note: 'dark · glowing line art' },
  { id: 'poster', name: 'Letterpress', note: 'flat · framed panel' },
  { id: 'brutalist', name: 'Brutalist', note: 'heavy · editorial' },
  { id: 'ascii', name: 'ASCII Terminal', note: 'monospace · plot' },
]

export function CoverTab() {
  const project = useApp((s) => s.project)
  const updateMeta = useApp((s) => s.updateMeta)
  const updateCover = useApp((s) => s.updateCover)
  const applyFamily = useApp((s) => s.applyFamily)
  const applyPreset = useApp((s) => s.applyPreset)
  const remix = useApp((s) => s.remix)
  const resetCover = useApp((s) => s.resetCover)
  const { meta, cover } = project

  const palettes = palettesFor(cover.family)

  return (
    <div className="tab-body">
      <Section title="The book" hint="Cover text">
        <Field label="Title">
          <TextInput value={meta.title} onChange={(e) => updateMeta({ title: e.target.value })} />
        </Field>
        <Field label="Subtitle">
          <TextInput
            value={meta.subtitle}
            placeholder="Optional"
            onChange={(e) => updateMeta({ subtitle: e.target.value })}
          />
        </Field>
        <Field label="Author">
          <TextInput value={meta.author} onChange={(e) => updateMeta({ author: e.target.value })} />
        </Field>
        <Row>
          <Field label="Series / imprint">
            <TextInput value={meta.series} onChange={(e) => updateMeta({ series: e.target.value })} />
          </Field>
          <Field label="Issue / label">
            <TextInput value={meta.issue} onChange={(e) => updateMeta({ issue: e.target.value })} />
          </Field>
        </Row>
        <Field label="Year">
          <TextInput value={meta.year} onChange={(e) => updateMeta({ year: e.target.value })} />
        </Field>
      </Section>

      <Section title="Direction" hint="Preset engine">
        <Row>
          <Field label="Genre">
            <Select
              value={meta.genre}
              onChange={(v) => updateMeta({ genre: v as typeof meta.genre })}
              options={GENRES.map((g) => ({ value: g, label: g }))}
            />
          </Field>
          <Field label="Audience">
            <Select
              value={meta.audience}
              onChange={(v) => updateMeta({ audience: v as typeof meta.audience })}
              options={AUDIENCES.map((a) => ({ value: a, label: a }))}
            />
          </Field>
        </Row>
        <button className="secondary wide" onClick={applyPreset}>
          Suggest a look from genre + audience
        </button>
        <p className="micro">Re-rolls palette, motif and typography while keeping your family.</p>
      </Section>

      <Section title="Design family">
        <div className="family-grid">
          {FAMILIES.map((f) => (
            <button
              key={f.id}
              className={`family-card ${cover.family === f.id ? 'active' : ''}`}
              onClick={() => applyFamily(f.id)}
            >
              <span className="family-name">{f.name}</span>
              <span className="family-note">{f.note}</span>
            </button>
          ))}
        </div>
      </Section>

      <Section title="Palette">
        <div className="swatches">
          {palettes.map((p) => (
            <button
              key={p.id}
              className={`swatch ${cover.paletteId === p.id ? 'active' : ''}`}
              onClick={() => updateCover({ paletteId: p.id as PaletteId })}
              title={p.name}
            >
              <span className="swatch-colors">
                <i style={{ background: p.bg }} />
                <i style={{ background: p.ink }} />
                <i style={{ background: p.accent }} />
                {p.panel && <i style={{ background: p.panel }} />}
              </span>
              <span className="swatch-name">{p.name}</span>
            </button>
          ))}
        </div>
        <p className="micro">
          {PALETTES.length} palettes across all families. Switching family shows its own set.
        </p>
      </Section>

      <Section title="Motif & type">
        <Field label="Generative motif">
          <Select
            value={cover.motifId}
            onChange={(v) => updateCover({ motifId: v as MotifId })}
            options={MOTIF_LABELS.map((m) => ({ value: m.id, label: m.name }))}
          />
        </Field>
        <Field label="Typography">
          <Select
            value={cover.typePairId}
            onChange={(v) => updateCover({ typePairId: v as TypePairId })}
            options={TYPE_PAIRS.map((t) => ({ value: t.id, label: t.name }))}
          />
        </Field>
        <Row>
          <Field label="Seed">
            <TextInput
              type="number"
              value={cover.seed}
              onChange={(e) => updateCover({ seed: Number(e.target.value) || 0 })}
            />
          </Field>
          <div className="inline-buttons">
            <button className="secondary" onClick={() => remix()}>
              Remix
            </button>
            <button className="ghost" onClick={resetCover}>
              Reset
            </button>
          </div>
        </Row>
        <label className="checkline">
          <input
            type="checkbox"
            checked={cover.showGuides}
            onChange={(e) => updateCover({ showGuides: e.target.checked })}
          />
          Show safe-area & thirds guides
        </label>
      </Section>
    </div>
  )
}
