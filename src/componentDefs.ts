import type { CSSProperties } from 'react'
import type {
  BuilderElement,
  ElementProps,
  ElementType,
  FieldDef,
  PaletteItem,
  SectionTemplate,
} from './types'

export const PLACEHOLDER_IMG =
  'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=70'

export const FONT_STACKS: Record<string, string> = {
  sans: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace",
}

export function textStyle(p: ElementProps): CSSProperties {
  return {
    fontSize: Number(p.size) || 16,
    fontWeight: Number(p.weight) || 400,
    fontFamily: FONT_STACKS[String(p.font)] ?? FONT_STACKS.sans,
    color: String(p.color ?? '#0f172a'),
    textAlign: (p.align as CSSProperties['textAlign']) ?? 'left',
    lineHeight: Number(p.lineHeight) || 1.4,
    letterSpacing: p.letterSpacing ? `${Number(p.letterSpacing)}px` : undefined,
  }
}

let counter = 0
export function uid(): string {
  counter += 1
  return `el-${Date.now().toString(36)}-${counter}-${Math.random().toString(36).slice(2, 7)}`
}

/* ---------- property fields per element type ---------- */

const select = (key: string, label: string, options: [string, string][]): FieldDef => ({
  key,
  label,
  kind: 'select',
  options: options.map(([value, l]) => ({ value, label: l })),
})

const ALIGN = select('align', 'Text align', [
  ['left', 'Left'],
  ['center', 'Center'],
  ['right', 'Right'],
])
const FONT = select('font', 'Font', [
  ['sans', 'Sans-serif'],
  ['serif', 'Serif'],
  ['mono', 'Monospace'],
])
const WEIGHT = select('weight', 'Weight', [
  ['400', 'Regular'],
  ['500', 'Medium'],
  ['600', 'Semibold'],
  ['700', 'Bold'],
  ['800', 'Extra bold'],
])

const FILL_TYPE = select('fillType', 'Fill style', [
  ['solid', 'Solid color'],
  ['linear', 'Linear gradient'],
  ['radial', 'Radial gradient'],
])
const BG2: FieldDef = { key: 'bg2', label: 'Gradient to', kind: 'color', def: '#8b5cf6' }
const BG_ANGLE: FieldDef = { key: 'bgAngle', label: 'Gradient angle (deg)', kind: 'number', min: 0, max: 360, def: 135 }
const GLASS: FieldDef = { key: 'backdropBlur', label: 'Glass blur (px)', kind: 'number', min: 0, max: 40, def: 0 }
const OPACITY: FieldDef = { key: 'opacity', label: 'Opacity (%)', kind: 'number', min: 0, max: 100, def: 100 }

/** Effects & animation — available on every element type. */
export const EFFECT_FIELDS: FieldDef[] = [
  select('anim', 'Entrance animation', [
    ['none', 'None'],
    ['fade', 'Fade in'],
    ['rise', 'Rise up'],
    ['drop', 'Drop down'],
    ['slide-left', 'Slide from right'],
    ['slide-right', 'Slide from left'],
    ['zoom', 'Zoom in'],
    ['blur-in', 'Blur in'],
    ['flip', '3D flip'],
  ]),
  { key: 'animDuration', label: 'Duration (ms)', kind: 'number', min: 100, max: 6000, step: 50, def: 800 },
  { key: 'animDelay', label: 'Delay (ms)', kind: 'number', min: 0, max: 6000, step: 50, def: 0 },
  select('animEasing', 'Easing', [
    ['ease-out', 'Ease out'],
    ['ease', 'Ease'],
    ['ease-in-out', 'Ease in-out'],
    ['linear', 'Linear'],
    ['spring', 'Spring (overshoot)'],
  ]),
  select('hover', 'Hover effect', [
    ['none', 'None'],
    ['lift', 'Lift up'],
    ['grow', 'Grow'],
    ['shrink', 'Shrink'],
    ['glow', 'Glow'],
    ['tilt', 'Tilt'],
  ]),
  select('loop', 'Looping animation', [
    ['none', 'None'],
    ['float', 'Float'],
    ['pulse', 'Pulse'],
    ['spin', 'Spin'],
    ['sway', 'Sway'],
  ]),
  select('loopSpeed', 'Loop speed', [
    ['normal', 'Normal'],
    ['slow', 'Slow'],
    ['fast', 'Fast'],
  ]),
  { key: 'rotate', label: 'Rotation (deg)', kind: 'number', min: -180, max: 180, def: 0 },
  { key: 'blur', label: 'Blur (px)', kind: 'number', min: 0, max: 40, def: 0 },
  { key: 'glowColor', label: 'Glow color', kind: 'color', def: '#818cf8' },
  { key: 'glowSize', label: 'Glow size (px)', kind: 'number', min: 0, max: 120, def: 0 },
]

