import JSZip from 'jszip'
import type { BuilderElement, ElementProps, Page, Project } from '../types'
import { FONT_STACKS, youtubeEmbed } from '../componentDefs'
import {
  EFFECTS_CSS,
  entranceStyle,
  fillBackground,
  glassStyle,
  hoverClass,
  loopStyle,
  pageBackground,
  staticEffectStyle,
  textFillStyle,
} from '../effects'
import { slugify } from '../utils'

const q = JSON.stringify

/* ---------- assets (uploaded data-URL images become real files) ---------- */

interface Asset {
  varName: string
  fileName: string
  base64: string
}

class AssetRegistry {
  private byDataUrl = new Map<string, Asset>()
  private counter = 0

  register(dataUrl: string): Asset {
    const existing = this.byDataUrl.get(dataUrl)
    if (existing) return existing
    this.counter += 1
    const mime = dataUrl.slice(5, dataUrl.indexOf(';'))
    const ext =
      { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp', 'image/svg+xml': 'svg' }[
        mime
      ] ?? 'png'
    const asset: Asset = {
      varName: `asset${this.counter}`,
      fileName: `asset-${this.counter}.${ext}`,
      base64: dataUrl.slice(dataUrl.indexOf(',') + 1),
    }
    this.byDataUrl.set(dataUrl, asset)
    return asset
  }

  all(): Asset[] {
    return [...this.byDataUrl.values()]
  }
}

/* ---------- per-page codegen context ---------- */

interface GenCtx {
  assets: AssetRegistry
  usedAssets: Set<Asset>
  usesSmartLink: boolean
}

/** JSX attribute value for an image source: `{asset1}` or `"https://…"`. */
function imgValue(src: string, ctx: GenCtx): string {
  if (src.startsWith('data:')) {
    const asset = ctx.assets.register(src)
    ctx.usedAssets.add(asset)
    return `{${asset.varName}}`
  }
  return q(src)
}

type StyleValue = string | number | { raw: string }

function styleStr(obj: Record<string, StyleValue | undefined>): string {
  const entries = Object.entries(obj)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => {
      if (typeof v === 'object' && v !== null && 'raw' in v) return `${k}: ${v.raw}`
      return `${k}: ${q(v)}`
    })
  return `{{ ${entries.join(', ')} }}`
}

const SHADOWS: Record<string, string> = {
  none: '',
  sm: '0 4px 14px rgba(15, 23, 42, 0.12)',
  lg: '0 16px 40px rgba(15, 23, 42, 0.22)',
}

/* ---------- element JSX generation (mirrors RenderElement) ---------- */

