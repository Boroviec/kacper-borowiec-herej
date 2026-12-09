import { describe, expect, it } from 'vitest'
import { BOARDS, DRAG_THRESHOLD, ROOM, boardCamera, clampCamera, isDrag, roomCamera, roomCenter } from './camera'
import { cameraDuration, interpolateCamera } from './cameraMotion'
import { pathForBoard, pathForHome, pathForProject, routeFromPath, storedCenter } from './navigation'

describe('camera', () => {
  const viewports = [
    { width: 375, height: 667 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1024, height: 768 },
    { width: 1440, height: 900 },
    { width: 1920, height: 1080 },
    { width: 2440, height: 1440 },
    { width: 844, height: 375 },
  ]

  it('keeps the room within the viewport while panning and after resizing', () => {
    for (const viewport of viewports) {
      const initial = roomCamera(viewport)
      for (const x of [-10000, 10000]) {
        const camera = clampCamera({ ...initial, x }, viewport)
        expect(camera.x).toBeLessThanOrEqual(0)
        expect(camera.x + ROOM.width * camera.scale).toBeGreaterThanOrEqual(viewport.width)
        expect(camera.y).toBeLessThanOrEqual(0)
        expect(camera.y + ROOM.height * camera.scale).toBeGreaterThanOrEqual(viewport.height)
        const restored = roomCamera({ width: 320, height: 700 }, roomCenter(camera, viewport))
        expect(restored.x + ROOM.width * restored.scale).toBeGreaterThanOrEqual(320)
      }
    }
  })

  it('frames each board within the viewport', () => {
    for (const viewport of viewports) {
      for (const board of Object.keys(BOARDS) as (keyof typeof BOARDS)[]) {
        const camera = boardCamera(viewport, board)
        const target = BOARDS[board]
        expect(camera.x + target.x * camera.scale).toBeGreaterThanOrEqual(0)
        expect(camera.x + (target.x + target.width) * camera.scale).toBeLessThanOrEqual(viewport.width)
        expect(camera.y + target.y * camera.scale).toBeGreaterThanOrEqual(0)
        expect(camera.y + (target.y + target.height) * camera.scale).toBeLessThanOrEqual(viewport.height)
      }
    }
  })

  it('gives the desktop testimonial board more room while retaining its frame', () => {
    const viewport = { width: 1440, height: 900 }
    const testimonial = boardCamera(viewport, 'testimonials')
    const projects = boardCamera(viewport, 'projects')
    expect(testimonial.scale).toBeGreaterThan(projects.scale)
    expect(BOARDS.testimonials.width * testimonial.scale).toBeGreaterThan(600)
    expect(BOARDS.testimonials.height * testimonial.scale).toBeLessThan(viewport.height)
  })

  it('keeps board labels vertically visible in a short, wide room viewport', () => {
    const viewport = { width: 700, height: 135 }
    const camera = roomCamera(viewport)
    const board = BOARDS.projects
    expect(camera.y + board.y * camera.scale).toBeGreaterThanOrEqual(0)
    expect(camera.y + (board.y + board.height) * camera.scale).toBeLessThanOrEqual(viewport.height)
  })

  it('frames the room lower to reveal more of the floor', () => {
    const viewport = { width: 1440, height: 900 }
    const camera = roomCamera(viewport)
    const boardCenter = BOARDS.projects.y + BOARDS.projects.height / 2
    expect(camera.y + boardCenter * camera.scale).toBeLessThan(viewport.height / 2)
    expect(camera.y + ROOM.height * camera.scale - viewport.height).toBeLessThan(10)
  })

  it('initially frames all three illustrated boards on a portrait viewport', () => {
    for (const viewport of [{ width: 320, height: 600 }, { width: 390, height: 604 }]) {
      const camera = roomCamera(viewport)
      expect(camera.x + BOARDS.projects.x * camera.scale).toBeGreaterThanOrEqual(-1)
      expect(camera.x + (BOARDS.cv.x + BOARDS.cv.width) * camera.scale).toBeLessThanOrEqual(viewport.width + 1)
    }
  })

  it('centers the boards on a tall viewport where the room fills the height', () => {
    const viewport = { width: 390, height: 844 }
    const camera = roomCamera(viewport)
    const left = camera.x + BOARDS.projects.x * camera.scale
    const right = camera.x + (BOARDS.cv.x + BOARDS.cv.width) * camera.scale
    expect(Math.abs(left - (viewport.width - right))).toBeLessThan(1)
    expect(left).toBeGreaterThan(-8)
  })

  it('keeps focused-board panning within room boundaries on mobile', () => {
    const viewport = { width: 390, height: 604 }
    for (const board of ['projects', 'testimonials', 'cv'] as const) {
      const camera = boardCamera(viewport, board)
      for (const x of [-10000, 10000]) {
        const panned = clampCamera({ ...camera, x }, viewport)
        expect(panned.x).toBeLessThanOrEqual(0)
        expect(panned.x + ROOM.width * panned.scale).toBeGreaterThanOrEqual(viewport.width)
      }
    }
  })

  it('distinguishes a tap from a drag', () => {
    expect(isDrag(0, 0, DRAG_THRESHOLD, 0)).toBe(false)
    expect(isDrag(0, 0, DRAG_THRESHOLD + 1, 0)).toBe(true)
    expect(isDrag(0, 0, 6, 6)).toBe(true)
  })

  it('zooms between cameras around a pinned point at an even pace', () => {
    for (const viewport of viewports) {
      const from = roomCamera(viewport)
      const to = boardCamera(viewport, 'cv')
      expect(interpolateCamera(from, to, 0)).toEqual(from)
      expect(interpolateCamera(from, to, 1)).toEqual(to)
      const middle = interpolateCamera(from, to, .5)
      expect(middle.scale).toBeCloseTo(Math.sqrt(from.scale * to.scale))
      const clamped = clampCamera(middle, viewport)
      expect(middle.x).toBeCloseTo(clamped.x)
      expect(middle.y).toBeCloseTo(clamped.y)
      if (from.scale !== to.scale) {
        const pinned = (from.x - to.x) / (to.scale - from.scale)
        expect(middle.x + middle.scale * pinned).toBeCloseTo(from.x + from.scale * pinned)
      }
      expect(cameraDuration(to, from, viewport)).toBeLessThan(cameraDuration(from, to, viewport))
    }
  })
})

