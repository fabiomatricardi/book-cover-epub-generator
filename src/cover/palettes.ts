import type { Audience, Family, Genre, MotifId, PaletteId, TypePairId } from '../types'

export interface Palette {
  id: PaletteId
  name: string
  family: Family
  bg: string
  ink: string
  accent: string
  panel: string
  panelInk: string
  muted: string
  scanlines?: string
}

export const PALETTES: Palette[] = [
  {
    id: 'neon-forest',
    name: 'Phosphor Forest',
    family: 'neon',
    bg: '#0b110e',
    ink: '#43ef8b',
    accent: '#f2a63d',
    panel: '#0f1a14',
    panelInk: '#43ef8b',
    muted: '#5d7a68',
    scanlines: '#43ef8b',
  },
  {
    id: 'neon-violet',
    name: 'Violet Circuit',
    family: 'neon',
    bg: '#0c0a16',
    ink: '#9d7bff',
    accent: '#ffd166',
    panel: '#141029',
    panelInk: '#b49bff',
    muted: '#6f6490',
    scanlines: '#9d7bff',
  },
  {
    id: 'neon-amber',
    name: 'Terminal Amber',
    family: 'neon',
    bg: '#120e08',
    ink: '#ffb347',
    accent: '#7ee787',
    panel: '#1c150c',
    panelInk: '#ffc062',
    muted: '#8a7356',
    scanlines: '#ffb347',
  },
  {
    id: 'terracotta',
    name: 'Terracotta',
    family: 'poster',
    bg: '#b55233',
    ink: '#f6efe3',
    accent: '#e9c46a',
    panel: '#f8f3e8',
    panelInk: '#b55233',
    muted: '#e0b9a8',
  },
  {
    id: 'ochre',
    name: 'Ochre',
    family: 'poster',
    bg: '#a87c28',
    ink: '#f8f1e0',
    accent: '#e6d3a3',
    panel: '#f8f3e6',
    panelInk: '#a87c28',
    muted: '#e2cfa2',
  },
  {
    id: 'navy',
    name: 'Ink Navy',
    family: 'poster',
    bg: '#253a5e',
    ink: '#f2ece0',
    accent: '#d8b56a',
    panel: '#f4f0e6',
    panelInk: '#253a5e',
    muted: '#a9b7cc',
  },
  {
    id: 'forest',
    name: 'Bottle Green',
    family: 'poster',
    bg: '#2f5d46',
    ink: '#f3eee2',
    accent: '#d9c27f',
    panel: '#f3f0e5',
    panelInk: '#2f5d46',
    muted: '#a9c4b3',
  },
  {
    id: 'plum',
    name: 'Plum',
    family: 'poster',
    bg: '#5a2a4a',
    ink: '#f5ecdf',
    accent: '#e0b884',
    panel: '#f6f0e6',
    panelInk: '#5a2a4a',
    muted: '#c6a5b8',
  },
  {
    id: 'paper-ink',
    name: 'Paper & Ink',
    family: 'brutalist',
    bg: '#f2ede2',
    ink: '#171614',
    accent: '#d8402c',
    panel: '#171614',
    panelInk: '#f2ede2',
    muted: '#6f6a5f',
  },
  {
    id: 'brutal-red',
    name: 'Signal Red',
    family: 'brutalist',
    bg: '#d8402c',
    ink: '#171614',
    accent: '#f2ede2',
    panel: '#171614',
    panelInk: '#f2ede2',
    muted: '#7a2018',
  },
  {
    id: 'brutal-blue',
    name: 'Cobalt',
    family: 'brutalist',
    bg: '#1c3fa8',
    ink: '#f4f0e4',
    accent: '#f2c14e',
    panel: '#0e235f',
    panelInk: '#f4f0e4',
    muted: '#93a6dd',
  },
  {
    id: 'ascii-paper',
    name: 'Daisywheel',
    family: 'ascii',
    bg: '#f4efe3',
    ink: '#22201c',
    accent: '#c0392b',
    panel: '#ece5d6',
    panelInk: '#22201c',
    muted: '#857f72',
  },
  {
    id: 'ascii-phosphor',
    name: 'Green Screen',
    family: 'ascii',
    bg: '#080b08',
    ink: '#5bf08b',
    accent: '#e8d44d',
    panel: '#0d140d',
    panelInk: '#5bf08b',
    muted: '#4d7a5a',
  },
  {
    id: 'ascii-amber',
    name: 'Decwriter',
    family: 'ascii',
    bg: '#140f07',
    ink: '#ffb000',
    accent: '#7ee0ff',
    panel: '#1c1509',
    panelInk: '#ffb000',
    muted: '#8a6f3d',
  },
]

