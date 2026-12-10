import { useMemo, useRef, useState } from 'react'
import { useApp } from '../store'
import { generateCover } from '../cover/generate'
import { coverDataUrl, downloadBlob } from '../cover/export'
import { buildEpub, type BuildResult } from '../epub/build'
import { extractTitle, splitChapters } from '../epub/markdown'
import type { CssTheme } from '../types'
import { Field, Row, Section, Select, TextArea, TextInput, Toggle } from './ui'

export function EpubTab() {
  const project = useApp((s) => s.project)
  const setMarkdown = useApp((s) => s.setMarkdown)
  const updateMeta = useApp((s) => s.updateMeta)
  const setEpubMeta = useApp((s) => s.setEpubMeta)
  const updateEpubOptions = useApp((s) => s.updateEpubOptions)
  const setCoverImage = useApp((s) => s.setCoverImage)
  const setTab = useApp((s) => s.setTab)
  const setLastEpub = useApp((s) => s.setLastEpub)

  const [images, setImages] = useState<Map<string, File>>(new Map())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<BuildResult | null>(null)
  const mdInput = useRef<HTMLInputElement>(null)

  const { meta, epub } = project
  const o = epub.options
  const mo = epub.metaOverride
  const chapters = useMemo(
    () => splitChapters(epub.markdown, o.chapterDepth),
    [epub.markdown, o.chapterDepth],
  )
  const words = useMemo(
    () => epub.markdown.split(/\s+/).filter(Boolean).length,
    [epub.markdown],
  )
  const effectiveTitle = (mo.title ?? meta.title).trim() || 'Untitled'
  const effectiveAuthor = (mo.author ?? meta.author).trim() || 'Unknown Author'

  async function onMarkdownFile(file: File) {
    const text = await file.text()
    setMarkdown(text)
    const found = extractTitle(text)
    if (found) setEpubMeta({ title: found })
  }

  async function onCoverFile(file: File) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(file)
    })
    setCoverImage(dataUrl)
  }

  async function generateFromDesign() {
    setBusy(true)
    setError(null)
    try {
      const dataUrl = await coverDataUrl(generateCover(project))
      setCoverImage(dataUrl)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function build() {
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      const res = await buildEpub(project, images)
      setResult(res)
      downloadBlob(res.blob, res.filename)
      setLastEpub({ name: res.filename, size: res.blob.size })
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="workspace">
      <div className="tab-body">
        <Section title="Manuscript" hint="Markdown → EPUB">
          <div className="drop-row">
            <button className="secondary" onClick={() => mdInput.current?.click()}>
              Load .md file
            </button>
            <input
              ref={mdInput}
              type="file"
              accept=".md,.markdown,.txt,text/markdown,text/plain"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) void onMarkdownFile(f)
                e.target.value = ''
              }}
            />
            <span className="micro">
              {words.toLocaleString()} words · {chapters.length} chapter(s)
            </span>
          </div>
          <TextArea
            className="manuscript"
            value={epub.markdown}
            spellCheck={false}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder="# Book title&#10;&#10;Write or paste Markdown here…"
          />
          <label className="checkline">
            <input
              type="checkbox"
              checked={o.includeImages}
              onChange={(e) => updateEpubOptions({ includeImages: e.target.checked })}
            />
            Embed images referenced by filename
          </label>
          <div className="drop-row">
            <button
              className="ghost"
              onClick={() => document.getElementById('epub-images')?.click()}
            >
              Attach images
            </button>
            <input
              id="epub-images"
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => {
                const next = new Map(images)
                for (const f of Array.from(e.target.files ?? [])) next.set(f.name, f)
                setImages(next)
                e.target.value = ''
              }}
            />
            <span className="micro">
              {images.size ? `${images.size} image(s): ${Array.from(images.keys()).join(', ')}` : 'none attached'}
            </span>
          </div>
        </Section>

        <Section title="Cover">
          {project.coverImage ? (
            <div className="cover-inline">
              <img src={project.coverImage} alt="Selected cover" />
              <div className="cover-inline-info">
                <strong>Cover attached</strong>
                <span className="micro">Embedded as the EPUB cover image.</span>
                <div className="inline-buttons">
                  <button className="ghost" onClick={generateFromDesign}>
                    Refresh from design
                  </button>
                  <button
                    className="ghost"
                    onClick={() => document.getElementById('epub-cover')?.click()}
                  >
                    Replace
                  </button>
                  <button className="ghost danger" onClick={() => setCoverImage(undefined)}>
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="empty-cover">
              <p>No cover attached yet.</p>
              <div className="inline-buttons">
                <button className="secondary" onClick={generateFromDesign} disabled={busy}>
                  Use current cover design
                </button>
                <button
                  className="ghost"
                  onClick={() => document.getElementById('epub-cover')?.click()}
                >
                  Upload image
                </button>
                <button className="ghost" onClick={() => setTab('cover')}>
                  Open designer
                </button>
              </div>
            </div>
          )}
          <input
            id="epub-cover"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void onCoverFile(f)
              e.target.value = ''
            }}
          />
        </Section>

        <Section title="Metadata" hint="EPUB package">
          <Row>
            <Field label="Title">
              <TextInput
                value={mo.title ?? meta.title}
                onChange={(e) => setEpubMeta({ title: e.target.value })}
              />
            </Field>
            <Field label="Author">
              <TextInput
                value={mo.author ?? meta.author}
                onChange={(e) => setEpubMeta({ author: e.target.value })}
              />
            </Field>
          </Row>
          <Field label="Subtitle">
            <TextInput
              value={mo.subtitle ?? meta.subtitle}
              onChange={(e) => setEpubMeta({ subtitle: e.target.value })}
            />
          </Field>
          <Row>
            <Field label="Language">
              <TextInput
                value={mo.language ?? 'en'}
                onChange={(e) => setEpubMeta({ language: e.target.value })}
              />
            </Field>
            <Field label="Publication year">
              <TextInput value={meta.year} onChange={(e) => updateMeta({ year: e.target.value })} />
            </Field>
          </Row>
          <Row>
            <Field label="Publisher">
              <TextInput
                value={mo.publisher ?? ''}
                placeholder="Optional"
                onChange={(e) => setEpubMeta({ publisher: e.target.value })}
              />
            </Field>
            <Field label="Identifier (ISBN/UUID)">
              <TextInput
                value={mo.identifier ?? ''}
                placeholder="Auto-generated if empty"
                onChange={(e) => setEpubMeta({ identifier: e.target.value })}
              />
            </Field>
          </Row>
          <Field label="Description">
            <TextArea
              className="short"
              value={mo.description ?? meta.description}
              onChange={(e) => setEpubMeta({ description: e.target.value })}
            />
          </Field>
          <Field label="Rights">
            <TextInput
              value={mo.rights ?? ''}
              placeholder="© 2026 Author. All rights reserved."
              onChange={(e) => setEpubMeta({ rights: e.target.value })}
            />
          </Field>
        </Section>

        <Section title="Structure & style">
          <Row>
            <Field label="Split chapters at">
              <Select
                value={String(o.chapterDepth)}
                onChange={(v) => updateEpubOptions({ chapterDepth: Number(v) as 1 | 2 })}
                options={[
                  { value: '1', label: 'H1 headings' },
                  { value: '2', label: 'H1 and H2' },
                ]}
              />
            </Field>
            <Field label="Contents depth">
              <Select
                value={String(o.tocDepth)}
                onChange={(v) => updateEpubOptions({ tocDepth: Number(v) as 1 | 2 })}
                options={[
                  { value: '1', label: 'Top level only' },
                  { value: '2', label: 'Include H2 entries' },
                ]}
              />
            </Field>
          </Row>
          <Field label="Reading style">
            <Select
              value={o.cssTheme}
              onChange={(v) => updateEpubOptions({ cssTheme: v as CssTheme })}
              options={[
                { value: 'classic', label: 'Classic book' },
                { value: 'modern', label: 'Modern clean' },
                { value: 'sepia', label: 'Sepia / warm' },
              ]}
            />
          </Field>
          <Toggle
            checked={o.titlePage}
            onChange={(v) => updateEpubOptions({ titlePage: v })}
            label="Title page"
            hint="Title, subtitle and author"
          />
          <Toggle
            checked={o.copyrightPage}
            onChange={(v) => updateEpubOptions({ copyrightPage: v })}
            label="Copyright page"
            hint="Year, rights and publisher"
          />
          <Toggle
            checked={o.embedFonts}
            onChange={(v) => updateEpubOptions({ embedFonts: v })}
            label="Embed fonts"
            hint="Adds ~4 font files; larger EPUB, consistent look"
          />
        </Section>
      </div>

      <aside className="aside">
        <div className="aside-card">
          <div className="aside-head">
            <h2>Build</h2>
            <span className="badge">EPUB 3.3</span>
          </div>
          <div className="epub-summary">
            <div>
              <span>Title</span>
              <strong>{effectiveTitle}</strong>
            </div>
            <div>
              <span>Author</span>
              <strong>{effectiveAuthor}</strong>
            </div>
            <div>
              <span>Chapters</span>
              <strong>{chapters.length}</strong>
            </div>
            <div>
              <span>Cover</span>
              <strong>{project.coverImage ? 'attached' : 'none'}</strong>
            </div>
          </div>
          <button className="primary wide" onClick={build} disabled={busy || !epub.markdown.trim()}>
            {busy ? 'Building…' : 'Build & download .epub'}
          </button>
          {error && <div className="error">{error}</div>}
          {result && (
            <div className="checks">
              <div className="checks-head">
                <strong>{result.filename}</strong>
                <span className="micro">{Math.round(result.blob.size / 1024)} KB</span>
              </div>
              <ul>
                {result.checks.map((c) => (
                  <li key={c.label} className={c.ok ? 'ok' : 'skip'}>
                    <span>{c.ok ? '✓' : '–'}</span> {c.label}
                  </li>
                ))}
              </ul>
              {result.warnings.length > 0 && (
                <div className="warnings">
                  {result.warnings.map((w) => (
                    <div key={w}>⚠ {w}</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="aside-card subtle">
          <h3>What goes in</h3>
          <ul className="feature-list">
            <li>EPUB 3.3 package with EPUB2 TOC fallback</li>
            <li>Cover image + cover page</li>
            <li>Title, copyright and nested contents</li>
            <li>Chapter XHTML, tables, code, images</li>
            <li>Accessibility metadata and descriptions</li>
          </ul>
        </div>
      </aside>
    </div>
  )
}
