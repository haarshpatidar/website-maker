/* Node smoke test: generate an exported project to disk so we can `npm run build` it. */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { buildProjectFiles } from '../src/export/generateProject'
import { createFromPalette, paletteById, TEMPLATES } from '../src/componentDefs'
import type { Page, Project } from '../src/types'

const PNG_1PX =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

// one of every palette element, scattered on the canvas
const els = Object.values(paletteById).map((item, i) =>
  createFromPalette(item, 40 + (i % 3) * 420, 40 + Math.floor(i / 3) * 320),
)

// exercise tricky paths: uploaded (data-URL) image, escaping, links everywhere
const img = els.find((e) => e.type === 'image')!
img.props.src = PNG_1PX
img.props.link = 'https://example.com'
const txt = els.find((e) => e.type === 'text')!
txt.props.text = 'He said "hi" & {braces} <tags>\nsecond `line` with \\ backslash'
txt.props.link = '/about-us'

// exercise the effects engine: animations, hover, loop, glow, gradients, glass
const btn = els.find((e) => e.type === 'button')!
Object.assign(btn.props, {
  fillType: 'linear', bg2: '#a855f7', bgAngle: 120,
  anim: 'zoom', animDuration: 600, animDelay: 100, animEasing: 'spring',
  hover: 'glow', glowColor: '#8b5cf6', glowSize: 20,
})
const box = els.find((e) => e.type === 'box')!
Object.assign(box.props, { backdropBlur: 12, hover: 'lift', loop: 'float', rotate: 5, blur: 2 })
Object.assign(txt.props, { textFill: 'gradient', color2: '#ec4899', letterSpacing: 1.5, anim: 'rise' })

// every template stamped in sequence
let y = 1400
const templateEls = TEMPLATES.flatMap((tpl) => {
  const out = tpl.build(1280, y)
  y += tpl.height + 40
  return out
})

const page = (over: Partial<Page> & Pick<Page, 'id' | 'name' | 'path'>): Page => ({
  width: 1280,
  height: 4200,
  bg: '#ffffff',
  elements: [],
  ...over,
})

const project: Project = {
  name: 'Test Site',
  pages: [
    page({ id: 'p1', name: 'Home', path: '/', elements: [...els, ...templateEls] }),
    page({
      id: 'p2', name: 'About Us!', path: '/about-us', height: 600,
      bg: '#020617', bgType: 'linear', bg2: '#1e1b4b', bgAngle: 160,
    }),
    page({ id: 'p3', name: '123 weird // name', path: '/123-weird-name', height: 400 }),
  ],
}

const out = buildProjectFiles(project)
const dir = '/tmp/siteforge-export-test'
rmSync(dir, { recursive: true, force: true })

for (const [path, content] of Object.entries(out.textFiles)) {
  const full = join(dir, path)
  mkdirSync(dirname(full), { recursive: true })
  writeFileSync(full, content)
}
for (const asset of out.assets) {
  const full = join(dir, 'src/assets', asset.fileName)
  mkdirSync(dirname(full), { recursive: true })
  writeFileSync(full, Buffer.from(asset.base64, 'base64'))
}

console.log('text files:', Object.keys(out.textFiles).sort().join(', '))
console.log('assets:', out.assets.map((a) => a.fileName).join(', '))
console.log('written to', dir)
