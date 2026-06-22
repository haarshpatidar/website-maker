import { PALETTE, TEMPLATES } from '../componentDefs'
import { writePayload } from '../dnd'
import { useBuilder } from '../store'

export function Palette() {
  const { addTemplate, addFromPalette, currentPage } = useBuilder()

  return (
    <div className="slim-scroll h-full overflow-y-auto p-3">
      <p className="mb-3 px-1 text-xs text-slate-500">
        Drag anything onto the canvas — or click to add. Everything is freely movable and
        resizable.
      </p>

      <h3 className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
        Elements
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {PALETTE.map((item) => (
          <div
            key={item.id}
            draggable
            title={item.description}
            onDragStart={(e) => writePayload(e, { kind: 'palette', paletteId: item.id })}
            onClick={() => addFromPalette(item, 60, 60)}
            className="flex cursor-grab flex-col items-center gap-1 rounded-lg border border-slate-200 bg-white py-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md active:cursor-grabbing"
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-xs font-semibold text-slate-700">{item.label}</span>
          </div>
        ))}
      </div>

      <h3 className="mb-2 mt-5 px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
        Sections
      </h3>
      <p className="mb-2 px-1 text-[11px] text-slate-400">
        Starter layouts made of plain elements — stamp one down, then edit every piece.
      </p>
      <div className="space-y-2">
        {TEMPLATES.map((tpl) => (
          <div
            key={tpl.id}
            draggable
            title={tpl.description}
            onDragStart={(e) => writePayload(e, { kind: 'template', templateId: tpl.id })}
            onClick={() => addTemplate(tpl.id)}
            className="flex cursor-grab items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md active:cursor-grabbing"
          >
            <span className="text-xl">{tpl.icon}</span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-700">{tpl.label}</p>
              <p className="truncate text-[11px] text-slate-400">{tpl.description}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 px-1 text-[11px] leading-relaxed text-slate-400">
        💡 Canvas is {currentPage.width}px wide. Double-click text to edit it in place. Arrow keys
        nudge the selected element (Shift = 10px).
      </p>
    </div>
  )
}
