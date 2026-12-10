# Cover Studio — code-made covers & Markdown → EPUB

A local, offline-first web app with two tools that share one project:

1. **Cover Designer** — generative book covers built only from code (SVG + modern ASCII art), with download in PNG, JPG, SVG and print PDF.
2. **EPUB Builder** — turns a Markdown document plus a cover into a valid EPUB 3.3 file.

Both work standalone, and they hand off to each other through a shared project.

## Quick start

```powershell
.\start.ps1
```

If PowerShell blocks the script, run it once with:

```powershell
powershell -ExecutionPolicy Bypass -File .\start.ps1
```

or manually:

```powershell
npm install
npm run dev
```

Then open <http://localhost:5173> (the browser opens automatically).

Production build: `.\start.ps1 -Build` (serves on port 4173).

> No backend, no network calls at runtime. Fonts and the cover engine are bundled locally.

## Cover Designer

- **Four families**
  - *Neon Schematic* — dark ground, scanlines, glowing line art, amber accent.
  - *Letterpress Poster* — flat muted colour, keyline panel, generative geometry, serif display.
  - *Brutalist Editorial* — heavy display type, hard rules, ink blocks.
  - *ASCII Terminal* — monospace grid with modern ASCII/Unicode plots.
- **Preset engine** — genre × audience suggests palette, motif and typography; every part stays editable.
- **Seeded motifs** — histogram, dot matrix, waveform, flowchart, orbit ring, brace frame, text lines, circuit, ASCII plot. *Remix* re-rolls the seed; the same seed always reproduces the same cover.
- **14 palettes**, four typography pairings, safe-area/thirds guides.
- **Export** at 1600 × 2400:
  - PNG and JPG
  - SVG (web fonts embedded, portable)
  - PDF (single page, 3 mm bleed, ground colour extended into the bleed)
- **Use this cover in the EPUB →** sends the rendered image to the EPUB tab.

## EPUB Builder

- Load a `.md` file or paste Markdown.
- Optional image uploads: filenames referenced in the Markdown are embedded automatically.
- Cover can be uploaded, or generated from the current cover design.
- Metadata form (title, subtitle, author, language, publisher, year, identifier, description, rights) with sensible defaults and auto-generated UUID.
- Structure options: split chapters at H1 or H1+H2, TOC depth, title page, copyright page, reading style (classic / modern / sepia), optional embedded fonts.
- Produces a **valid EPUB 3.3** package and runs a structural self-check after building.

### What the EPUB contains

- `mimetype` stored uncompressed first, `META-INF/container.xml`
- EPUB 3 package document (`content.opf`) with Dublin Core metadata, `dcterms:modified`, accessibility metadata and a cover reference
- XHTML5 chapters split from Markdown (headings, lists, blockquotes, tables, code, links, images)
- `nav.xhtml` (EPUB3 table of contents + landmarks) and `toc.ncx` fallback for older readers
- Cover page + cover image, optional title and copyright pages
- Reading stylesheet with opt-in embedded fonts

## Service status & shutdown

A status bar under the header shows the live state of the local service:

- **Local service online / offline** with uptime, PID and Node version (polled every 5 s).
- **Cover export** and **EPUB builder** readiness, with fonts bundled.

The **Shut down** button stops the local Vite server (dev or preview). The tab stays usable: covers and EPUBs can still be exported because fonts are inlined in the app bundle. Reloading afterwards needs a restart with `start.ps1`.

Fonts used by exports are generated into `src/cover/fontData.ts`:

```powershell
npm run gen:fonts
```

## Integration & persistence

- One shared `BookProject` (metadata + cover config + manuscript + attached cover image).
- Autosaved to `localStorage`; **Save project** exports a `.bookproject.json`, **Open** restores it.
- Cover → EPUB and EPUB → Cover handoffs are in both tabs.

## GitHub Pages

The local app is unchanged. A separate static build lives in `BookCoverGenerator-gh/` and is published to:

<https://fabiomatricardi.github.io/book-cover-epub-generator/>

```powershell
npm run build:pages     # output: BookCoverGenerator-gh/dist/
npm run preview:pages   # http://localhost:4174
```

That build uses `base: './'` (works under the repo sub-path) and `VITE_STATIC_HOST=true`, which makes the status bar show **Static hosting · GitHub Pages** and hides the Shut down button (there is no local service to stop).

Deployment is handled by `.github/workflows/deploy-pages.yml` using `actions/upload-pages-artifact` + `actions/deploy-pages` on every push to `main`.

One-time repository setup: **Settings → Pages → Build and deployment → Source = GitHub Actions**.

## Project structure

```
src/
  cover/
    palettes.ts      palettes, genre presets
    motifs.ts        generative motif library (SVG + ASCII)
    typography.ts    type pairings and text fitting
    generate.ts      the four family renderers
    export.ts        PNG/JPG/SVG/PDF with embedded fonts
  epub/
    markdown.ts      Markdown → XHTML, chapter splitting
    build.ts         EPUB 3.3 packaging and self-check
  components/        Cover tab, EPUB tab, preview, UI primitives
  store.ts           persisted Zustand store
```

## Tech

Vite · React · TypeScript · Zustand · markdown-it · JSZip · jsPDF.
Everything (including exports) runs in the browser.
