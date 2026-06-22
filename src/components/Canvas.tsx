import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import type { BuilderElement, Frame } from '../types'
import { paletteById, templateById, textStyle } from '../componentDefs'
import { pageBackground } from '../effects'
import { DND_MIME, readPayload } from '../dnd'
import { RenderElement } from '../RenderElement'
import { useBuilder } from '../store'

type HandleDir = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'

const HANDLES: { dir: HandleDir; cursor: string; style: CSSProperties }[] = [
  { dir: 'nw', cursor: 'nwse-resize', style: { left: -5, top: -5 } },
  { dir: 'n', cursor: 'ns-resize', style: { left: 'calc(50% - 5px)', top: -5 } },
  { dir: 'ne', cursor: 'nesw-resize', style: { right: -5, top: -5 } },
  { dir: 'e', cursor: 'ew-resize', style: { right: -5, top: 'calc(50% - 5px)' } },
  { dir: 'se', cursor: 'nwse-resize', style: { right: -5, bottom: -5 } },
  { dir: 's', cursor: 'ns-resize', style: { left: 'calc(50% - 5px)', bottom: -5 } },
  { dir: 'sw', cursor: 'nesw-resize', style: { left: -5, bottom: -5 } },
  { dir: 'w', cursor: 'ew-resize', style: { left: -5, top: 'calc(50% - 5px)' } },
]

function resizeFrame(start: Frame, dir: HandleDir, dx: number, dy: number): Frame {
  let { x, y, w, h } = start
  if (dir.includes('e')) w = start.w + dx
  if (dir.includes('s')) h = start.h + dy
  if (dir.includes('w')) {
    w = start.w - dx
    x = start.x + dx
  }
  if (dir.includes('n')) {
    h = start.h - dy
    y = start.y + dy
  }
  if (w < 8) {
    if (dir.includes('w')) x += w - 8
    w = 8
  }
  if (h < 8) {
    if (dir.includes('n')) y += h - 8
    h = 8
  }
  return { x, y: Math.max(0, y), w, h }
}

function InlineEditor({
  el,
  onDone,
}: {
  el: BuilderElement
  onDone: (text: string | null) => void
}) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    node.focus()
    const range = document.createRange()
    range.selectNodeContents(node)
    const sel = window.getSelection()
    sel?.removeAllRanges()
    sel?.addRange(range)
  }, [])

  const isButton = el.type === 'button'
  return (
    <div
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      onPointerDown={(e) => e.stopPropagation()}
      onBlur={() => onDone(ref.current?.innerText ?? null)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          onDone(null)
        }
      }}
      style={{
        width: '100%',
        height: '100%',
        outline: 'none',
        whiteSpace: 'pre-wrap',
        cursor: 'text',
        ...(isButton
          ? {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: String(el.props.color),
              fontSize: Number(el.props.size) || 16,
              fontWeight: Number(el.props.weight) || 600,
            }
          : textStyle(el.props)),
      }}
    >
      {String(el.props.text ?? '')}
    </div>
  )
}

function CanvasItem({ el, zoom }: { el: BuilderElement; zoom: number }) {
  const { selectedId, setSelectedId, updateFrame, updateProps, removeElement, duplicateElement, reorder } =
    useBuilder()
  const selected = selectedId === el.id
  const [temp, setTemp] = useState<Frame | null>(null)
  const [editing, setEditing] = useState(false)
  const drag = useRef<{ cx: number; cy: number; frame: Frame; dir: HandleDir | 'move'; moved: boolean } | null>(null)

  const f = temp ?? el.frame
  const editable = el.type === 'text' || el.type === 'button'

  const startDrag = (e: ReactPointerEvent, dir: HandleDir | 'move') => {
    if (e.button !== 0 || editing) return
    e.stopPropagation()
    e.preventDefault()
    setSelectedId(el.id)
    drag.current = { cx: e.clientX, cy: e.clientY, frame: el.frame, dir, moved: false }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: ReactPointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = (e.clientX - d.cx) / zoom
    const dy = (e.clientY - d.cy) / zoom
    if (!d.moved && Math.abs(dx) < 2 && Math.abs(dy) < 2) return
    d.moved = true
    if (d.dir === 'move') {
      setTemp({ ...d.frame, x: d.frame.x + dx, y: Math.max(0, d.frame.y + dy) })
    } else {
      setTemp(resizeFrame(d.frame, d.dir, dx, dy))
    }
  }

  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (d?.moved && temp) {
      updateFrame(el.id, {
        x: Math.round(temp.x),
        y: Math.round(temp.y),
        w: Math.round(temp.w),
        h: Math.round(temp.h),
      })
    }
    setTemp(null)
  }

  const busy = temp !== null
  const btn =
    'flex h-6 min-w-6 items-center justify-center rounded px-1 text-xs text-white hover:bg-white/25'

  return (
    <div
      style={{
        position: 'absolute',
        left: f.x * zoom,
        top: f.y * zoom,
        width: f.w * zoom,
        height: f.h * zoom,
        cursor: editing ? 'text' : 'move',
      }}
      onPointerDown={(e) => startDrag(e, 'move')}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onDoubleClick={(e) => {
        if (editable) {
          e.stopPropagation()
          setEditing(true)
        }
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* scaled content */}
      <div
        style={{
          width: f.w,
          height: f.h,
          transform: `scale(${zoom})`,
          transformOrigin: 'top left',
          pointerEvents: editing ? 'auto' : 'none',
        }}
      >
        {editing ? (
          <InlineEditor
            el={el}
            onDone={(t) => {
              setEditing(false)
              if (t !== null && t !== String(el.props.text)) updateProps(el.id, { text: t })
            }}
          />
        ) : (
          <RenderElement el={el} />
        )}
      </div>

      {/* selection chrome (unscaled) */}
      {selected && !editing && (
        <>
          <div className="pointer-events-none absolute inset-0 ring-2 ring-indigo-500" />
          {!busy && (
            <div
              className="absolute -top-8 left-0 z-20 flex items-center gap-0.5 whitespace-nowrap rounded-md bg-indigo-600 px-1.5 py-0.5 shadow-lg"
              onPointerDown={(e) => e.stopPropagation()}
            >
              <span className="mr-1 max-w-36 truncate text-[11px] font-semibold text-white">{el.name}</span>
              <button className={btn} title="Send backward" onClick={() => reorder(el.id, -1)}>↧</button>
              <button className={btn} title="Bring forward" onClick={() => reorder(el.id, 1)}>↥</button>
              <button className={btn} title="Duplicate (Ctrl+D)" onClick={() => duplicateElement(el.id)}>⧉</button>
              <button
                className={`${btn} hover:bg-red-500`}
                title="Delete"
                onClick={() => removeElement(el.id)}
              >
                ✕
              </button>
            </div>
          )}
          {HANDLES.map((h) => (
            <div
              key={h.dir}
              onPointerDown={(e) => startDrag(e, h.dir)}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              className="absolute z-20 h-2.5 w-2.5 rounded-sm border border-indigo-600 bg-white"
              style={{ ...h.style, cursor: h.cursor }}
            />
          ))}
          {busy && (
            <div className="absolute -bottom-7 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-1.5 py-0.5 text-[11px] font-semibold text-white">
              {Math.round(f.x)}, {Math.round(f.y)} · {Math.round(f.w)} × {Math.round(f.h)}
            </div>
          )}
        </>
      )}
      {!selected && (
        <div className="pointer-events-none absolute inset-0 opacity-0 ring-1 ring-indigo-400 hover:opacity-100" />
      )}
    </div>
  )
}