function genContent(el: BuilderElement, ctx: GenCtx, ind: string): string {
  const p = el.props
  const s = (k: string) => String(p[k] ?? '')
  const n = (k: string) => Number(p[k] ?? 0)
  const full = { width: '100%', height: '100%' }

  const fontStyles = (): Record<string, StyleValue | undefined> => ({
    fontSize: { raw: String(n('size') || 16) },
    fontWeight: { raw: String(Number(p.weight) || 400) },
    fontFamily: FONT_STACKS[s('font')] ?? FONT_STACKS.sans,
    color: s('color'),
    lineHeight: { raw: String(Number(p.lineHeight) || 1.4) },
    letterSpacing: p.letterSpacing ? `${Number(p.letterSpacing)}px` : undefined,
  })

  switch (el.type) {
    case 'text':
      return `${ind}<div style=${styleStr({
        ...full,
        ...fontStyles(),
        textAlign: s('align') || 'left',
        whiteSpace: 'pre-wrap',
        ...(textFillStyle(p) as Record<string, StyleValue>),
      })}>{${q(s('text'))}}</div>`

    case 'button':
      return `${ind}<div style=${styleStr({
        ...full,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: fillBackground(p),
        color: s('color'),
        borderRadius: { raw: String(n('radius')) },
        border: n('borderWidth') > 0 ? `${n('borderWidth')}px solid ${s('borderColor')}` : undefined,
        fontSize: { raw: String(n('size') || 16) },
        fontWeight: { raw: String(Number(p.weight) || 600) },
        fontFamily: FONT_STACKS[s('font')] ?? FONT_STACKS.sans,
        ...(glassStyle(p) as Record<string, StyleValue>),
      })}>{${q(s('text'))}}</div>`

    case 'image':
      return `${ind}<img src=${imgValue(s('src'), ctx)} alt=${q(s('alt'))} style=${styleStr({
        ...full,
        objectFit: s('fit') || 'cover',
        borderRadius: { raw: String(n('radius')) },
        display: 'block',
      })} />`

    case 'box':
    case 'ellipse':
      return `${ind}<div style=${styleStr({
        ...full,
        background: fillBackground(p),
        borderRadius: el.type === 'ellipse' ? '50%' : { raw: String(n('radius')) },
        border: n('borderWidth') > 0 ? `${n('borderWidth')}px solid ${s('borderColor')}` : undefined,
        boxShadow: SHADOWS[s('shadow')] || undefined,
        ...(glassStyle(p) as Record<string, StyleValue>),
      })} />`

    case 'video':
      return `${ind}<iframe src=${q(youtubeEmbed(s('url')))} title="video" allowFullScreen style=${styleStr({
        ...full,
        border: 'none',
        borderRadius: { raw: String(n('radius')) },
        display: 'block',
      })} />`

    case 'list': {
      const tag = s('ordered') === 'yes' ? 'ol' : 'ul'
      const items = s('items')
        .split('\n')
        .filter((l) => l.trim())
        .map((it) => `${ind}  <li>{${q(it)}}</li>`)
        .join('\n')
      return [
        `${ind}<${tag} style=${styleStr({
          ...fontStyles(),
          margin: { raw: '0' },
          paddingLeft: '1.4em',
          listStyleType: s('ordered') === 'yes' ? 'decimal' : 'disc',
        })}>`,
        items,
        `${ind}</${tag}>`,
      ].join('\n')
    }

    case 'divider': {
      const vertical = s('orientation') === 'v'
      return [
        `${ind}<div style=${styleStr({ ...full, display: 'flex', alignItems: 'center', justifyContent: 'center' })}>`,
        `${ind}  <div style=${styleStr({
          background: s('color'),
          width: vertical ? `${n('thickness')}px` : '100%',
          height: vertical ? '100%' : `${n('thickness')}px`,
          borderRadius: { raw: '999' },
        })} />`,
        `${ind}</div>`,
      ].join('\n')
    }

    default:
      return ''
  }
}

/**
 * Effect wrapper layers around an element's content, outermost first.
 * Mirrors `wrapEffects` in RenderElement.tsx — separate nodes so the
 * entrance, loop and static transforms never fight each other.
 */
function effectLayers(p: ElementProps): { style: Record<string, StyleValue>; className?: string }[] {
  const full = { width: '100%', height: '100%' }
  const layers: { style: Record<string, StyleValue>; className?: string }[] = []
  const entrance = entranceStyle(p)
  const hover = hoverClass(p)
  if (entrance || hover) {
    layers.push({
      style: { ...full, ...(entrance ?? {}) } as Record<string, StyleValue>,
      className: hover || undefined,
    })
  }
  const loop = loopStyle(p)
  if (loop) layers.push({ style: { ...full, ...loop } as Record<string, StyleValue> })
  const stat = staticEffectStyle(p)
  if (stat) layers.push({ style: { ...full, ...stat } as Record<string, StyleValue> })
  return layers
}

