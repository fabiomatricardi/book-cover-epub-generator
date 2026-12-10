import { useCallback, useEffect, useRef, useState } from 'react'

interface ServiceInfo {
  pid: number | null
  node: string | null
  uptimeMs: number
  startedAt: number
}

type State = 'checking' | 'online' | 'offline' | 'static'

/** Set only by the GitHub Pages build (BookCoverGenerator-gh/.env). */
const STATIC_HOST = import.meta.env.VITE_STATIC_HOST === 'true'

function formatUptime(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ${s % 60}s`
  const h = Math.floor(m / 60)
  return `${h}h ${m % 60}m`
}

export function ServiceBar() {
  const [state, setState] = useState<State>(STATIC_HOST ? 'static' : 'checking')
  const [info, setInfo] = useState<ServiceInfo | null>(null)
  const [stopped, setStopped] = useState(false)
  const [showOverlay, setShowOverlay] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const stoppedRef = useRef(false)

  const check = useCallback(async () => {
    if (STATIC_HOST || stoppedRef.current) return
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 2500)
    try {
      const res = await fetch('/__studio/status', { cache: 'no-store', signal: controller.signal })
      if (!res.ok) throw new Error('offline')
      const data = await res.json()
      if (!data?.ok) throw new Error('offline')
      setInfo({
        pid: data.pid ?? null,
        node: data.node ?? null,
        uptimeMs: Date.now() - (data.startedAt ?? Date.now()),
        startedAt: data.startedAt ?? Date.now(),
      })
      setState('online')
    } catch {
      setState('offline')
    } finally {
      clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    if (STATIC_HOST) return
    void check()
    const id = setInterval(() => void check(), 5000)
    return () => clearInterval(id)
  }, [check])

  async function shutdown() {
    const ok = window.confirm(
      'Shut down the local service?\n\nThis tab can keep working (covers and EPUBs use bundled fonts), but reloading requires restarting with start.ps1.',
    )
    if (!ok) return
    stoppedRef.current = true
    setState('checking')
    try {
      await fetch('/__studio/shutdown', { method: 'POST', cache: 'no-store' })
      setState('offline')
      setStopped(true)
      setShowOverlay(true)
    } catch {
      // The server may already be gone; treat that as a successful stop.
      setState('offline')
      setStopped(true)
      setShowOverlay(true)
    }
  }

  const label =
    state === 'online'
      ? 'Local service online'
      : state === 'offline'
        ? 'Local service offline'
        : state === 'static'
          ? 'Static hosting · GitHub Pages'
          : 'Checking service…'

  const detail =
    state === 'online' && info
      ? `up ${formatUptime(info.uptimeMs)} · PID ${info.pid ?? '—'} · Node ${info.node ?? '—'}`
      : state === 'offline'
        ? 'restart with start.ps1 — exports still work in this tab'
        : state === 'static'
          ? 'covers & EPUBs run entirely in your browser'
          : 'contacting the local server'

  return (
    <>
      <div className={`sysbar ${state}`}>
        <div className="sysbar-left">
          <span className="sys-status">
            <i className="sys-dot" />
            {label}
          </span>
          <span className="sys-detail">{detail}</span>
          <span className="sys-sep" />
          <span className="sys-detail">
            Cover export <b>ready</b> · EPUB builder <b>ready</b> · fonts bundled
          </span>
        </div>
        {!STATIC_HOST && (
          <button className="sys-shutdown" onClick={() => void shutdown()} disabled={state === 'checking'}>
            <span aria-hidden>⏻</span> Shut down
          </button>
        )}
      </div>

      {notice && !showOverlay && (
        <div className="sys-toast" onClick={() => setNotice(null)} role="status">
          {notice}
        </div>
      )}

      {showOverlay && (
        <div className="shutdown-overlay" role="dialog" aria-modal="true" aria-label="App stopped">
          <div className="shutdown-card">
            <span className="shutdown-glyph">⏻</span>
            <h2>App stopped</h2>
            <p>
              The local service has shut down. Your project is saved in this browser and this tab can still
              export covers and EPUBs.
            </p>
            <code>.\start.ps1</code>
            <p className="micro">Run that in PowerShell to start the app again.</p>
            <div className="inline-buttons">
              <button className="primary" onClick={() => window.location.reload()}>
                Reload page
              </button>
              <button
                className="ghost"
                onClick={() => {
                  setShowOverlay(false)
                  setNotice('Service stopped. Working offline in this tab.')
                  setTimeout(() => setNotice(null), 4000)
                }}
              >
                Continue offline
              </button>
            </div>
            {stopped && <span className="micro">Shutdown requested.</span>}
          </div>
        </div>
      )}
    </>
  )
}
