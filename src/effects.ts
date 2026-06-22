import type { CSSProperties } from 'react'
import type { ElementProps, Page } from './types'

/**
 * The effects engine: entrance animations, looping animations, hover effects,
 * rotation, blur, glow, gradient fills and glass (backdrop blur).
 *
 * Everything here is shared by the editor canvas, the preview modal AND the
 * exported code generator, so an effect always looks the same in all three.
 */

const s = (p: ElementProps, k: string) => String(p[k] ?? '')
const n = (p: ElementProps, k: string) => Number(p[k] ?? 0)

export const EASINGS: Record<string, string> = {
  'ease-out': 'ease-out',
  ease: 'ease',
  'ease-in-out': 'ease-in-out',
  linear: 'linear',
  spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
}

/** Base duration (seconds) of each looping animation at "normal" speed. */
const LOOP_BASE: Record<string, number> = { float: 3, pulse: 2.4, spin: 6, sway: 2.8 }
const LOOP_SPEED: Record<string, number> = { slow: 2, normal: 1, fast: 0.5 }

/** Style for the entrance animation wrapper, or null when there is none. */
export function entranceStyle(p: ElementProps): CSSProperties | null {
  const anim = s(p, 'anim')
  if (!anim || anim === 'none') return null
  const duration = n(p, 'animDuration') || 800
  const delay = n(p, 'animDelay') || 0
  const easing = EASINGS[s(p, 'animEasing')] ?? 'ease-out'
  // 'backwards' (not 'both') so the finished animation stops applying styles
  // and hover transforms on the same node keep working.
  return { animation: `sf-anim-${anim} ${duration}ms ${easing} ${delay}ms backwards` }
}

/** Style for the looping animation wrapper, or null when there is none. */
export function loopStyle(p: ElementProps): CSSProperties | null {
  const loop = s(p, 'loop')
  const base = LOOP_BASE[loop]
  if (!base) return null
  const speed = LOOP_SPEED[s(p, 'loopSpeed')] ?? 1
  const easing = loop === 'spin' ? 'linear' : 'ease-in-out'
  return { animation: `sf-loop-${loop} ${base * speed}s ${easing} infinite` }
}

/** Rotation, blur, glow and opacity — static effects on the innermost wrapper. */
export function staticEffectStyle(p: ElementProps): CSSProperties | null {
  const out: CSSProperties = {}
  const filters: string[] = []
  const blur = n(p, 'blur')
  const glow = n(p, 'glowSize')
  if (blur > 0) filters.push(`blur(${blur}px)`)
  if (glow > 0) filters.push(`drop-shadow(0 0 ${glow}px ${s(p, 'glowColor') || '#818cf8'})`)
  if (filters.length) out.filter = filters.join(' ')
  const rotate = n(p, 'rotate')
  if (rotate) out.transform = `rotate(${rotate}deg)`
  const opacity = p.opacity === undefined || p.opacity === '' ? 100 : Number(p.opacity)
  if (opacity < 100) out.opacity = opacity / 100
  return Object.keys(out).length ? out : null
}

/** CSS class implementing the hover effect ('' when none). */
export function hoverClass(p: ElementProps): string {
  const hover = s(p, 'hover')
  return hover && hover !== 'none' ? `sf-hover-${hover}` : ''
}

/** Solid color or gradient background for boxes, ellipses and buttons. */
export function fillBackground(p: ElementProps): string {
  const bg = s(p, 'bg')
  const bg2 = s(p, 'bg2')
  const angle = p.bgAngle === undefined || p.bgAngle === '' ? 135 : Number(p.bgAngle)
  const kind = s(p, 'fillType')
  if (kind === 'linear' && bg2) return `linear-gradient(${angle}deg, ${bg}, ${bg2})`
  if (kind === 'radial' && bg2) return `radial-gradient(circle, ${bg}, ${bg2})`
  return bg
}

/** Extra styles for gradient text (background-clip: text). */
export function textFillStyle(p: ElementProps): CSSProperties {
  if (s(p, 'textFill') !== 'gradient') return {}
  const angle = p.textAngle === undefined || p.textAngle === '' ? 90 : Number(p.textAngle)
  const from = s(p, 'color') || '#818cf8'
  const to = s(p, 'color2') || '#ec4899'
  return {
    backgroundImage: `linear-gradient(${angle}deg, ${from}, ${to})`,
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
  }
}

/** Frosted-glass backdrop blur (boxes, ellipses, buttons). */
export function glassStyle(p: ElementProps): CSSProperties {
  const blur = n(p, 'backdropBlur')
  if (blur <= 0) return {}
  return { backdropFilter: `blur(${blur}px)`, WebkitBackdropFilter: `blur(${blur}px)` }
}

/** Page background — solid color or gradient. */
export function pageBackground(pg: Page): string {
  if (pg.bg2 && pg.bgType === 'linear') {
    return `linear-gradient(${pg.bgAngle ?? 160}deg, ${pg.bg}, ${pg.bg2})`
  }
  if (pg.bg2 && pg.bgType === 'radial') {
    return `radial-gradient(circle at 50% 0%, ${pg.bg}, ${pg.bg2})`
  }
  return pg.bg
}

/**
 * Keyframes + hover classes. Injected as a <style> tag in the builder and
 * appended to styles.css in exported projects.
 */
export const EFFECTS_CSS = `/* SiteForge effects: entrance + looping animations and hover states */
@keyframes sf-anim-fade { from { opacity: 0 } }
@keyframes sf-anim-rise { from { opacity: 0; transform: translateY(48px) } }
@keyframes sf-anim-drop { from { opacity: 0; transform: translateY(-48px) } }
@keyframes sf-anim-slide-left { from { opacity: 0; transform: translateX(64px) } }
@keyframes sf-anim-slide-right { from { opacity: 0; transform: translateX(-64px) } }
@keyframes sf-anim-zoom { from { opacity: 0; transform: scale(0.5) } }
@keyframes sf-anim-blur-in { from { opacity: 0; filter: blur(16px) } }
@keyframes sf-anim-flip { from { opacity: 0; transform: perspective(900px) rotateY(65deg) } }

@keyframes sf-loop-float { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-14px) } }
@keyframes sf-loop-pulse { 0%, 100% { transform: scale(1) } 50% { transform: scale(1.06) } }
@keyframes sf-loop-spin { to { transform: rotate(360deg) } }
@keyframes sf-loop-sway { 0%, 100% { transform: rotate(-3deg) } 50% { transform: rotate(3deg) } }

.sf-hover-lift, .sf-hover-grow, .sf-hover-shrink, .sf-hover-tilt { transition: transform 0.25s ease }
.sf-hover-glow { transition: filter 0.25s ease }
.sf-hover-lift:hover { transform: translateY(-8px) }
.sf-hover-grow:hover { transform: scale(1.06) }
.sf-hover-shrink:hover { transform: scale(0.94) }
.sf-hover-tilt:hover { transform: rotate(2deg) scale(1.04) }
.sf-hover-glow:hover { filter: brightness(1.2) drop-shadow(0 0 14px rgba(129, 140, 248, 0.85)) }

@media (prefers-reduced-motion: reduce) {
  [class*="sf-hover-"], [style*="sf-anim-"], [style*="sf-loop-"] { animation: none !important; transition: none !important }
}
`
