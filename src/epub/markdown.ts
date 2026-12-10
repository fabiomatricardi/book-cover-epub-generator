import MarkdownIt from 'markdown-it'

const md = new MarkdownIt({ html: false, linkify: true, typographer: true })

export interface Chapter {
  title: string
  level: number
  markdown: string
}

export function renderMarkdown(source: string): string {
  return toXhtml(md.render(source))
}

export function toXhtml(html: string): string {
  return html
    .replace(/<(br|hr|img|input|meta|link|col|area|base|embed|source|track|wbr)((?:[^>"']|"[^"]*"|'[^']*')*?)\s*\/?>/g, '<$1$2/>')
}

export function stripInline(text: string): string {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_~`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function splitMarkdown(source: string, depth: 1 | 2): Chapter[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const chapters: Chapter[] = []
  let current: Chapter | null = null
  let preface: string[] = []
  let inFence = false

  const flushPreface = () => {
    const body = preface.join('\n').trim()
    if (body) {
      chapters.push({ title: 'Introduction', level: 1, markdown: body })
    }
    preface = []
  }

  for (const raw of lines) {
    const fence = raw.match(/^\s*(```|~~~)/)
    if (fence) inFence = !inFence

    const heading = !inFence ? raw.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/) : null
    if (heading) {
      const level = heading[1].length
      const title = stripInline(heading[2]) || 'Untitled'
      if (level <= depth) {
        if (current) chapters.push(current)
        else flushPreface()
        current = { title, level, markdown: `${raw}\n` }
        continue
      }
    }
    if (current) current.markdown += `${raw}\n`
    else preface.push(raw)
  }
  if (current) chapters.push(current)
  else flushPreface()

  return chapters.length ? chapters : [{ title: 'Chapter 1', level: 1, markdown: source }]
}

export function extractTitle(source: string): string | null {
  const match = source.match(/^#\s+(.+)$/m)
  return match ? stripInline(match[1]) : null
}

export function splitChapters(source: string, depth: 1 | 2): Chapter[] {
  return splitMarkdown(source, depth)
}