export const paletteById = (id: PaletteId): Palette =>
  PALETTES.find((p) => p.id === id) ?? PALETTES[0]

export const palettesFor = (family: Family): Palette[] =>
  PALETTES.filter((p) => p.family === family)

export const TYPE_PAIRS: { id: TypePairId; name: string }[] = [
  { id: 'mono-tech', name: 'Mono / Tech' },
  { id: 'classic-serif', name: 'Classic serif' },
  { id: 'display-sans', name: 'Display sans' },
  { id: 'editorial-mix', name: 'Editorial mix' },
]

export const GENRES: Genre[] = [
  'Fiction',
  'Non-fiction',
  'Science fiction',
  'Fantasy',
  'Thriller',
  'Romance',
  'Business',
  'Technology',
  'Self-help',
  'Poetry',
  'Children',
  'Academic',
  'History',
  'Memoir',
]

export const AUDIENCES: Audience[] = [
  'General adult',
  'Young adult',
  'Children',
  'Professional',
  'Academic',
]

const GENRE_MOTIFS: Record<Genre, MotifId[]> = {
  Fiction: ['textlines', 'brace', 'dotmatrix'],
  'Non-fiction': ['histogram', 'flowchart', 'dotmatrix'],
  'Science fiction': ['ring', 'circuit', 'waveform'],
  Fantasy: ['ring', 'brace', 'waveform'],
  Thriller: ['waveform', 'circuit', 'textlines'],
  Romance: ['dotmatrix', 'waveform', 'brace'],
  Business: ['histogram', 'flowchart', 'dotmatrix'],
  Technology: ['circuit', 'flowchart', 'ring'],
  'Self-help': ['dotmatrix', 'waveform', 'textlines'],
  Poetry: ['textlines', 'brace', 'dotmatrix'],
  Children: ['dotmatrix', 'ring', 'histogram'],
  Academic: ['histogram', 'dotmatrix', 'flowchart'],
  History: ['brace', 'histogram', 'textlines'],
  Memoir: ['textlines', 'waveform', 'brace'],
}

const FAMILY_PALETTES: Record<Family, PaletteId[]> = {
  neon: ['neon-forest', 'neon-violet', 'neon-amber'],
  poster: ['terracotta', 'ochre', 'navy', 'forest', 'plum'],
  brutalist: ['paper-ink', 'brutal-red', 'brutal-blue'],
  ascii: ['ascii-paper', 'ascii-phosphor', 'ascii-amber'],
}

const FAMILY_TYPE: Record<Family, TypePairId> = {
  neon: 'mono-tech',
  poster: 'classic-serif',
  brutalist: 'display-sans',
  ascii: 'mono-tech',
}

const AUDIENCE_BIAS: Record<Audience, TypePairId> = {
  'General adult': 'editorial-mix',
  'Young adult': 'display-sans',
  Children: 'display-sans',
  Professional: 'display-sans',
  Academic: 'classic-serif',
}

/** Deterministic preset suggestion from genre + audience + family. */
export function suggest(
  family: Family,
  genre: Genre,
  audience: Audience,
  seed: number,
): { paletteId: PaletteId; motifId: MotifId; typePairId: TypePairId } {
  const palettes = FAMILY_PALETTES[family]
  const paletteId = palettes[seed % palettes.length]
  const motifs = GENRE_MOTIFS[genre] ?? ['dotmatrix']
  const motifId = family === 'ascii' ? 'ascii-plot' : motifs[seed % motifs.length]
  const typePairId = family === 'neon' || family === 'ascii' ? FAMILY_TYPE[family] : AUDIENCE_BIAS[audience]
  return { paletteId, motifId, typePairId }
}
