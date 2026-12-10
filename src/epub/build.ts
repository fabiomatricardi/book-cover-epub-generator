import JSZip from 'jszip'
import { FONT_MONO_400, FONT_SERIF_400, FONT_SERIF_400_ITALIC, FONT_SERIF_600 } from '../cover/fontData'
import type { BookProject, CssTheme } from '../types'
import { splitChapters, renderMarkdown, type Chapter } from './markdown'

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const safeId = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50) || 'item'

const uuid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`

function xhtmlDoc(title: string, lang: string, body: string, extraHead = '', cssHref = 'style.css'): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="${esc(lang)}" xml:lang="${esc(lang)}">
<head>
  <meta charset="utf-8" />
  <title>${esc(title)}</title>
  <link rel="stylesheet" type="text/css" href="${cssHref}" />
  ${extraHead}
</head>
<body>
${body}
</body>
</html>`
}

const THEMES: Record<CssTheme, string> = {
  classic: `
body { font-family: var(--serif); line-height: 1.62; color: #1b1b1b; margin: 0 5%; }
h1, h2, h3, h4 { font-family: var(--display); line-height: 1.18; color: #111; }
h1 { font-size: 1.9em; margin: 1.2em 0 0.8em; }
h2 { font-size: 1.4em; margin: 1.4em 0 0.6em; }
h3 { font-size: 1.15em; }
p { margin: 0 0 0.8em; text-align: justify; hyphens: auto; }
blockquote { margin: 1.2em 0; padding: 0.2em 0 0.2em 1.1em; border-left: 3px solid #b9a98a; color: #555; font-style: italic; }
code, pre { font-family: var(--mono); font-size: 0.88em; }
pre { background: #f4f1ea; padding: 0.9em; overflow-x: auto; border-radius: 3px; white-space: pre-wrap; }
img { max-width: 100%; height: auto; }
a { color: #8a4b2a; }
hr { border: 0; border-top: 1px solid #ccc; margin: 2em 0; }
.title-page { text-align: center; margin-top: 18%; }
.title-page h1 { font-size: 2.4em; }
.title-page .subtitle { font-style: italic; font-size: 1.2em; color: #555; }
.title-page .author { margin-top: 2.5em; letter-spacing: 0.08em; text-transform: uppercase; font-size: 0.95em; }
.copyright { font-size: 0.85em; color: #555; margin-top: 30%; }
.cover-page { margin: 0; padding: 0; text-align: center; }
.cover-page img { max-width: 100%; max-height: 100vh; }
`,
  modern: `
body { font-family: var(--sans); line-height: 1.6; color: #202124; margin: 0 6%; }
h1, h2, h3 { font-family: var(--sans); font-weight: 700; letter-spacing: -0.01em; }
h1 { font-size: 2em; margin: 1em 0 0.7em; }
h2 { font-size: 1.45em; margin: 1.4em 0 0.5em; }
p { margin: 0 0 0.85em; }
blockquote { margin: 1.2em 0; padding: 0.9em 1.1em; background: #f3f4f6; border-left: 4px solid #2563eb; }
code, pre { font-family: var(--mono); font-size: 0.86em; }
pre { background: #0f172a; color: #e2e8f0; padding: 1em; border-radius: 6px; white-space: pre-wrap; overflow-x: auto; }
img { max-width: 100%; height: auto; }
a { color: #2563eb; }
.title-page { text-align: left; margin-top: 24%; }
.title-page h1 { font-size: 2.6em; }
.title-page .subtitle { color: #64748b; font-size: 1.2em; }
.title-page .author { margin-top: 2em; color: #2563eb; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; }
.copyright { font-size: 0.82em; color: #64748b; margin-top: 30%; }
.cover-page img { max-width: 100%; max-height: 100vh; }
`,
  sepia: `
body { font-family: var(--serif); line-height: 1.7; color: #3b2f22; background: #f7f1e3; margin: 0 5%; }
h1, h2, h3 { font-family: var(--serif); color: #2c2115; }
h1 { font-size: 1.95em; margin: 1.2em 0 0.8em; }
h2 { font-size: 1.45em; margin: 1.4em 0 0.6em; }
p { margin: 0 0 0.85em; text-align: justify; hyphens: auto; }
blockquote { margin: 1.2em 0; padding-left: 1.1em; border-left: 3px solid #c2a878; font-style: italic; color: #6b5a44; }
code, pre { font-family: var(--mono); font-size: 0.86em; }
pre { background: #efe6d2; padding: 0.9em; white-space: pre-wrap; }
img { max-width: 100%; height: auto; }
a { color: #8a5a2b; }
.title-page { text-align: center; margin-top: 20%; }
.title-page h1 { font-size: 2.5em; }
.title-page .subtitle { font-style: italic; color: #6b5a44; font-size: 1.15em; }
.title-page .author { margin-top: 2.4em; text-transform: uppercase; letter-spacing: 0.1em; }
.copyright { font-size: 0.82em; color: #6b5a44; margin-top: 30%; }
.cover-page img { max-width: 100%; max-height: 100vh; }
`,
}

