export type Family = 'neon' | 'poster' | 'brutalist' | 'ascii'

export type PaletteId =
  | 'neon-forest'
  | 'neon-violet'
  | 'neon-amber'
  | 'terracotta'
  | 'ochre'
  | 'navy'
  | 'forest'
  | 'plum'
  | 'paper-ink'
  | 'brutal-red'
  | 'brutal-blue'
  | 'ascii-paper'
  | 'ascii-phosphor'
  | 'ascii-amber'

export type TypePairId = 'mono-tech' | 'classic-serif' | 'display-sans' | 'editorial-mix'

export type MotifId =
  | 'histogram'
  | 'dotmatrix'
  | 'waveform'
  | 'flowchart'
  | 'ring'
  | 'brace'
  | 'textlines'
  | 'ascii-plot'
  | 'circuit'

export type Genre =
  | 'Fiction'
  | 'Non-fiction'
  | 'Science fiction'
  | 'Fantasy'
  | 'Thriller'
  | 'Romance'
  | 'Business'
  | 'Technology'
  | 'Self-help'
  | 'Poetry'
  | 'Children'
  | 'Academic'
  | 'History'
  | 'Memoir'

export type Audience =
  | 'General adult'
  | 'Young adult'
  | 'Children'
  | 'Professional'
  | 'Academic'

export interface CoverConfig {
  family: Family
  paletteId: PaletteId
  typePairId: TypePairId
  motifId: MotifId
  seed: number
  locked: boolean
  showGuides: boolean
}

export interface BookMeta {
  title: string
  subtitle: string
  author: string
  series: string
  issue: string
  year: string
  genre: Genre
  audience: Audience
  description: string
}

export type CssTheme = 'classic' | 'modern' | 'sepia'

export interface EpubOptions {
  chapterDepth: 1 | 2
  titlePage: boolean
  copyrightPage: boolean
  tocDepth: 1 | 2
  cssTheme: CssTheme
  embedFonts: boolean
  includeImages: boolean
}

export interface EpubMeta {
  title: string
  subtitle: string
  author: string
  language: string
  publisher: string
  description: string
  rights: string
  identifier: string
}

export interface BookProject {
  meta: BookMeta
  cover: CoverConfig
  epub: {
    markdown: string
    options: EpubOptions
    metaOverride: Partial<EpubMeta>
  }
  coverImage?: string
}

export const DEFAULT_PROJECT: BookProject = {
  meta: {
    title: 'The Quiet Signal',
    subtitle: 'A field guide to listening',
    author: 'Fabio Matricardi',
    series: 'CTRL + THINK',
    issue: 'ISSUE 01',
    year: String(new Date().getFullYear()),
    genre: 'Technology',
    audience: 'General adult',
    description: '',
  },
  cover: {
    family: 'neon',
    paletteId: 'neon-forest',
    typePairId: 'mono-tech',
    motifId: 'flowchart',
    seed: 1042,
    locked: false,
    showGuides: false,
  },
  epub: {
    markdown: `# The Quiet Signal

## Listening before speaking

Every good conversation begins with a pause. The pause is not empty; it is where the other person's world becomes visible.

## A small experiment

Try this for one day: before you answer, count to two. Notice what changes.

> Attention is the rarest form of generosity.

## Notes

- Slow down.
- Ask one more question.
- Let silence do some of the work.
`,
    options: {
      chapterDepth: 1,
      titlePage: true,
      copyrightPage: true,
      tocDepth: 2,
      cssTheme: 'classic',
      embedFonts: true,
      includeImages: true,
    },
    metaOverride: {},
  },
}