function genElement(el: BuilderElement, ctx: GenCtx, ind: string): string {
  const f = el.frame
  const link = String(el.props.link ?? '')
  const abs: Record<string, StyleValue> = {
    position: 'absolute',
    left: { raw: String(f.x) },
    top: { raw: String(f.y) },
    width: { raw: String(f.w) },
    height: { raw: String(f.h) },
  }

  const layers = effectLayers(el.props)
  const open: string[] = []
  const close: string[] = []
  let inner = `${ind}  `
  for (const layer of layers) {
    const cls = layer.className ? ` className=${q(layer.className)}` : ''
    open.push(`${inner}<div${cls} style=${styleStr(layer.style)}>`)
    close.unshift(`${inner}</div>`)
    inner += '  '
  }
  const body = [...open, genContent(el, ctx, inner), ...close].join('\n')

  if (link) {
    ctx.usesSmartLink = true
    return [
      `${ind}<SmartLink to=${q(link)} style=${styleStr({ ...abs, display: 'block', color: 'inherit', textDecoration: 'none' })}>`,
      body,
      `${ind}</SmartLink>`,
    ].join('\n')
  }
  return [`${ind}<div style=${styleStr(abs)}>`, body, `${ind}</div>`].join('\n')
}

/* ---------- page / project file generation ---------- */

