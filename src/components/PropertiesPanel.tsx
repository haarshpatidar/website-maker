import type { ChangeEvent } from 'react'
import type { FieldDef } from '../types'
import { EFFECT_FIELDS, TYPE_FIELDS } from '../componentDefs'
import { findElement, useBuilder } from '../store'

const inputCls =
  'w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-sm focus:border-indigo-400 focus:outline-none'

function ImageField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => onChange(String(reader.result))
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-2">
      {value && (
        <div className="relative">
          <img
            src={value}
            alt="preview"
            className="h-24 w-full rounded-md border border-slate-200 object-cover"
          />
          <button
            onClick={() => onChange('')}
            className="absolute right-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white hover:bg-red-600"
          >
            Remove
          </button>
        </div>
      )}
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-slate-300 bg-slate-50 py-2 text-xs font-semibold text-slate-600 hover:border-indigo-400 hover:text-indigo-600">
        ⬆️ Upload image
        <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </label>
      <input
        type="text"
        value={value.startsWith('data:') ? '(uploaded image)' : value}
        readOnly={value.startsWith('data:')}
        onChange={(e) => onChange(e.target.value)}
        placeholder="…or paste an image URL"
        className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs"
      />
    </div>
  )
}

function LinkField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { project } = useBuilder()
  return (
    <div className="space-y-1">
      <input
        type="text"
        list="page-paths"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="/about, https://…, mailto:…"
        className={inputCls}
      />
      <datalist id="page-paths">
        {project.pages.map((p) => (
          <option key={p.id} value={p.path}>
            {p.name}
          </option>
        ))}
      </datalist>
      <p className="text-[10px] text-slate-400">
        Empty = no link. Page paths: {project.pages.map((p) => p.path).join(', ')}
      </p>
    </div>
  )
}

function Field({
  field,
  value,
  onChange,
}: {
  field: FieldDef
  value: string | number
  onChange: (v: string | number) => void
}) {
  switch (field.kind) {
    case 'textarea':
      return (
        <textarea
          rows={4}
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          className={inputCls}
        />
      )
    case 'color':
      return (
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={String(value) || '#000000'}
            onChange={(e) => onChange(e.target.value)}
            className="h-8 w-10 cursor-pointer rounded border border-slate-200"
          />
          <input
            type="text"
            value={String(value)}
            onChange={(e) => onChange(e.target.value)}
            className={inputCls}
          />
        </div>
      )
    case 'number':
      return (
        <input
          type="number"
          value={Number(value)}
          min={field.min}
          max={field.max}
          step={field.step ?? 1}
          onChange={(e) => onChange(Number(e.target.value))}
          className={inputCls}
        />
      )
    case 'select':
      return (
        <select
          value={String(value) || field.options?.[0]?.value}
          onChange={(e) => onChange(e.target.value)}
          className={inputCls}
        >
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )
    case 'image':
      return <ImageField value={String(value)} onChange={onChange} />
    case 'link':
      return <LinkField value={String(value)} onChange={(v) => onChange(v)} />
    default:
      return (
        <input
          type="text"
          value={String(value)}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={inputCls}
        />
      )
  }
}

function FrameInputs() {
  const { currentPage, selectedId, updateFrame } = useBuilder()
  const el = selectedId ? findElement(currentPage, selectedId) : null
  if (!el) return null
  const f = el.frame
  const set = (key: 'x' | 'y' | 'w' | 'h') => (e: ChangeEvent<HTMLInputElement>) =>
    updateFrame(el.id, { ...f, [key]: Number(e.target.value) })

  return (
    <div className="grid grid-cols-2 gap-2">
      {(['x', 'y', 'w', 'h'] as const).map((k) => (
        <label key={k} className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1">
          <span className="w-4 text-[10px] font-bold uppercase text-slate-400">{k}</span>
          <input
            type="number"
            value={f[k]}
            onChange={set(k)}
            className="w-full text-sm focus:outline-none"
          />
        </label>
      ))}
    </div>
  )
}