export const TYPE_FIELDS: Record<ElementType, FieldDef[]> = {
  text: [
    { key: 'text', label: 'Text', kind: 'textarea' },
    { key: 'size', label: 'Font size (px)', kind: 'number', min: 8, max: 200 },
    WEIGHT,
    FONT,
    select('textFill', 'Text fill', [
      ['solid', 'Solid color'],
      ['gradient', 'Gradient'],
    ]),
    { key: 'color', label: 'Color', kind: 'color' },
    { key: 'color2', label: 'Gradient to', kind: 'color', def: '#ec4899' },
    { key: 'textAngle', label: 'Gradient angle (deg)', kind: 'number', min: 0, max: 360, def: 90 },
    ALIGN,
    { key: 'lineHeight', label: 'Line height', kind: 'number', min: 0.8, max: 3, step: 0.1 },
    { key: 'letterSpacing', label: 'Letter spacing (px)', kind: 'number', min: -5, max: 30, step: 0.5, def: 0 },
    OPACITY,
  ],
  button: [
    { key: 'text', label: 'Label', kind: 'text' },
    { key: 'size', label: 'Font size (px)', kind: 'number', min: 8, max: 64 },
    WEIGHT,
    FONT,
    FILL_TYPE,
    { key: 'bg', label: 'Background', kind: 'color' },
    BG2,
    BG_ANGLE,
    { key: 'color', label: 'Text color', kind: 'color' },
    { key: 'radius', label: 'Corner radius (px)', kind: 'number', min: 0, max: 100 },
    { key: 'borderColor', label: 'Border color', kind: 'color' },
    { key: 'borderWidth', label: 'Border width (px)', kind: 'number', min: 0, max: 12 },
    GLASS,
    OPACITY,
  ],
  image: [
    { key: 'src', label: 'Image', kind: 'image' },
    { key: 'alt', label: 'Alt text', kind: 'text' },
    select('fit', 'Fit', [
      ['cover', 'Cover (crop to fill)'],
      ['contain', 'Contain (fit inside)'],
      ['fill', 'Stretch'],
    ]),
    { key: 'radius', label: 'Corner radius (px)', kind: 'number', min: 0, max: 300 },
    { key: 'opacity', label: 'Opacity (%)', kind: 'number', min: 0, max: 100 },
  ],
  box: [
    FILL_TYPE,
    { key: 'bg', label: 'Fill', kind: 'color' },
    BG2,
    BG_ANGLE,
    { key: 'radius', label: 'Corner radius (px)', kind: 'number', min: 0, max: 300 },
    { key: 'borderColor', label: 'Border color', kind: 'color' },
    { key: 'borderWidth', label: 'Border width (px)', kind: 'number', min: 0, max: 20 },
    select('shadow', 'Shadow', [
      ['none', 'None'],
      ['sm', 'Soft'],
      ['lg', 'Large'],
    ]),
    GLASS,
    OPACITY,
  ],
  ellipse: [
    FILL_TYPE,
    { key: 'bg', label: 'Fill', kind: 'color' },
    BG2,
    BG_ANGLE,
    { key: 'borderColor', label: 'Border color', kind: 'color' },
    { key: 'borderWidth', label: 'Border width (px)', kind: 'number', min: 0, max: 20 },
    select('shadow', 'Shadow', [
      ['none', 'None'],
      ['sm', 'Soft'],
      ['lg', 'Large'],
    ]),
    GLASS,
    OPACITY,
  ],
  video: [
    {
      key: 'url',
      label: 'YouTube / video URL',
      kind: 'text',
      placeholder: 'https://www.youtube.com/watch?v=…',
    },
    { key: 'radius', label: 'Corner radius (px)', kind: 'number', min: 0, max: 60 },
    OPACITY,
  ],
  list: [
    { key: 'items', label: 'Items (one per line)', kind: 'textarea' },
    select('ordered', 'Style', [
      ['no', 'Bullets'],
      ['yes', 'Numbers'],
    ]),
    { key: 'size', label: 'Font size (px)', kind: 'number', min: 8, max: 64 },
    WEIGHT,
    FONT,
    { key: 'color', label: 'Color', kind: 'color' },
    { key: 'lineHeight', label: 'Line height', kind: 'number', min: 0.8, max: 3, step: 0.1 },
    OPACITY,
  ],
  divider: [
    { key: 'color', label: 'Color', kind: 'color' },
    { key: 'thickness', label: 'Thickness (px)', kind: 'number', min: 1, max: 40 },
    select('orientation', 'Orientation', [
      ['h', 'Horizontal'],
      ['v', 'Vertical'],
    ]),
    OPACITY,
  ],
}