describe('navigation', () => {
  it('maps supported board paths and rejects unknown paths', () => {
    expect(routeFromPath('/')).toBe('room')
    for (const board of Object.keys(BOARDS) as (keyof typeof BOARDS)[]) {
      expect(routeFromPath(pathForBoard(board))).toBe(board)
    }
    for (const project of ['falk', 'mydarize', 'rossmann', 'zone', 'time-reporting'] as const) {
      expect(routeFromPath(pathForProject(project))).toBe(project)
    }
    expect(routeFromPath('/unknown')).toBe('not-found')
  })

  it('uses only finite stored camera positions', () => {
    expect(storedCenter({ roomCenter: 900 })).toBe(900)
    expect(storedCenter({ roomCenter: Infinity })).toBeUndefined()
    expect(storedCenter(null)).toBeUndefined()
  })

  it('handles GitHub Pages base paths and direct links with trailing slashes', () => {
    const base = '/kacper-borowiec-herej/'
    expect(pathForHome(base)).toBe(base)
    expect(pathForBoard('projects', base)).toBe('/kacper-borowiec-herej/projects')
    expect(pathForProject('mydarize', base)).toBe('/kacper-borowiec-herej/projects/mydarize')
    expect(routeFromPath(base, base)).toBe('room')
    expect(routeFromPath('/kacper-borowiec-herej/projects/mydarize/', base)).toBe('mydarize')
    expect(routeFromPath('/kacper-borowiec-herej-other/projects', base)).toBe('not-found')
  })

})