export function Canvas() {
  const { currentPage, setSelectedId, addFromPalette, addTemplate } = useBuilder()
  const containerRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(1)
  const [dropping, setDropping] = useState(false)

  const fit = () => {
    const c = containerRef.current
    if (!c) return
    setZoom(Math.min(1, (c.clientWidth - 64) / currentPage.width))
  }

  // fit on first mount and when switching to a page with a different width
  useEffect(fit, [currentPage.id, currentPage.width])

  const toCanvas = (clientX: number, clientY: number) => {
    const rect = frameRef.current!.getBoundingClientRect()
    return { x: (clientX - rect.left) / zoom, y: (clientY - rect.top) / zoom }
  }

  return (
    <div className="relative h-full">
      <div
        ref={containerRef}
        className="slim-scroll h-full overflow-auto bg-slate-200/80 p-8"
        style={{
          backgroundImage: 'radial-gradient(circle, #94a3b8 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
        onClick={() => setSelectedId(null)}
      >
        <div
          ref={frameRef}
          className={`relative mx-auto shadow-2xl transition-shadow ${dropping ? 'ring-4 ring-indigo-400' : ''}`}
          style={{
            width: currentPage.width * zoom,
            height: currentPage.height * zoom,
            background: pageBackground(currentPage),
          }}
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes(DND_MIME)) {
              e.preventDefault()
              setDropping(true)
            }
          }}
          onDragLeave={() => setDropping(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDropping(false)
            const payload = readPayload(e)
            if (!payload) return
            const { x, y } = toCanvas(e.clientX, e.clientY)
            if (payload.kind === 'palette') {
              const item = paletteById[payload.paletteId]
              if (item) addFromPalette(item, x - item.w / 2, y - item.h / 2)
            } else {
              const tpl = templateById[payload.templateId]
              if (tpl) addTemplate(tpl.id, Math.max(0, y - tpl.height / 2))
            }
          }}
        >
          {currentPage.elements.length === 0 && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-300">
              <span className="text-5xl">🏗️</span>
              <p className="font-semibold text-slate-400">Blank canvas</p>
              <p className="text-sm text-slate-400">
                Drag elements or sections from the left — place and resize them anywhere
              </p>
            </div>
          )}
          {currentPage.elements.map((el) => (
            <CanvasItem key={el.id} el={el} zoom={zoom} />
          ))}
        </div>
        <div className="h-16" />
      </div>

      {/* zoom controls */}
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-lg bg-slate-900/90 px-2 py-1.5 shadow-xl">
        <button
          onClick={() => setZoom((z) => Math.max(0.2, Math.round((z - 0.1) * 10) / 10))}
          className="h-6 w-6 rounded text-sm text-white hover:bg-white/20"
        >
          −
        </button>
        <span className="w-12 text-center text-xs font-bold text-white">{Math.round(zoom * 100)}%</span>
        <button
          onClick={() => setZoom((z) => Math.min(2, Math.round((z + 0.1) * 10) / 10))}
          className="h-6 w-6 rounded text-sm text-white hover:bg-white/20"
        >
          +
        </button>
        <div className="mx-1 h-4 w-px bg-white/20" />
        <button onClick={fit} className="rounded px-2 py-0.5 text-xs font-semibold text-white hover:bg-white/20">
          Fit
        </button>
        <button
          onClick={() => setZoom(1)}
          className="rounded px-2 py-0.5 text-xs font-semibold text-white hover:bg-white/20"
        >
          100%
        </button>
      </div>
    </div>
  )
}
