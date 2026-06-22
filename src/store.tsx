/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { BuilderElement, Frame, Page, PaletteItem, Project, PropValue } from './types'
import { createFromPalette, templateById, uid } from './componentDefs'
import { slugify } from './utils'

const STORAGE_KEY = 'siteforge-project-v2'
export { slugify }

export const DEFAULT_PAGE_WIDTH = 1280

function newPage(name: string, path: string): Page {
  return {
    id: uid(),
    name,
    path,
    width: DEFAULT_PAGE_WIDTH,
    height: 900,
    bg: '#ffffff',
    elements: [],
  }
}

function defaultProject(): Project {
  return { name: 'My Website', pages: [newPage('Home', '/')] }
}

export function findElement(page: Page, id: string): BuilderElement | null {
  return page.elements.find((e) => e.id === id) ?? null
}

/** Bottom edge of the lowest element — where the next section should go. */
export function contentBottom(page: Page): number {
  return page.elements.reduce((m, e) => Math.max(m, e.frame.y + e.frame.h), 0)
}

interface HistoryState {
  project: Project
  past: Project[]
  future: Project[]
}

interface BuilderStore {
  project: Project
  currentPage: Page
  currentPageId: string
  selectedId: string | null
  canUndo: boolean
  canRedo: boolean

  setProjectName: (name: string) => void
  setCurrentPageId: (id: string) => void
  setSelectedId: (id: string | null) => void

  addPage: () => void
  renamePage: (id: string, name: string) => void
  deletePage: (id: string) => void
  updatePageSettings: (
    patch: Partial<Pick<Page, 'bg' | 'width' | 'height' | 'bgType' | 'bg2' | 'bgAngle'>>,
  ) => void

  /** Drop a palette item at canvas coordinates. */
  addFromPalette: (item: PaletteItem, x: number, y: number) => void
  /** Stamp a section template at the given y (or below existing content). */
  addTemplate: (templateId: string, y?: number) => void

  updateFrame: (id: string, frame: Frame) => void
  updateProps: (id: string, patch: Record<string, PropValue>) => void
  renameElement: (id: string, name: string) => void
  removeElement: (id: string) => void
  duplicateElement: (id: string) => void
  nudge: (id: string, dx: number, dy: number) => void
  /** Change paint order: negative = backward, positive = forward, ±Infinity = to back/front. */
  reorder: (id: string, dir: number) => void

  undo: () => void
  redo: () => void
  resetProject: () => void
}

const Ctx = createContext<BuilderStore | null>(null)

export function useBuilder(): BuilderStore {
  const store = useContext(Ctx)
  if (!store) throw new Error('useBuilder outside provider')
  return store
}

