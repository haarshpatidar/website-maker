import { useEffect, useState } from 'react'
import { EFFECTS_CSS } from './effects'
import { BuilderProvider, useBuilder } from './store'
import { Canvas } from './components/Canvas'
import { PagesBar } from './components/PagesBar'
import { Palette } from './components/Palette'
import { PreviewModal } from './components/PreviewModal'
import { PropertiesPanel } from './components/PropertiesPanel'
import { Toolbar } from './components/Toolbar'

function Builder() {
  const { undo, redo, removeElement, duplicateElement, nudge, selectedId, setSelectedId } =
    useBuilder()
  const [preview, setPreview] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [propsOpen, setPropsOpen] = useState(false)

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const typing =
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable
      if (typing) return

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
        return
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        redo()
        return
      }
      if (!selectedId) return

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault()
        duplicateElement(selectedId)
        return
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        removeElement(selectedId)
        return
      }
      if (e.key === 'Escape') {
        setSelectedId(null)
        return
      }
      const step = e.shiftKey ? 10 : 1
      const moves: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      }
      if (moves[e.key]) {
        e.preventDefault()
        nudge(selectedId, ...moves[e.key])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [undo, redo, removeElement, duplicateElement, nudge, selectedId, setSelectedId])

  // below lg the panel is a drawer: selecting an element slides it in
  const propsVisible = propsOpen || selectedId !== null

  return (
    <div className="flex h-full flex-col bg-slate-100">
      <Toolbar
        onPreview={() => setPreview(true)}
        onTogglePalette={() => setPaletteOpen((v) => !v)}
        onToggleProps={() => setPropsOpen((v) => !v)}
      />
      <PagesBar />

      <div className="relative flex min-h-0 flex-1">
        {/* palette — fixed sidebar on lg+, slide-over drawer below */}
        <aside
          className={`absolute inset-y-0 left-0 z-30 w-64 transform border-r border-slate-200 bg-slate-50 transition-transform lg:static lg:translate-x-0 ${
            paletteOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2 lg:hidden">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Elements
            </span>
            <button onClick={() => setPaletteOpen(false)} className="text-slate-400">✕</button>
          </div>
          <div className="h-full pb-10 lg:pb-0">
            <Palette />
          </div>
        </aside>

        <main className="min-w-0 flex-1" onClick={() => setPaletteOpen(false)}>
          <Canvas />
        </main>

        {/* properties — fixed sidebar on lg+, slide-over drawer below */}
        <aside
          className={`absolute inset-y-0 right-0 z-30 w-72 transform border-l border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${
            propsVisible ? 'translate-x-0 shadow-2xl' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2 lg:hidden">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Properties
            </span>
            <button
              onClick={() => {
                setPropsOpen(false)
                setSelectedId(null)
              }}
              className="text-slate-400"
            >
              ✕
            </button>
          </div>
          <div className="h-full pb-10 lg:pb-0">
            <PropertiesPanel />
          </div>
        </aside>
      </div>

      {preview && <PreviewModal onClose={() => setPreview(false)} />}
    </div>
  )
}

export default function App() {
  return (
    <BuilderProvider>
      {/* animation keyframes + hover classes, shared with exported sites */}
      <style dangerouslySetInnerHTML={{ __html: EFFECTS_CSS }} />
      <Builder />
    </BuilderProvider>
  )
}
