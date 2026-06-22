import { useState } from 'react'
import { exportProject } from '../export/generateProject'
import { useBuilder } from '../store'

interface Props {
  onPreview: () => void
  onTogglePalette: () => void
  onToggleProps: () => void
}

export function Toolbar({ onPreview, onTogglePalette, onToggleProps }: Props) {
  const { project, setProjectName, undo, redo, canUndo, canRedo, resetProject } = useBuilder()
  const [exporting, setExporting] = useState(false)

  const handleExport = async () => {
    setExporting(true)
    try {
      await exportProject(project)
    } finally {
      setExporting(false)
    }
  }

  const iconBtn =
    'flex h-8 w-8 items-center justify-center rounded-md text-sm text-slate-300 hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-transparent'

  return (
    <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-slate-700 bg-slate-900 px-3 py-2">
      <button
        onClick={onTogglePalette}
        className="rounded-md border border-slate-600 px-2 py-1 text-sm text-slate-300 hover:bg-slate-700 lg:hidden"
        title="Elements"
      >
        🧩
      </button>

      <div className="flex items-center gap-2">
        <span className="text-lg">⚒️</span>
        <span className="hidden text-sm font-extrabold tracking-tight text-white sm:block">
          SiteForge
        </span>
      </div>

      <input
        value={project.name}
        onChange={(e) => setProjectName(e.target.value)}
        className="w-32 rounded-md border border-transparent bg-slate-800 px-2 py-1 text-sm font-semibold text-white focus:border-indigo-500 focus:outline-none sm:w-44"
        title="Project name"
      />

      <div className="flex items-center gap-0.5">
        <button onClick={undo} disabled={!canUndo} className={iconBtn} title="Undo (Ctrl+Z)">↩</button>
        <button onClick={redo} disabled={!canRedo} className={iconBtn} title="Redo (Ctrl+Y)">↪</button>
      </div>

      <span className="hidden text-[11px] text-slate-500 md:block">
        drag to move · handles to resize · double-click text to edit · arrows to nudge
      </span>

      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={() => {
            if (confirm('Start over? This deletes the whole project.')) resetProject()
          }}
          className="hidden rounded-md px-2 py-1.5 text-xs font-semibold text-slate-400 hover:text-red-400 sm:block"
        >
          Reset
        </button>
        <button
          onClick={onPreview}
          className="rounded-md border border-slate-600 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700"
        >
          👁️ <span className="hidden sm:inline">Preview</span>
        </button>
        <button
          onClick={handleExport}
          disabled={exporting}
          className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow hover:bg-indigo-500 disabled:opacity-60"
        >
          {exporting ? 'Packing…' : '⬇️ Download React code'}
        </button>
        <button
          onClick={onToggleProps}
          className="rounded-md border border-slate-600 px-2 py-1 text-sm text-slate-300 hover:bg-slate-700 lg:hidden"
          title="Properties"
        >
          🎛️
        </button>
      </div>
    </header>
  )
}