export function BuilderProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<HistoryState>(() => {
    let project: Project | null = null
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Project
        if (parsed?.pages?.length && parsed.pages[0].elements !== undefined && parsed.pages[0].width) {
          project = parsed
        }
      }
    } catch {
      /* corrupted storage — start fresh */
    }
    return { project: project ?? defaultProject(), past: [], future: [] }
  })
  const project = state.project
  const [currentPageId, setCurrentPageId] = useState<string>(() => project.pages[0].id)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(project))
      } catch {
        /* quota exceeded (huge images) — keep working without autosave */
      }
    }, 400)
    return () => clearTimeout(t)
  }, [project])

  const commit = useCallback((updater: (p: Project) => Project) => {
    setState((s) => {
      const next = updater(s.project)
      if (next === s.project) return s
      return { project: next, past: [...s.past.slice(-49), s.project], future: [] }
    })
  }, [])

  const undo = useCallback(() => {
    setState((s) =>
      s.past.length === 0
        ? s
        : {
            project: s.past[s.past.length - 1],
            past: s.past.slice(0, -1),
            future: [...s.future, s.project],
          },
    )
  }, [])

  const redo = useCallback(() => {
    setState((s) =>
      s.future.length === 0
        ? s
        : {
            project: s.future[s.future.length - 1],
            past: [...s.past, s.project],
            future: s.future.slice(0, -1),
          },
    )
  }, [])

  const currentPage = project.pages.find((p) => p.id === currentPageId) ?? project.pages[0]

  const store = useMemo<BuilderStore>(() => {
    const pageId = currentPage.id

    const updatePage = (fn: (pg: Page) => Page) => {
      commit((p) => ({
        ...p,
        pages: p.pages.map((pg) => (pg.id === pageId ? fn(pg) : pg)),
      }))
    }

    const updateElements = (fn: (els: BuilderElement[]) => BuilderElement[]) => {
      updatePage((pg) => {
        const elements = fn(pg.elements)
        // grow the canvas if something now sits below the bottom edge
        const bottom = elements.reduce((m, e) => Math.max(m, e.frame.y + e.frame.h), 0)
        return { ...pg, elements, height: Math.max(pg.height, bottom + 40) }
      })
    }

    return {
      project,
      currentPage,
      currentPageId: pageId,
      selectedId,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,

      setProjectName: (name) => commit((p) => ({ ...p, name })),
      setCurrentPageId: (id) => {
        setCurrentPageId(id)
        setSelectedId(null)
      },
      setSelectedId,

      addPage: () => {
        const base = `Page ${project.pages.length + 1}`
        const pg = newPage(base, `/${slugify(base)}`)
        commit((p) => ({ ...p, pages: [...p.pages, pg] }))
        setCurrentPageId(pg.id)
        setSelectedId(null)
      },

      renamePage: (id, name) => {
        const clean = name.trim()
        if (!clean) return
        commit((p) => ({
          ...p,
          pages: p.pages.map((pg, i) =>
            pg.id === id ? { ...pg, name: clean, path: i === 0 ? '/' : `/${slugify(clean)}` } : pg,
          ),
        }))
      },

      deletePage: (id) => {
        if (project.pages.length <= 1) return
        commit((p) => ({ ...p, pages: p.pages.filter((pg) => pg.id !== id) }))
        if (currentPageId === id) {
          const remaining = project.pages.filter((pg) => pg.id !== id)
          setCurrentPageId(remaining[0].id)
        }
        setSelectedId(null)
      },

      updatePageSettings: (patch) => updatePage((pg) => ({ ...pg, ...patch })),

      addFromPalette: (item, x, y) => {
        const el = createFromPalette(item, x, y)
        updateElements((els) => [...els, el])
        setSelectedId(el.id)
      },

      addTemplate: (templateId, y) => {
        const tpl = templateById[templateId]
        if (!tpl) return
        const startY =
          y !== undefined ? Math.max(0, Math.round(y)) : contentBottom(currentPage)
        const els = tpl.build(currentPage.width, startY)
        updateElements((prev) => [...prev, ...els])
        setSelectedId(null)
      },

      updateFrame: (id, frame) => {
        updateElements((els) =>
          els.map((e) =>
            e.id === id
              ? {
                  ...e,
                  frame: {
                    x: Math.round(frame.x),
                    y: Math.round(frame.y),
                    w: Math.max(8, Math.round(frame.w)),
                    h: Math.max(8, Math.round(frame.h)),
                  },
                }
              : e,
          ),
        )
      },

      updateProps: (id, patch) => {
        updateElements((els) =>
          els.map((e) => (e.id === id ? { ...e, props: { ...e.props, ...patch } } : e)),
        )
      },

      renameElement: (id, name) => {
        updateElements((els) => els.map((e) => (e.id === id ? { ...e, name } : e)))
      },

      removeElement: (id) => {
        updateElements((els) => els.filter((e) => e.id !== id))
        setSelectedId((sel) => (sel === id ? null : sel))
      },

      duplicateElement: (id) => {
        const src = findElement(currentPage, id)
        if (!src) return
        const copy: BuilderElement = {
          ...src,
          id: uid(),
          props: { ...src.props },
          frame: { ...src.frame, x: src.frame.x + 20, y: src.frame.y + 20 },
        }
        updateElements((els) => [...els, copy])
        setSelectedId(copy.id)
      },

      nudge: (id, dx, dy) => {
        const src = findElement(currentPage, id)
        if (!src) return
        updateElements((els) =>
          els.map((e) =>
            e.id === id
              ? { ...e, frame: { ...e.frame, x: e.frame.x + dx, y: Math.max(0, e.frame.y + dy) } }
              : e,
          ),
        )
      },

      reorder: (id, dir) => {
        updateElements((els) => {
          const i = els.findIndex((e) => e.id === id)
          if (i === -1) return els
          const next = [...els]
          const [item] = next.splice(i, 1)
          const target =
            dir === Infinity ? next.length : dir === -Infinity ? 0 : Math.max(0, Math.min(next.length, i + dir))
          next.splice(target, 0, item)
          return next
        })
      },

      undo,
      redo,
      resetProject: () => {
        const fresh = defaultProject()
        commit(() => fresh)
        setCurrentPageId(fresh.pages[0].id)
        setSelectedId(null)
      },
    }
  }, [state, project, currentPage, currentPageId, selectedId, commit, undo, redo])

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}