function componentName(page: Page, taken: Set<string>): string {
  let base = page.name
    .replace(/[^a-zA-Z0-9 ]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join('')
  if (!base || !/^[A-Za-z]/.test(base)) base = `Page${base}`
  let name = base
  let i = 2
  while (taken.has(name)) name = `${base}${i++}`
  taken.add(name)
  return name
}

function genPageFile(page: Page, name: string, ctx: GenCtx): string {
  ctx.usedAssets = new Set()
  ctx.usesSmartLink = false

  const body = page.elements.map((el) => genElement(el, ctx, '      ')).join('\n')

  const imports: string[] = [`import PageCanvas from '../components/PageCanvas.jsx'`]
  if (ctx.usesSmartLink) imports.push(`import SmartLink from '../components/SmartLink.jsx'`)
  for (const asset of ctx.usedAssets) {
    imports.push(`import ${asset.varName} from '../assets/${asset.fileName}'`)
  }

  return `${imports.join('\n')}

export default function ${name}() {
  return (
    <PageCanvas width={${page.width}} height={${page.height}} bg=${q(pageBackground(page))}>
${body || ''}
    </PageCanvas>
  )
}
`
}

const PAGE_CANVAS_COMPONENT = `import { useEffect, useRef, useState } from 'react'

/**
 * Renders a fixed-size design responsively: on screens narrower than the
 * design width, the whole canvas scales down proportionally (like a zoomed-out
 * artboard), so the layout looks identical on every device.
 */
export default function PageCanvas({ width, height, bg, children }) {
  const ref = useRef(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const update = () => {
      if (ref.current) setScale(Math.min(1, ref.current.clientWidth / width))
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [width])

  return (
    <div style={{ background: bg, minHeight: '100vh' }}>
      <div
        ref={ref}
        style={{ maxWidth: width, margin: '0 auto', height: height * scale, overflow: 'hidden' }}
      >
        <div
          style={{
            width,
            height,
            position: 'relative',
            background: bg,
            transform: \`scale(\${scale})\`,
            transformOrigin: 'top left',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
`

const SMARTLINK_COMPONENT = `import { Link } from 'react-router-dom'

export default function SmartLink({ to, style, className, children }) {
  if (to && to.startsWith('/')) {
    return (
      <Link to={to} style={style} className={className}>
        {children}
      </Link>
    )
  }
  return (
    <a
      href={to || '#'}
      style={style}
      className={className}
      target={to && to.startsWith('http') ? '_blank' : undefined}
      rel="noreferrer"
    >
      {children}
    </a>
  )
}
`

const STYLES_CSS = `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}

a {
  text-decoration: none;
}
`

const MIT_LICENSE = `MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`

/* ---------- assemble files ---------- */

export interface GeneratedProject {
  /** path → file content (text files only) */
  textFiles: Record<string, string>
  /** uploaded images, base64-encoded */
  assets: Asset[]
}

export function buildProjectFiles(project: Project): GeneratedProject {
  const textFiles: Record<string, string> = {}
  const assets = new AssetRegistry()
  const ctx: GenCtx = { assets, usedAssets: new Set(), usesSmartLink: false }

  const taken = new Set<string>()
  const pageInfos = project.pages.map((page) => ({
    page,
    name: componentName(page, taken),
  }))

  let anySmartLink = false
  for (const info of pageInfos) {
    const code = genPageFile(info.page, info.name, ctx)
    anySmartLink = anySmartLink || ctx.usesSmartLink
    textFiles[`src/pages/${info.name}.jsx`] = code
  }

  textFiles['src/components/PageCanvas.jsx'] = PAGE_CANVAS_COMPONENT
  if (anySmartLink) textFiles['src/components/SmartLink.jsx'] = SMARTLINK_COMPONENT
  textFiles['src/styles.css'] = `${STYLES_CSS}\n${EFFECTS_CSS}`
  textFiles['LICENSE'] = MIT_LICENSE

  const imports = pageInfos.map((i) => `import ${i.name} from './pages/${i.name}.jsx'`).join('\n')
  const routes = pageInfos
    .map((i) => `        <Route path=${q(i.page.path)} element={<${i.name} />} />`)
    .join('\n')

  textFiles['src/main.jsx'] = `import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './styles.css'
${imports}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
${routes}
        <Route path="*" element={<${pageInfos[0].name} />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)
`

  textFiles['index.html'] = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${project.name.replace(/[<>&]/g, '')}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`

  textFiles['package.json'] = JSON.stringify(
    {
      name: slugify(project.name),
      private: true,
      version: '1.0.0',
      license: 'MIT',
      type: 'module',
      scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
      dependencies: {
        react: '^19.1.0',
        'react-dom': '^19.1.0',
        'react-router-dom': '^7.6.0',
      },
      devDependencies: {
        '@vitejs/plugin-react': '^4.4.1',
        vite: '^6.3.5',
      },
    },
    null,
    2,
  )

  textFiles['vite.config.js'] = `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
`

  textFiles['.gitignore'] = 'node_modules\ndist\n'

  textFiles['README.md'] = `# ${project.name}

This website was designed with **SiteForge** (open-source drag & drop website
builder) and exported as a standard React + Vite project. MIT licensed — it is
fully yours.

## Run it on your machine

You need [Node.js](https://nodejs.org) (version 18 or newer) installed.

\`\`\`bash
npm install
npm run dev
\`\`\`

Then open the URL shown in the terminal (usually http://localhost:5173).

## Build for production

\`\`\`bash
npm run build
\`\`\`

The optimized site is generated in the \`dist/\` folder — deploy it to any
static host (Netlify, Vercel, GitHub Pages, …).

## Pages

${project.pages.map((p) => `- **${p.name}** → \`${p.path}\``).join('\n')}

## Project structure

- \`src/main.jsx\` — app entry, sets up routing for every page
- \`src/pages/\` — one React component per page
- \`src/components/PageCanvas.jsx\` — scales the fixed-width design down on
  small screens so the layout looks identical everywhere
- \`src/assets/\` — images you uploaded in the builder
`

  return { textFiles, assets: assets.all() }
}

/* ---------- zip & download (browser only) ---------- */

export async function exportProject(project: Project): Promise<void> {
  const { textFiles, assets } = buildProjectFiles(project)
  const zip = new JSZip()
  for (const [path, content] of Object.entries(textFiles)) zip.file(path, content)
  for (const asset of assets) {
    zip.file(`src/assets/${asset.fileName}`, asset.base64, { base64: true })
  }

  const blob = await zip.generateAsync({ type: 'blob' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${slugify(project.name)}-react.zip`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
