import { useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'
import type { Camera, Viewport } from './camera'

export const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2

// Two cameras with different scales share one fixed screen point. Zooming
// around it in log space keeps the motion straight and its pace even.
export function interpolateCamera(from: Camera, to: Camera, t: number): Camera {
  if (t <= 0) return from
  if (t >= 1) return to
  const ratio = to.scale / from.scale
  if (Math.abs(ratio - 1) < 1e-6) {
    return { scale: to.scale, x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t }
  }
  const scale = from.scale * ratio ** t
  const fx = (from.x - to.x) / (to.scale - from.scale)
  const fy = (from.y - to.y) / (to.scale - from.scale)
  return {
    scale,
    x: from.x + (from.scale - scale) * fx,
    y: from.y + (from.scale - scale) * fy,
  }
}

export function cameraDuration(from: Camera, to: Camera, viewport: Viewport): number {
  const zoom = Math.abs(Math.log(to.scale / from.scale))
  const pan = Math.hypot(to.x - from.x, to.y - from.y) / Math.max(1, viewport.width)
  const base = 420 + 520 * Math.min(1, zoom / 1.4 + pan * 0.6)
  return Math.round(to.scale < from.scale ? base * 0.85 : base)
}

const supportsZoom = () => typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('zoom', '1')
const reducedMotion = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Layout zoom paints text at its displayed size; the transform is a fallback.
function applyCamera(element: HTMLElement, camera: Camera) {
  if (supportsZoom()) {
    element.style.zoom = String(camera.scale)
    element.style.transform = `translate(${camera.x / camera.scale}px, ${camera.y / camera.scale}px)`
  } else {
    element.style.transform = `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${camera.scale})`
  }
}

export function useCameraMotion(
  scene: RefObject<HTMLElement | null>,
  target: Camera,
  viewport: Viewport,
  instant: boolean,
  onMovingChange?: (moving: boolean) => void,
) {
  const shown = useRef<Camera | null>(null)
  const movingChange = useRef(onMovingChange)
  movingChange.current = onMovingChange
  const lastViewport = useRef(viewport)
  const frame = useRef(0)

  useLayoutEffect(() => {
    const element = scene.current
    if (!element) return
    const from = shown.current
    const resized = lastViewport.current.width !== viewport.width || lastViewport.current.height !== viewport.height
    lastViewport.current = viewport
    cancelAnimationFrame(frame.current)
    const settled = from && from.x === target.x && from.y === target.y && from.scale === target.scale
    if (!from || settled || instant || resized || reducedMotion()) {
      shown.current = target
      element.style.setProperty('--camera-duration', '0ms')
      applyCamera(element, target)
      movingChange.current?.(false)
      return
    }
    const duration = cameraDuration(from, target, viewport)
    const start = performance.now()
    element.style.setProperty('--camera-duration', `${duration}ms`)
    applyCamera(element, from)
    movingChange.current?.(true)
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const camera = interpolateCamera(from, target, easeInOutSine(t))
      shown.current = camera
      applyCamera(element, camera)
      if (t < 1) frame.current = requestAnimationFrame(step)
      else movingChange.current?.(false)
    }
    frame.current = requestAnimationFrame(step)
  }, [scene, target.x, target.y, target.scale, viewport, instant])

  useLayoutEffect(() => () => cancelAnimationFrame(frame.current), [])
}