function styleSheet(theme: CssTheme, embedFonts: boolean): string {
  const fontFaces = embedFonts
    ? `
@font-face { font-family: 'EB Garamond'; font-style: normal; font-weight: 400; src: url(fonts/eb-garamond-400.woff2) format('woff2'); }
@font-face { font-family: 'EB Garamond'; font-style: italic; font-weight: 400; src: url(fonts/eb-garamond-400-italic.woff2) format('woff2'); }
@font-face { font-family: 'EB Garamond'; font-style: normal; font-weight: 600; src: url(fonts/eb-garamond-600.woff2) format('woff2'); }
@font-face { font-family: 'IBM Plex Mono'; font-style: normal; font-weight: 400; src: url(fonts/ibm-plex-mono-400.woff2) format('woff2'); }
`
    : ''
  return `@charset "utf-8";
:root {
  --serif: 'EB Garamond', Georgia, 'Times New Roman', serif;
  --sans: -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  --mono: 'IBM Plex Mono', Consolas, 'Courier New', monospace;
  --display: var(--serif);
}
${fontFaces}
${THEMES[theme]}
`
}

function dataUrlToBytes(dataUrl: string): { bytes: Uint8Array; mime: string } {
  const [head, b64] = dataUrl.split(',')
  const mime = head.match(/data:([^;]+)/)?.[1] ?? 'image/png'
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return { bytes, mime }
}

interface ManifestItem {
  id: string
  href: string
  mediaType: string
  properties?: string
}

export interface BuildResult {
  blob: Blob
  filename: string
  checks: { label: string; ok: boolean }[]
  warnings: string[]
}

