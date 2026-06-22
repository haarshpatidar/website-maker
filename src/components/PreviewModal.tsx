import { useLayoutEffect, useRef, useState } from 'react'
import type { Device, Page } from '../types'
import { RenderElement } from '../RenderElement'
import { pageBackground } from '../effects'
import { useBuilder } from '../store'

const DEVICE_W: Record<Device, number> = { desktop: 1440, tablet: 768, mobile: 390 }

function ScaledPage({
  page,
  viewportWidth,
  onNavigate,
}: {
  page: Page
  viewportWidth: number
  onNavigate: (path: string) => void
}) {
  const scale = Math.min(1, viewportWidth / page.width)
  return (
    <div
      style={{ width: page.width * scale, height: page.height * scale, margin: '0 auto' }}
      className="overflow-hidden bg-white shadow-2xl"
      onClickCapture={(e) => {
        const a = (e.target as HTMLElement).closest('a')
        if (!a) return
        const href = a.getAttribute('href') ?? ''
        if (href.startsWith('/')) {
          e.preventDefault()
          onNavigate(href)
        } else if (href === '#' || href === '') {
          e.preventDefault()
        }
      }}
    >
      <div
        style={{
          width: page.width,
          height: page.height,
          background: pageBackground(page),
          position: 'relative',
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        {page.elements.map((el) => {
          const link = String(el.props.link ?? '')
          const box = (
            <div
              key={el.id}
              style={{
                position: 'absolute',
                left: el.frame.x,
                top: el.frame.y,
                width: el.frame.w,
                height: el.frame.h,
              }}
            >
              <RenderElement el={el} interactive />
            </div>
          )
          return link ? (
            <a key={el.id} href={link} style={{ color: 'inherit', textDecoration: 'none' }}>
              {box}
            </a>
          ) : (
            box
          )
        })}
      </div>
    </div>
  )
}

export function PreviewModal({ onClose }: { onClose: () => void }) {
  const { project, currentPageId } = useBuilder()
  const [pageId, setPageId] = useState(currentPageId)
  const [device, setDevice] = useState<Device>('desktop')
  const areaRef = useRef<HTMLDivElement>(null)
  const [areaW, setAreaW] = useState(1200)

  useLayoutEffect(() => {
    const measure = () => setAreaW(areaRef.current?.clientWidth ?? 1200)
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const page = project.pages.find((p) => p.id === pageId) ?? project.pages[0]
  const viewportWidth = Math.min(DEVICE_W[device], areaW - 32)

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-900">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-700 bg-slate-800 px-4 py-2.5">
        <span className="text-sm font-bold text-white">👁️ Preview — {project.name}</span>
        <select
          value={pageId}
          onChange={(e) => setPageId(e.target.value)}
          className="rounded-md border border-slate-600 bg-slate-700 px-2 py-1 text-xs font-semibold text-white"
        >
          {project.pages.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.path})
            </option>
          ))}
        </select>
        <div className="flex gap-1">
          {(['desktop', 'tablet', 'mobile'] as Device[]).map((d) => (
            <button
              key={d}
              onClick={() => setDevice(d)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize ${
                device === d ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-700'
              }`}
            >
              {d === 'desktop' ? '🖥️' : d === 'tablet' ? '📱' : '📲'} {d}
            </button>
          ))}
        </div>
        <span className="hidden text-[11px] text-slate-400 sm:block">
          smaller screens see the design scaled to fit — exactly like the exported site
        </span>
        <button
          onClick={onClose}
          className="ml-auto rounded-md bg-slate-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-600"
        >
          ✕ Close preview
        </button>
      </div>

      <div ref={areaRef} className="slim-scroll flex-1 overflow-y-auto p-4">
        {page.elements.length === 0 ? (
          <p className="py-32 text-center text-slate-400">This page has no content yet.</p>
        ) : (
          <ScaledPage
            page={page}
            viewportWidth={viewportWidth}
            onNavigate={(path) => {
              const target = project.pages.find((p) => p.path === path)
              if (target) setPageId(target.id)
            }}
          />
        )}
      </div>
    </div>
  )
}
