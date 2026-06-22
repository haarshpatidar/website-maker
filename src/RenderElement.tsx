import type { CSSProperties, ReactNode } from 'react'
import type { BuilderElement, ElementProps } from './types'
import { FONT_STACKS, textStyle, youtubeEmbed } from './componentDefs'
import {
  entranceStyle,
  fillBackground,
  glassStyle,
  hoverClass,
  loopStyle,
  staticEffectStyle,
  textFillStyle,
} from './effects'

const SHADOWS: Record<string, string> = {
  none: 'none',
  sm: '0 4px 14px rgba(15, 23, 42, 0.12)',
  lg: '0 16px 40px rgba(15, 23, 42, 0.22)',
}

const full: CSSProperties = { width: '100%', height: '100%' }

/**
 * Wraps the content in up to three effect layers (kept on separate nodes so
 * their transforms/animations never fight each other):
 *  1. entrance animation + hover class  2. looping animation  3. static
 *     effects (rotation, blur, glow, opacity)
 */
function wrapEffects(node: ReactNode, p: ElementProps, interactive: boolean): ReactNode {
  const stat = staticEffectStyle(p)
  if (stat) node = <div style={{ ...full, ...stat }}>{node}</div>
  const loop = loopStyle(p)
  if (loop) node = <div style={{ ...full, ...loop }}>{node}</div>
  const entrance = entranceStyle(p)
  const hover = interactive ? hoverClass(p) : ''
  if (entrance || hover) {
    node = (
      <div className={hover || undefined} style={{ ...full, ...(entrance ?? {}) }}>
        {node}
      </div>
    )
  }
  return node
}

/**
 * Renders the *content* of an element. The caller places it in an absolutely
 * positioned box (canvas, preview and exported code all share this contract).
 */
export function RenderElement({
  el,
  interactive = false,
}: {
  el: BuilderElement
  /** false on the editor canvas: video iframes don't swallow pointer events */
  interactive?: boolean
}) {
  return wrapEffects(<ElementContent el={el} interactive={interactive} />, el.props, interactive)
}

function ElementContent({ el, interactive }: { el: BuilderElement; interactive: boolean }) {
  const p = el.props
  const s = (k: string) => String(p[k] ?? '')
  const n = (k: string) => Number(p[k] ?? 0)

  switch (el.type) {
    case 'text':
      return (
        <div
          style={{
            ...full,
            ...textStyle(p),
            ...textFillStyle(p),
            whiteSpace: 'pre-wrap',
            overflow: 'visible',
          }}
        >
          {s('text')}
        </div>
      )

    case 'button':
      return (
        <div
          style={{
            ...full,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: fillBackground(p),
            color: s('color'),
            borderRadius: n('radius'),
            border: n('borderWidth') > 0 ? `${n('borderWidth')}px solid ${s('borderColor')}` : 'none',
            fontSize: n('size') || 16,
            fontWeight: Number(p.weight) || 600,
            fontFamily: FONT_STACKS[s('font')] ?? FONT_STACKS.sans,
            ...glassStyle(p),
          }}
        >
          {s('text')}
        </div>
      )

    case 'image':
      return (
        <img
          src={s('src')}
          alt={s('alt')}
          draggable={false}
          style={{
            ...full,
            objectFit: (s('fit') as CSSProperties['objectFit']) || 'cover',
            borderRadius: n('radius'),
            display: 'block',
          }}
        />
      )

    case 'box':
    case 'ellipse':
      return (
        <div
          style={{
            ...full,
            background: fillBackground(p),
            borderRadius: el.type === 'ellipse' ? '50%' : n('radius'),
            border: n('borderWidth') > 0 ? `${n('borderWidth')}px solid ${s('borderColor')}` : 'none',
            boxShadow: SHADOWS[s('shadow')] ?? 'none',
            ...glassStyle(p),
          }}
        />
      )

    case 'video':
      return (
        <iframe
          src={youtubeEmbed(s('url'))}
          title="video"
          allowFullScreen
          style={{
            ...full,
            border: 'none',
            borderRadius: n('radius'),
            pointerEvents: interactive ? 'auto' : 'none',
            display: 'block',
          }}
        />
      )

    case 'list': {
      const items = s('items').split('\n').filter((l) => l.trim())
      const style: CSSProperties = { ...textStyle(p), margin: 0, paddingLeft: '1.4em' }
      return p.ordered === 'yes' ? (
        <ol style={{ ...style, listStyleType: 'decimal' }}>
          {items.map((it, i) => <li key={i}>{it}</li>)}
        </ol>
      ) : (
        <ul style={{ ...style, listStyleType: 'disc' }}>
          {items.map((it, i) => <li key={i}>{it}</li>)}
        </ul>
      )
    }

    case 'divider': {
      const vertical = s('orientation') === 'v'
      return (
        <div style={{ ...full, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              background: s('color'),
              width: vertical ? n('thickness') : '100%',
              height: vertical ? '100%' : n('thickness'),
              borderRadius: 999,
            }}
          />
        </div>
      )
    }

    default:
      return null
  }
}
