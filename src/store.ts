import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_PROJECT } from './types'
import type { BookMeta, BookProject, CoverConfig, EpubOptions } from './types'
import { suggest } from './cover/palettes'

export type Tab = 'cover' | 'epub'

interface AppState {
  tab: Tab
  project: BookProject
  lastEpub: { name: string; size: number } | null
  setTab: (tab: Tab) => void
  updateMeta: (patch: Partial<BookMeta>) => void
  updateCover: (patch: Partial<CoverConfig>) => void
  updateEpubOptions: (patch: Partial<EpubOptions>) => void
  setMarkdown: (markdown: string) => void
  setCoverImage: (dataUrl: string | undefined) => void
  setEpubMeta: (patch: Partial<BookProject['epub']['metaOverride']>) => void
  remix: (motif?: CoverConfig['motifId']) => void
  applyFamily: (family: CoverConfig['family']) => void
  applyPreset: () => void
  resetCover: () => void
  loadProject: (p: BookProject) => void
  setLastEpub: (v: { name: string; size: number } | null) => void
}

const randomSeed = () => Math.floor(Math.random() * 1_000_000)

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      tab: 'cover',
      project: DEFAULT_PROJECT,
      lastEpub: null,
      setTab: (tab) => set({ tab }),

      updateMeta: (patch) =>
        set((s) => ({ project: { ...s.project, meta: { ...s.project.meta, ...patch } } })),

      updateCover: (patch) =>
        set((s) => ({ project: { ...s.project, cover: { ...s.project.cover, ...patch } } })),

      updateEpubOptions: (patch) =>
        set((s) => ({
          project: {
            ...s.project,
            epub: { ...s.project.epub, options: { ...s.project.epub.options, ...patch } },
          },
        })),

      setMarkdown: (markdown) =>
        set((s) => ({ project: { ...s.project, epub: { ...s.project.epub, markdown } } })),

      setCoverImage: (coverImage) => set((s) => ({ project: { ...s.project, coverImage } })),

      setEpubMeta: (patch) =>
        set((s) => ({
          project: {
            ...s.project,
            epub: {
              ...s.project.epub,
              metaOverride: { ...s.project.epub.metaOverride, ...patch },
            },
          },
        })),

      remix: (motif) =>
        set((s) => ({
          project: {
            ...s.project,
            cover: { ...s.project.cover, seed: randomSeed(), ...(motif ? { motifId: motif } : {}) },
          },
        })),

      applyFamily: (family) =>
        set((s) => {
          const { meta, cover } = s.project
          const next = suggest(family, meta.genre, meta.audience, cover.seed)
          return {
            project: {
              ...s.project,
              cover: { ...cover, family, paletteId: next.paletteId, motifId: next.motifId, typePairId: next.typePairId },
            },
          }
        }),

      applyPreset: () =>
        set((s) => {
          const { meta, cover } = s.project
          const seed = randomSeed()
          const next = suggest(cover.family, meta.genre, meta.audience, seed)
          return {
            project: {
              ...s.project,
              cover: { ...cover, ...next, seed, locked: false },
            },
          }
        }),

      resetCover: () => set((s) => ({ project: { ...s.project, cover: DEFAULT_PROJECT.cover } })),

      loadProject: (p) => set({ project: p }),

      setLastEpub: (lastEpub) => set({ lastEpub }),
    }),
    {
      name: 'cover-studio-project',
      version: 1,
      partialize: (s) => ({ project: s.project }),
    },
  ),
)
