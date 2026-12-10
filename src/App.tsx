import { useRef } from 'react'
import { useApp } from './store'
import { CoverTab } from './components/CoverTab'
import { CoverPreview } from './components/Preview'
import { EpubTab } from './components/EpubTab'
import { ServiceBar } from './components/ServiceBar'
import { downloadBlob, slugify } from './cover/export'
import type { BookProject } from './types'

export function App() {
  const tab = useApp((s) => s.tab)
  const setTab = useApp((s) => s.setTab)
  const project = useApp((s) => s.project)
  const loadProject = useApp((s) => s.loadProject)
  const fileInput = useRef<HTMLInputElement>(null)

  function saveProject() {
    const data = JSON.stringify(project, null, 2)
    downloadBlob(new Blob([data], { type: 'application/json' }), `${slugify(project.meta.title)}.bookproject.json`)
  }

  async function openProject(file: File) {
    try {
      const parsed = JSON.parse(await file.text()) as BookProject
      if (!parsed.meta || !parsed.cover || !parsed.epub) throw new Error('Not a project file')
      loadProject(parsed)
    } catch (err) {
      alert(`Could not open project: ${(err as Error).message}`)
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">▚</span>
          <div>
            <strong>Cover Studio</strong>
            <span className="brand-sub">code-made covers · markdown to EPUB</span>
          </div>
        </div>

        <nav className="tabs" role="tablist">
          <button
            className={`tab ${tab === 'cover' ? 'active' : ''}`}
            onClick={() => setTab('cover')}
            role="tab"
            aria-selected={tab === 'cover'}
          >
            01 · Cover Designer
          </button>
          <button
            className={`tab ${tab === 'epub' ? 'active' : ''}`}
            onClick={() => setTab('epub')}
            role="tab"
            aria-selected={tab === 'epub'}
          >
            02 · EPUB Builder
          </button>
        </nav>

        <div className="top-actions">
          <button className="ghost" onClick={saveProject}>
            Save project
          </button>
          <button className="ghost" onClick={() => fileInput.current?.click()}>
            Open
          </button>
          <input
            ref={fileInput}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void openProject(f)
              e.target.value = ''
            }}
          />
        </div>
      </header>

      <ServiceBar />

      <main className="main">
        {tab === 'cover' ? (
          <div className="workspace">
            <CoverTab />
            <aside className="aside">
              <CoverPreview />
            </aside>
          </div>
        ) : (
          <EpubTab />
        )}
      </main>
    </div>
  )
}
