import { useState } from 'react'
import { useBuilder } from '../store'

export function PagesBar() {
  const { project, currentPageId, setCurrentPageId, addPage, renamePage, deletePage } =
    useBuilder()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')

  const finishRename = () => {
    if (editingId) renamePage(editingId, draft)
    setEditingId(null)
  }

  return (
    <div className="slim-scroll flex items-center gap-1.5 overflow-x-auto border-b border-slate-200 bg-white px-3 py-2">
      <span className="mr-1 hidden text-[11px] font-bold uppercase tracking-wider text-slate-400 sm:block">
        Pages
      </span>
      {project.pages.map((pg, i) => {
        const active = pg.id === currentPageId
        return (
          <div
            key={pg.id}
            className={`group flex shrink-0 items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
              active
                ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
            }`}
          >
            {editingId === pg.id ? (
              <input
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={finishRename}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') finishRename()
                  if (e.key === 'Escape') setEditingId(null)
                }}
                className="w-24 rounded border border-indigo-300 px-1 py-0.5 text-xs"
              />
            ) : (
              <button
                onClick={() => setCurrentPageId(pg.id)}
                onDoubleClick={() => {
                  setEditingId(pg.id)
                  setDraft(pg.name)
                }}
                title={`${pg.path} — double-click to rename`}
              >
                {i === 0 && '🏠 '}
                {pg.name}
              </button>
            )}
            {active && editingId !== pg.id && (
              <>
                <button
                  onClick={() => {
                    setEditingId(pg.id)
                    setDraft(pg.name)
                  }}
                  title="Rename page"
                  className="text-slate-400 hover:text-indigo-600"
                >
                  ✎
                </button>
                {project.pages.length > 1 && (
                  <button
                    onClick={() => {
                      if (confirm(`Delete page "${pg.name}"?`)) deletePage(pg.id)
                    }}
                    title="Delete page"
                    className="text-slate-400 hover:text-red-600"
                  >
                    ✕
                  </button>
                )}
              </>
            )}
          </div>
        )
      })}
      <button
        onClick={addPage}
        className="shrink-0 rounded-md border border-dashed border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-500 hover:border-indigo-400 hover:text-indigo-600"
      >
        + Add page
      </button>
    </div>
  )
}
