export type ElementType =
  | 'text'
  | 'button'
  | 'image'
  | 'box'
  | 'ellipse'
  | 'video'
  | 'list'
  | 'divider'

export type PropValue = string | number
export type ElementProps = Record<string, PropValue>

/** Position & size on the freeform canvas, in canvas pixels. */
export interface Frame {
  x: number
  y: number
  w: number
  h: number
}

export interface BuilderElement {
  id: string
  type: ElementType
  /** Display name shown in the UI (e.g. "Nav link"). */
  name: string
  frame: Frame
  props: ElementProps
}

export interface Page {
  id: string
  name: string
  /** Route path, e.g. "/" or "/about" */
  path: string
  /** Design width of the canvas (px). */
  width: number
  /** Canvas height (px) — grows as you place elements lower. */
  height: number
  /** Page background color. */
  bg: string
  /** Background fill style: solid (default), linear or radial gradient. */
  bgType?: 'solid' | 'linear' | 'radial'
  /** Second gradient color (when bgType is a gradient). */
  bg2?: string
  /** Gradient angle in degrees (linear gradients). */
  bgAngle?: number
  /** Paint order = array order (later items render on top). */
  elements: BuilderElement[]
}

export interface Project {
  name: string
  pages: Page[]
}

export type Device = 'desktop' | 'tablet' | 'mobile'

export type FieldKind =
  | 'text'
  | 'textarea'
  | 'color'
  | 'number'
  | 'select'
  | 'image'
  | 'link'

export interface FieldDef {
  key: string
  label: string
  kind: FieldKind
  options?: { value: string; label: string }[]
  min?: number
  max?: number
  step?: number
  placeholder?: string
  /** Value shown (and used by renderers) when the prop is unset. */
  def?: PropValue
}

/** A draggable entry in the palette: an element type with preset props & size. */
export interface PaletteItem {
  id: string
  label: string
  icon: string
  description: string
  type: ElementType
  props: ElementProps
  w: number
  h: number
}

/** A section template: stamps a group of editable primitives onto the canvas. */
export interface SectionTemplate {
  id: string
  label: string
  icon: string
  description: string
  /** Vertical space the section occupies. */
  height: number
  /** Build the elements for a canvas of the given width, offset by `y`. */
  build: (width: number, y: number) => BuilderElement[]
}

export type DragPayload =
  | { kind: 'palette'; paletteId: string }
  | { kind: 'template'; templateId: string }