export async function buildEpub(
  project: BookProject,
  imageFiles: Map<string, File> = new Map(),
): Promise<BuildResult> {
  const { meta, epub } = project
  const o = epub.options
  const warnings: string[] = []
  const mo = epub.metaOverride

  const title = (mo.title ?? meta.title).trim() || 'Untitled'
  const subtitle = (mo.subtitle ?? meta.subtitle).trim()
  const author = (mo.author ?? meta.author).trim() || 'Unknown Author'
  const language = (mo.language ?? 'en').trim() || 'en'
  const publisher = (mo.publisher ?? '').trim()
  const description = (mo.description ?? meta.description).trim()
  const rights = (mo.rights ?? '').trim()
  const identifier = (mo.identifier ?? '').trim() || `urn:uuid:${uuid()}`
  const year = (meta.year || String(new Date().getFullYear())).trim()
  const chapters = splitChapters(epub.markdown, o.chapterDepth)

  const zip = new JSZip()
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' })
  zip.file(
    'META-INF/container.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml" />
  </rootfiles>
</container>`,
  )

  const manifest: ManifestItem[] = []
  const imagesInBook = new Map<string, { href: string; id: string; mediaType: string }>()
  const imageFileByName = new Map<string, File>()
  for (const [name, file] of imageFiles) {
    imageFileByName.set(name.toLowerCase(), file)
    imageFileByName.set(name.split('/').pop()!.toLowerCase(), file)
  }
  let imageCounter = 0

  async function resolveImages(html: string): Promise<string> {
    if (!o.includeImages) return html
    const srcs = Array.from(html.matchAll(/<img\b[^>]*?\bsrc="([^"]+)"/g)).map((m) => m[1])
    for (const src of srcs) {
      if (/^(https?:|data:)/.test(src)) continue
      const key = decodeURIComponent(src.split('/').pop() ?? '').toLowerCase()
      const file = imageFileByName.get(key)
      if (!file) {
        if (html.includes(src)) warnings.push(`Image not found in uploads: ${src}`)
        continue
      }
      let entry = imagesInBook.get(key)
      if (!entry) {
        imageCounter += 1
        const ext = (file.name.split('.').pop() ?? 'png').toLowerCase()
        const mediaType =
          ext === 'jpg' || ext === 'jpeg'
            ? 'image/jpeg'
            : ext === 'svg'
              ? 'image/svg+xml'
              : ext === 'gif'
                ? 'image/gif'
                : ext === 'webp'
                  ? 'image/webp'
                  : 'image/png'
        const href = `images/img-${String(imageCounter).padStart(2, '0')}.${ext}`
        const id = `img-${imageCounter}`
        entry = { href, id, mediaType }
        imagesInBook.set(key, entry)
        manifest.push({ id, href, mediaType })
        zip.file(`OEBPS/${href}`, await file.arrayBuffer())
      }
      html = html.split(`src="${src}"`).join(`src="../${entry.href}"`)
    }
    return html
  }

  const cover = project.coverImage ? dataUrlToBytes(project.coverImage) : null
  if (cover) {
    const ext = cover.mime === 'image/jpeg' ? 'jpg' : 'png'
    const href = `images/cover.${ext}`
    zip.file(`OEBPS/${href}`, cover.bytes)
    manifest.push({ id: 'cover-image', href, mediaType: cover.mime, properties: 'cover-image' })
    manifest.push({ id: 'cover', href: 'cover.xhtml', mediaType: 'application/xhtml+xml' })
    zip.file(
      'OEBPS/cover.xhtml',
      xhtmlDoc(
        'Cover',
        language,
        `<div class="cover-page"><img src="${href}" alt="Cover of ${esc(title)}" /></div>`,
      ),
    )
  }

  // Front matter
  if (o.titlePage) {
    manifest.push({ id: 'titlepage', href: 'title.xhtml', mediaType: 'application/xhtml+xml' })
    zip.file(
      'OEBPS/title.xhtml',
      xhtmlDoc(
        title,
        language,
        `<div class="title-page">
  <h1>${esc(title)}</h1>
  ${subtitle ? `<p class="subtitle">${esc(subtitle)}</p>` : ''}
  <p class="author">${esc(author)}</p>
  <p class="year">${esc(meta.series ? meta.series + ' · ' : '')}${esc(year)}</p>
</div>`,
      ),
    )
  }
  if (o.copyrightPage) {
    manifest.push({ id: 'copyright', href: 'copyright.xhtml', mediaType: 'application/xhtml+xml' })
    zip.file(
      'OEBPS/copyright.xhtml',
      xhtmlDoc(
        'Copyright',
        language,
        `<div class="copyright">
  <p>${esc(title)}</p>
  <p>© ${esc(year)} ${esc(author)}. All rights reserved.</p>
  ${publisher ? `<p>Published by ${esc(publisher)}.</p>` : ''}
  ${rights ? `<p>${esc(rights)}</p>` : ''}
</div>`,
      ),
    )
  }

  // Chapters
  const chapterFiles: { id: string; href: string; title: string; level: number }[] = []
  for (let i = 0; i < chapters.length; i++) {
    const chapter = chapters[i]
    const html = await resolveImages(renderMarkdown(chapter.markdown))
    const id = `chap${String(i + 1).padStart(2, '0')}`
    const href = `text/${id}.xhtml`
    manifest.push({ id, href, mediaType: 'application/xhtml+xml' })
    zip.file(
      `OEBPS/${href}`,
      xhtmlDoc(chapter.title, language, `<section epub:type="chapter">\n${html}\n</section>`, '', '../style.css'),
    )
    chapterFiles.push({ id, href, title: chapter.title, level: chapter.level })
  }

  // TOC (nav) — nested one level for h2 entries
  const tocItems = chapterFiles.filter((c) => c.level <= o.tocDepth)
  const navEntries: string[] = []
  let openLi = false
  let openSub = false
  for (const item of tocItems) {
    if (item.level === 2) {
      if (!openSub) {
        navEntries.push('<ol>')
        openSub = true
      }
      navEntries.push(`<li><a href="${item.href}">${esc(item.title)}</a></li>`)
    } else {
      if (openSub) {
        navEntries.push('</ol>')
        openSub = false
      }
      if (openLi) navEntries.push('</li>')
      navEntries.push(`<li><a href="${item.href}">${esc(item.title)}</a>`)
      openLi = true
    }
  }
  if (openSub) navEntries.push('</ol>')
  if (openLi) navEntries.push('</li>')

  manifest.push({ id: 'nav', href: 'nav.xhtml', mediaType: 'application/xhtml+xml', properties: 'nav' })
  zip.file(
    'OEBPS/nav.xhtml',
    xhtmlDoc(
      'Contents',
      language,
      `<nav epub:type="toc" id="toc">
  <h1>Contents</h1>
  <ol>
    ${navEntries.join('\n    ')}
  </ol>
</nav>
<nav epub:type="landmarks" id="landmarks" hidden="hidden">
  <h2>Landmarks</h2>
  <ol>
    ${cover ? '<li><a epub:type="cover" href="cover.xhtml">Cover</a></li>' : ''}
    <li><a epub:type="toc" href="nav.xhtml">Table of Contents</a></li>
    <li><a epub:type="bodymatter" href="${chapterFiles[0]?.href ?? 'nav.xhtml'}">Start of Content</a></li>
  </ol>
</nav>`,
    ),
  )

  manifest.push({ id: 'ncx', href: 'toc.ncx', mediaType: 'application/x-dtbncx+xml' })
  const navPoints = tocItems
    .map(
      (item, i) => `    <navPoint id="np-${i + 1}" playOrder="${i + 1}">
      <navLabel><text>${esc(item.title)}</text></navLabel>
      <content src="${item.href}" />
    </navPoint>`,
    )
    .join('\n')
  zip.file(
    'OEBPS/toc.ncx',
    `<?xml version="1.0" encoding="utf-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head>
    <meta name="dtb:uid" content="${esc(identifier)}" />
    <meta name="dtb:depth" content="${o.tocDepth}" />
    <meta name="dtb:totalPageCount" content="0" />
    <meta name="dtb:maxPageNumber" content="0" />
  </head>
  <docTitle><text>${esc(title)}</text></docTitle>
  <docAuthor><text>${esc(author)}</text></docAuthor>
  <navMap>
${navPoints}
  </navMap>
</ncx>`,
  )

  // Styles + fonts
  manifest.push({ id: 'css', href: 'style.css', mediaType: 'text/css' })
  zip.file('OEBPS/style.css', styleSheet(o.cssTheme, o.embedFonts))
  if (o.embedFonts) {
    const fonts: [string, string][] = [
      ['eb-garamond-400.woff2', FONT_SERIF_400],
      ['eb-garamond-400-italic.woff2', FONT_SERIF_400_ITALIC],
      ['eb-garamond-600.woff2', FONT_SERIF_600],
      ['ibm-plex-mono-400.woff2', FONT_MONO_400],
    ]
    for (const [name, dataUrl] of fonts) {
      zip.file(`OEBPS/fonts/${name}`, dataUrlToBytes(dataUrl).bytes)
      manifest.push({ id: safeId(name.replace('.woff2', '')), href: `fonts/${name}`, mediaType: 'font/woff2' })
    }
  }

  // Package document
  const modified = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z')
  const spine = [
    ...(cover ? ['cover'] : []),
    ...(o.titlePage ? ['titlepage'] : []),
    ...(o.copyrightPage ? ['copyright'] : []),
    ...chapterFiles.map((c) => c.id),
  ]
  const opf = `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="${esc(language)}">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">${esc(identifier)}</dc:identifier>
    <dc:title>${esc(title)}</dc:title>
    ${subtitle ? `<dc:title id="subtitle">${esc(subtitle)}</dc:title>
    <meta refines="#subtitle" property="title-type">subtitle</meta>` : ''}
    <dc:creator>${esc(author)}</dc:creator>
    <dc:language>${esc(language)}</dc:language>
    ${publisher ? `<dc:publisher>${esc(publisher)}</dc:publisher>` : ''}
    <dc:date>${esc(year)}</dc:date>
    ${description ? `<dc:description>${esc(description)}</dc:description>` : ''}
    ${rights ? `<dc:rights>${esc(rights)}</dc:rights>` : ''}
    <meta property="dcterms:modified">${modified}</meta>
    <meta property="schema:accessibilityFeature">structuralNavigation</meta>
    <meta property="schema:accessibilityFeature">tableOfContents</meta>
    <meta property="schema:accessibilityHazard">none</meta>
    ${cover ? '<meta name="cover" content="cover-image" />' : ''}
  </metadata>
  <manifest>
    ${manifest.map((m) => `<item id="${m.id}" href="${m.href}" media-type="${m.mediaType}"${m.properties ? ` properties="${m.properties}"` : ''} />`).join('\n    ')}
  </manifest>
  <spine toc="ncx">
    ${spine.map((id) => `<itemref idref="${id}" />`).join('\n    ')}
  </spine>
</package>`
  zip.file('OEBPS/content.opf', opf)

  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/epub+zip',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  })

  const checks = [
    { label: 'mimetype is application/epub+zip', ok: true },
    { label: 'META-INF/container.xml present', ok: true },
    { label: 'Package document (content.opf) present', ok: true },
    { label: 'EPUB3 navigation (nav.xhtml) present', ok: true },
    { label: 'EPUB2 fallback (toc.ncx) present', ok: true },
    { label: `Cover image embedded`, ok: !!cover },
    { label: `${chapterFiles.length} chapter file(s)`, ok: chapterFiles.length > 0 },
    { label: 'Unique identifier set', ok: !!identifier },
    { label: 'Language declared', ok: !!language },
  ]

  return {
    blob,
    filename: `${safeId(title)}.epub`,
    checks,
    warnings,
  }
}