function PageSettings() {
  const { project, currentPage, updatePageSettings, renamePage } = useBuilder()
  return (
    <div className="slim-scroll h-full overflow-y-auto p-4">
      <div className="mb-4 flex items-center gap-2">
        <span className="text-2xl">📄</span>
        <div>
          <h2 className="text-sm font-bold text-slate-800">Page settings</h2>
          <p className="text-[11px] text-slate-400">
            {currentPage.name} — {currentPage.path}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">Page name</label>
          <input
            value={currentPage.name}
            onChange={(e) => renamePage(currentPage.id, e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">Background</label>
          <Field
            field={{
              key: 'bgType',
              label: 'Fill style',
              kind: 'select',
              options: [
                { value: 'solid', label: 'Solid color' },
                { value: 'linear', label: 'Linear gradient' },
                { value: 'radial', label: 'Radial gradient' },
              ],
            }}
            value={currentPage.bgType ?? 'solid'}
            onChange={(v) =>
              updatePageSettings({
                bgType: v as 'solid' | 'linear' | 'radial',
                bg2: currentPage.bg2 ?? '#312e81',
              })
            }
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            {currentPage.bgType && currentPage.bgType !== 'solid' ? 'Gradient from' : 'Color'}
          </label>
          <Field
            field={{ key: 'bg', label: 'Background', kind: 'color' }}
            value={currentPage.bg}
            onChange={(v) => updatePageSettings({ bg: String(v) })}
          />
        </div>
        {currentPage.bgType && currentPage.bgType !== 'solid' && (
          <>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Gradient to</label>
              <Field
                field={{ key: 'bg2', label: 'Gradient to', kind: 'color' }}
                value={currentPage.bg2 ?? '#312e81'}
                onChange={(v) => updatePageSettings({ bg2: String(v) })}
              />
            </div>
            {currentPage.bgType === 'linear' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Gradient angle (deg)
                </label>
                <input
                  type="number"
                  min={0}
                  max={360}
                  value={currentPage.bgAngle ?? 160}
                  onChange={(e) => updatePageSettings({ bgAngle: Number(e.target.value) })}
                  className={inputCls}
                />
              </div>
            )}
          </>
        )}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Width (px)</label>
            <input
              type="number"
              min={320}
              max={3840}
              value={currentPage.width}
              onChange={(e) => updatePageSettings({ width: Math.max(320, Number(e.target.value)) })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Height (px)</label>
            <input
              type="number"
              min={200}
              value={currentPage.height}
              onChange={(e) => updatePageSettings({ height: Math.max(200, Number(e.target.value)) })}
              className={inputCls}
            />
          </div>
        </div>
        <p className="rounded-md bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500">
          Select any element on the canvas to edit it here: position, size, colors, fonts, links…
          The exported site scales this {currentPage.width}px design down on smaller screens, so it
          looks the same everywhere.
        </p>
        <p className="text-[11px] text-slate-400">
          Project: <b>{project.name}</b> · {project.pages.length} page
          {project.pages.length > 1 ? 's' : ''}
        </p>
      </div>
    </div>
  )
}

export function PropertiesPanel() {
  const {
    currentPage,
    selectedId,
    updateProps,
    removeElement,
    duplicateElement,
    renameElement,
    reorder,
  } = useBuilder()
  const el = selectedId ? findElement(currentPage, selectedId) : null

  if (!el) return <PageSettings />

  const fields = TYPE_FIELDS[el.type]

  return (
    <div className="slim-scroll h-full overflow-y-auto p-4">
      <div className="mb-3">
        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Element name
        </label>
        <input
          value={el.name}
          onChange={(e) => renameElement(el.id, e.target.value)}
          className="w-full rounded-md border border-slate-200 px-2 py-1 text-sm font-semibold text-slate-800 focus:border-indigo-400 focus:outline-none"
        />
      </div>

      <div className="mb-4">
        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Position & size
        </label>
        <FrameInputs />
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            onClick={() => reorder(el.id, -Infinity)}
            className="rounded-md border border-slate-200 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            ⇊ Send to back
          </button>
          <button
            onClick={() => reorder(el.id, Infinity)}
            className="rounded-md border border-slate-200 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            ⇈ Bring to front
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {fields.map((field) => (
          <div key={field.key}>
            <label className="mb-1 block text-xs font-semibold text-slate-600">{field.label}</label>
            <Field
              field={field}
              value={el.props[field.key] ?? field.def ?? ''}
              onChange={(v) => updateProps(el.id, { [field.key]: v })}
            />
          </div>
        ))}

        <details className="rounded-lg border border-indigo-100 bg-indigo-50/50">
          <summary className="cursor-pointer select-none px-3 py-2 text-xs font-bold text-indigo-700">
            ✨ Effects & animation
          </summary>
          <div className="space-y-4 px-3 pb-3 pt-1">
            <p className="text-[10px] leading-relaxed text-slate-400">
              Entrance plays when the page loads. Hover effects run in preview and on the exported
              site.
            </p>
            {EFFECT_FIELDS.map((field) => (
              <div key={field.key}>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {field.label}
                </label>
                <Field
                  field={field}
                  value={el.props[field.key] ?? field.def ?? ''}
                  onChange={(v) => updateProps(el.id, { [field.key]: v })}
                />
              </div>
            ))}
          </div>
        </details>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            🔗 Link / redirect (works on any element)
          </label>
          <LinkField
            value={String(el.props.link ?? '')}
            onChange={(v) => updateProps(el.id, { link: v })}
          />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2 border-t border-slate-200 pt-4">
        <button
          onClick={() => duplicateElement(el.id)}
          className="rounded-md border border-slate-200 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          ⧉ Duplicate
        </button>
        <button
          onClick={() => removeElement(el.id)}
          className="rounded-md border border-red-200 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
        >
          ✕ Delete
        </button>
      </div>
    </div>
  )
}