/* ---------- palette (presets of the primitives) ---------- */

const text = (over: ElementProps = {}): ElementProps => ({
  text: 'Text',
  size: 18,
  weight: '400',
  font: 'sans',
  color: '#0f172a',
  align: 'left',
  lineHeight: 1.4,
  link: '',
  ...over,
})

export const PALETTE: PaletteItem[] = [
  {
    id: 'heading',
    label: 'Heading',
    icon: '🔠',
    description: 'Large title text',
    type: 'text',
    props: text({ text: 'Heading', size: 44, weight: '800' }),
    w: 420,
    h: 64,
  },
  {
    id: 'text',
    label: 'Text',
    icon: '📝',
    description: 'Paragraph text',
    type: 'text',
    props: text({ text: 'Write something here. Double-click any text on the canvas to edit it in place.' }),
    w: 360,
    h: 80,
  },
  {
    id: 'link',
    label: 'Link',
    icon: '🔗',
    description: 'Text that navigates somewhere',
    type: 'text',
    props: text({ text: 'Link', size: 16, weight: '500', color: '#6366f1', link: '/' }),
    w: 80,
    h: 28,
  },
  {
    id: 'button',
    label: 'Button',
    icon: '🔘',
    description: 'Clickable button with a link',
    type: 'button',
    props: {
      text: 'Button',
      size: 16,
      weight: '600',
      font: 'sans',
      bg: '#6366f1',
      color: '#ffffff',
      radius: 8,
      borderColor: '#6366f1',
      borderWidth: 0,
      link: '/',
    },
    w: 150,
    h: 48,
  },
  {
    id: 'image',
    label: 'Image',
    icon: '🖼️',
    description: 'Upload an image or paste a URL',
    type: 'image',
    props: { src: PLACEHOLDER_IMG, alt: 'Image', fit: 'cover', radius: 0, opacity: 100, link: '' },
    w: 360,
    h: 240,
  },
  {
    id: 'box',
    label: 'Rectangle',
    icon: '⬜',
    description: 'Frame / background shape',
    type: 'box',
    props: {
      bg: '#f1f5f9',
      radius: 12,
      borderColor: '#e2e8f0',
      borderWidth: 1,
      shadow: 'none',
      opacity: 100,
      link: '',
    },
    w: 320,
    h: 200,
  },
  {
    id: 'ellipse',
    label: 'Ellipse',
    icon: '⚪',
    description: 'Circle / oval shape',
    type: 'ellipse',
    props: { bg: '#c7d2fe', borderColor: '#a5b4fc', borderWidth: 0, shadow: 'none', opacity: 100, link: '' },
    w: 140,
    h: 140,
  },
  {
    id: 'video',
    label: 'Video',
    icon: '🎬',
    description: 'Embedded YouTube video',
    type: 'video',
    props: { url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', radius: 12, link: '' },
    w: 480,
    h: 270,
  },
  {
    id: 'list',
    label: 'List',
    icon: '📋',
    description: 'Bulleted or numbered list',
    type: 'list',
    props: {
      items: 'First item\nSecond item\nThird item',
      ordered: 'no',
      size: 16,
      weight: '400',
      font: 'sans',
      color: '#334155',
      lineHeight: 1.8,
      link: '',
    },
    w: 260,
    h: 110,
  },
  {
    id: 'divider',
    label: 'Line',
    icon: '➖',
    description: 'Divider line',
    type: 'divider',
    props: { color: '#cbd5e1', thickness: 2, orientation: 'h', link: '' },
    w: 400,
    h: 16,
  },
  {
    id: 'gradient-heading',
    label: 'Gradient title',
    icon: '🌈',
    description: 'Heading with a gradient text fill',
    type: 'text',
    props: text({
      text: 'Gradient heading',
      size: 44,
      weight: '800',
      textFill: 'gradient',
      color: '#818cf8',
      color2: '#ec4899',
      anim: 'rise',
    }),
    w: 460,
    h: 64,
  },
  {
    id: 'glass-card',
    label: 'Glass card',
    icon: '🧊',
    description: 'Frosted-glass panel (looks best on gradients)',
    type: 'box',
    props: {
      fillType: 'solid',
      bg: '#ffffff14',
      radius: 20,
      borderColor: '#ffffff33',
      borderWidth: 1,
      shadow: 'lg',
      backdropBlur: 14,
      opacity: 100,
      hover: 'lift',
      link: '',
    },
    w: 320,
    h: 220,
  },
  {
    id: 'glow-button',
    label: 'Glow button',
    icon: '💫',
    description: 'Gradient button with a neon glow',
    type: 'button',
    props: {
      text: 'Launch',
      size: 16,
      weight: '700',
      font: 'sans',
      fillType: 'linear',
      bg: '#6366f1',
      bg2: '#a855f7',
      bgAngle: 120,
      color: '#ffffff',
      radius: 999,
      borderColor: '#a5b4fc',
      borderWidth: 0,
      glowColor: '#8b5cf6',
      glowSize: 22,
      hover: 'grow',
      link: '/',
    },
    w: 160,
    h: 50,
  },
]

export const paletteById: Record<string, PaletteItem> = Object.fromEntries(
  PALETTE.map((p) => [p.id, p]),
)

export function createFromPalette(item: PaletteItem, x: number, y: number): BuilderElement {
  return {
    id: uid(),
    type: item.type,
    name: item.label,
    frame: { x: Math.round(x), y: Math.round(y), w: item.w, h: item.h },
    props: { ...item.props },
  }
}

/* ---------- section templates (stamp editable primitives) ---------- */

function el(
  type: ElementType,
  name: string,
  frame: { x: number; y: number; w: number; h: number },
  props: ElementProps,
): BuilderElement {
  return { id: uid(), type, name, frame, props }
}

const boxProps = (over: ElementProps = {}): ElementProps => ({
  bg: '#ffffff',
  radius: 0,
  borderColor: '#e2e8f0',
  borderWidth: 0,
  shadow: 'none',
  opacity: 100,
  link: '',
  ...over,
})

export const TEMPLATES: SectionTemplate[] = [
  {
    id: 'hero2030',
    label: 'Aurora hero',
    icon: '🪐',
    description: 'Futuristic dark hero — glowing aurora, gradient title, glass buttons',
    height: 640,
    build: (w, y) => [
      el('box', 'Aurora background', { x: 0, y, w, h: 640 }, boxProps({
        fillType: 'linear', bg: '#020617', bg2: '#1e1b4b', bgAngle: 160,
      })),
      el('ellipse', 'Aurora glow', { x: w / 2 - 480, y: y + 40, w: 420, h: 420 }, {
        fillType: 'radial', bg: '#6366f1', bg2: '#02061700', borderColor: '#000000', borderWidth: 0,
        shadow: 'none', opacity: 70, blur: 40, loop: 'float', loopSpeed: 'slow', link: '',
      }),
      el('ellipse', 'Aurora glow 2', { x: w / 2 + 80, y: y + 180, w: 380, h: 380 }, {
        fillType: 'radial', bg: '#ec4899', bg2: '#02061700', borderColor: '#000000', borderWidth: 0,
        shadow: 'none', opacity: 55, blur: 40, loop: 'float', loopSpeed: 'slow', link: '',
      }),
      el('text', 'Hero badge', { x: w / 2 - 180, y: y + 120, w: 360, h: 28 }, text({
        text: 'WELCOME TO THE FUTURE', size: 13, weight: '700', color: '#a5b4fc',
        align: 'center', letterSpacing: 5, anim: 'fade', animDuration: 1200,
      })),
      el('text', 'Hero title', { x: w / 2 - 440, y: y + 170, w: 880, h: 160 }, text({
        text: 'Design beyond\ntomorrow', size: 64, weight: '800', align: 'center', lineHeight: 1.1,
        textFill: 'gradient', color: '#c7d2fe', color2: '#f0abfc', textAngle: 100,
        anim: 'rise', animEasing: 'spring',
      })),
      el('text', 'Hero subtitle', { x: w / 2 - 320, y: y + 360, w: 640, h: 60 }, text({
        text: 'Interfaces that move, glow and breathe — built by you, no code required.',
        size: 18, color: '#94a3b8', align: 'center', lineHeight: 1.6,
        anim: 'rise', animDelay: 150,
      })),
      el('button', 'Hero button', { x: w / 2 - 200, y: y + 470, w: 190, h: 56 }, {
        text: 'Get started', size: 16, weight: '700', font: 'sans',
        fillType: 'linear', bg: '#6366f1', bg2: '#a855f7', bgAngle: 120, color: '#ffffff',
        radius: 999, borderColor: '#a5b4fc', borderWidth: 0,
        glowColor: '#8b5cf6', glowSize: 24, hover: 'grow',
        anim: 'rise', animDelay: 300, link: '/',
      }),
      el('button', 'Hero ghost button', { x: w / 2 + 10, y: y + 470, w: 190, h: 56 }, {
        text: 'Watch demo', size: 16, weight: '600', font: 'sans',
        fillType: 'solid', bg: '#ffffff12', color: '#e2e8f0',
        radius: 999, borderColor: '#ffffff2e', borderWidth: 1, backdropBlur: 12,
        hover: 'lift', anim: 'rise', animDelay: 400, link: '/',
      }),
    ],
  },
  {
    id: 'glass-features',
    label: 'Glass features',
    icon: '🧊',
    description: 'Gradient section with three frosted-glass cards',
    height: 480,
    build: (w, y) => {
      const cardW = 340
      const gap = (w - 3 * cardW - 160) / 2
      const xs = [80, 80 + cardW + gap, 80 + 2 * (cardW + gap)]
      const icons = ['🛰️', '🧠', '⚡']
      const titles = ['Autonomous', 'Intelligent', 'Instant']
      const out = [
        el('box', 'Section background', { x: 0, y, w, h: 480 }, boxProps({
          fillType: 'linear', bg: '#0f172a', bg2: '#312e81', bgAngle: 135,
        })),
        el('text', 'Section title', { x: w / 2 - 300, y: y + 40, w: 600, h: 56 }, text({
          text: 'Built for 2030', size: 38, weight: '800', color: '#ffffff', align: 'center', anim: 'rise',
        })),
      ]
      xs.forEach((x, i) => {
        out.push(
          el('box', `Glass card ${i + 1}`, { x, y: y + 140, w: cardW, h: 290 }, {
            fillType: 'solid', bg: '#ffffff10', radius: 20, borderColor: '#ffffff22',
            borderWidth: 1, shadow: 'lg', backdropBlur: 14, opacity: 100,
            hover: 'lift', anim: 'rise', animDelay: i * 150, link: '',
          }),
          el('text', 'Card icon', { x: x + 28, y: y + 170, w: 60, h: 56 }, text({
            text: icons[i], size: 40, loop: 'float', loopSpeed: 'slow', anim: 'rise', animDelay: i * 150,
          })),
          el('text', 'Card title', { x: x + 28, y: y + 240, w: cardW - 56, h: 32 }, text({
            text: titles[i], size: 21, weight: '700', color: '#ffffff', anim: 'rise', animDelay: i * 150 + 80,
          })),
          el('text', 'Card text', { x: x + 28, y: y + 280, w: cardW - 56, h: 120 }, text({
            text: 'Describe this future-ready feature. Click to edit the copy.',
            size: 15, color: '#c7d2fe', lineHeight: 1.6, anim: 'rise', animDelay: i * 150 + 160,
          })),
        )
      })
      return out
    },
  },
  {
    id: 'navbar',
    label: 'Navbar',
    icon: '🧭',
    description: 'Top bar with brand, links and a button — all editable pieces',
    height: 72,
    build: (w, y) => [
      el('box', 'Navbar background', { x: 0, y, w, h: 72 }, boxProps({ borderWidth: 1 })),
      el('text', 'Brand', { x: 32, y: y + 20, w: 220, h: 32 }, text({ text: 'My Website', size: 22, weight: '800' })),
      el('text', 'Nav link', { x: w - 460, y: y + 24, w: 80, h: 24 }, text({ text: 'Home', size: 15, weight: '500', align: 'center', link: '/' })),
      el('text', 'Nav link', { x: w - 370, y: y + 24, w: 80, h: 24 }, text({ text: 'About', size: 15, weight: '500', align: 'center', link: '/about' })),
      el('text', 'Nav link', { x: w - 280, y: y + 24, w: 80, h: 24 }, text({ text: 'Contact', size: 15, weight: '500', align: 'center', link: '/contact' })),
      el('button', 'Nav button', { x: w - 170, y: y + 14, w: 130, h: 44 }, {
        text: 'Sign up', size: 15, weight: '600', font: 'sans', bg: '#6366f1', color: '#ffffff',
        radius: 8, borderColor: '#6366f1', borderWidth: 0, link: '/',
      }),
    ],
  },
  {
    id: 'hero',
    label: 'Hero',
    icon: '🌄',
    description: 'Big headline section with a call-to-action',
    height: 520,
    build: (w, y) => [
      el('box', 'Hero background', { x: 0, y, w, h: 520 }, boxProps({ bg: '#0f172a' })),
      el('ellipse', 'Decoration', { x: w - 380, y: y + 60, w: 300, h: 300 }, { bg: '#1e293b', borderColor: '#334155', borderWidth: 0, shadow: 'none', opacity: 100, link: '' }),
      el('text', 'Hero title', { x: w / 2 - 420, y: y + 140, w: 840, h: 130 }, text({ text: 'Build something amazing', size: 56, weight: '800', color: '#ffffff', align: 'center', lineHeight: 1.1 })),
      el('text', 'Hero subtitle', { x: w / 2 - 320, y: y + 280, w: 640, h: 60 }, text({ text: 'A beautiful headline section to welcome your visitors.', size: 19, color: '#cbd5e1', align: 'center', lineHeight: 1.5 })),
      el('button', 'Hero button', { x: w / 2 - 90, y: y + 380, w: 180, h: 56 }, {
        text: 'Get started', size: 17, weight: '600', font: 'sans', bg: '#6366f1', color: '#ffffff',
        radius: 10, borderColor: '#6366f1', borderWidth: 0, link: '/',
      }),
    ],
  },
  {
    id: 'features',
    label: 'Features',
    icon: '✨',
    description: 'Three feature cards with icon, title and text',
    height: 460,
    build: (w, y) => {
      const cardW = 340
      const gap = (w - 3 * cardW - 160) / 2
      const xs = [80, 80 + cardW + gap, 80 + 2 * (cardW + gap)]
      const icons = ['⚡', '🎨', '🔒']
      const titles = ['Fast', 'Beautiful', 'Secure']
      const out = [
        el('text', 'Section title', { x: w / 2 - 300, y: y + 36, w: 600, h: 56 }, text({ text: 'Why choose us', size: 38, weight: '800', align: 'center' })),
      ]
      xs.forEach((x, i) => {
        out.push(
          el('box', `Feature card ${i + 1}`, { x, y: y + 130, w: cardW, h: 280 }, boxProps({ bg: '#f8fafc', radius: 16, borderWidth: 1, shadow: 'sm' })),
          el('text', 'Feature icon', { x: x + 28, y: y + 160, w: 60, h: 56 }, text({ text: icons[i], size: 40 })),
          el('text', 'Feature title', { x: x + 28, y: y + 230, w: cardW - 56, h: 32 }, text({ text: titles[i], size: 21, weight: '700' })),
          el('text', 'Feature text', { x: x + 28, y: y + 270, w: cardW - 56, h: 110 }, text({ text: 'Describe this feature in a sentence or two. Click to edit.', size: 15, color: '#64748b', lineHeight: 1.6 })),
        )
      })
      return out
    },
  },
  {
    id: 'gallery',
    label: 'Gallery',
    icon: '🏞️',
    description: 'Row of three images',
    height: 330,
    build: (w, y) => {
      const imgW = 360
      const gap = (w - 3 * imgW - 160) / 2
      return [0, 1, 2].map((i) =>
        el('image', `Gallery image ${i + 1}`, { x: 80 + i * (imgW + gap), y: y + 36, w: imgW, h: 250 }, {
          src: PLACEHOLDER_IMG, alt: 'Gallery image', fit: 'cover', radius: 14, opacity: 100, link: '',
        }),
      )
    },
  },
  {
    id: 'cta',
    label: 'Call to action',
    icon: '📣',
    description: 'Banner with headline and button',
    height: 240,
    build: (w, y) => [
      el('box', 'CTA background', { x: 0, y, w, h: 240 }, boxProps({ bg: '#6366f1' })),
      el('text', 'CTA title', { x: 80, y: y + 70, w: 620, h: 60 }, text({ text: 'Ready to get started?', size: 36, weight: '800', color: '#ffffff' })),
      el('text', 'CTA subtitle', { x: 80, y: y + 135, w: 560, h: 32 }, text({ text: 'Join thousands of happy users today.', size: 17, color: '#e0e7ff' })),
      el('button', 'CTA button', { x: w - 280, y: y + 92, w: 200, h: 56 }, {
        text: 'Get started', size: 17, weight: '700', font: 'sans', bg: '#ffffff', color: '#4338ca',
        radius: 10, borderColor: '#ffffff', borderWidth: 0, link: '/',
      }),
    ],
  },
  {
    id: 'contact',
    label: 'Contact',
    icon: '✉️',
    description: 'Contact details section',
    height: 300,
    build: (w, y) => [
      el('box', 'Contact background', { x: 0, y, w, h: 300 }, boxProps({ bg: '#f8fafc' })),
      el('text', 'Contact title', { x: 80, y: y + 48, w: 500, h: 52 }, text({ text: 'Get in touch', size: 34, weight: '800' })),
      el('text', 'Contact text', { x: 80, y: y + 116, w: 460, h: 90 }, text({ text: 'We would love to hear from you.\nReach out any time.', size: 16, color: '#64748b', lineHeight: 1.7 })),
      el('text', 'Email', { x: w - 480, y: y + 80, w: 400, h: 28 }, text({ text: '📧 hello@example.com', size: 17, weight: '600', link: 'mailto:hello@example.com' })),
      el('text', 'Phone', { x: w - 480, y: y + 124, w: 400, h: 28 }, text({ text: '📞 +1 (555) 123-4567', size: 17, weight: '600' })),
      el('text', 'Address', { x: w - 480, y: y + 168, w: 400, h: 28 }, text({ text: '📍 123 Main Street, Anywhere', size: 17, weight: '600' })),
    ],
  },
  {
    id: 'footer',
    label: 'Footer',
    icon: '🦶',
    description: 'Bottom bar with links and copyright',
    height: 160,
    build: (w, y) => [
      el('box', 'Footer background', { x: 0, y, w, h: 160 }, boxProps({ bg: '#0f172a' })),
      el('text', 'Footer brand', { x: 80, y: y + 40, w: 300, h: 32 }, text({ text: 'My Website', size: 20, weight: '800', color: '#ffffff' })),
      el('text', 'Footer copyright', { x: 80, y: y + 84, w: 400, h: 24 }, text({ text: '© 2026 My Website. All rights reserved.', size: 13, color: '#94a3b8' })),
      el('text', 'Footer link', { x: w - 420, y: y + 48, w: 100, h: 24 }, text({ text: 'Privacy', size: 14, color: '#cbd5e1', link: '/' })),
      el('text', 'Footer link', { x: w - 300, y: y + 48, w: 100, h: 24 }, text({ text: 'Terms', size: 14, color: '#cbd5e1', link: '/' })),
      el('text', 'Footer link', { x: w - 180, y: y + 48, w: 100, h: 24 }, text({ text: 'Contact', size: 14, color: '#cbd5e1', link: '/contact' })),
    ],
  },
]

export const templateById: Record<string, SectionTemplate> = Object.fromEntries(
  TEMPLATES.map((t) => [t.id, t]),
)

/* ---------- misc ---------- */

export function youtubeEmbed(url: string): string {
  const m =
    url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/) ?? null
  return m ? `https://www.youtube.com/embed/${m[1]}` : url
}
