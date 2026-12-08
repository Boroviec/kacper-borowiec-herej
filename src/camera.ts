export const ROOM = { width: 1448, height: 1015 }

export const BOARDS = {
  projects: { x: 500, y: 422, width: 129, height: 177 },
  testimonials: { x: 670, y: 425, width: 129, height: 178 },
  cv: { x: 842, y: 426, width: 127, height: 179 },
} as const

export type Board = keyof typeof BOARDS
export type Viewport = { width: number; height: number }
export type Camera = { x: number; y: number; scale: number }

export const INITIAL_CENTER = (BOARDS.projects.x + BOARDS.cv.x + BOARDS.cv.width) / 2
export const DRAG_THRESHOLD = 8

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

export function roomScale(viewport: Viewport): number {
  const boardSpan = BOARDS.cv.x + BOARDS.cv.width - BOARDS.projects.x
  const portraitScale = viewport.width < viewport.height ? viewport.width / (boardSpan + 70) : 0
  return Math.max(viewport.width / ROOM.width, viewport.height / ROOM.height, portraitScale)
}

export function clampCamera(camera: Camera, viewport: Viewport): Camera {
  const width = ROOM.width * camera.scale
  const height = ROOM.height * camera.scale
  return {
    scale: camera.scale,
    x: clamp(camera.x, Math.min(0, viewport.width - width), 0),
    y: clamp(camera.y, Math.min(0, viewport.height - height), 0),
  }
}

export function roomCamera(viewport: Viewport, center = INITIAL_CENTER): Camera {
  const scale = roomScale(viewport)
  return clampCamera({
    scale,
    x: viewport.width / 2 - center * scale,
    y: viewport.height / 2 - (BOARDS.projects.y + BOARDS.projects.height / 2) * scale,
  }, viewport)
}

export function roomCenter(camera: Camera, viewport: Viewport): number {
  return (viewport.width / 2 - camera.x) / camera.scale
}

export function boardCamera(viewport: Viewport, board: Board): Camera {
  const target = BOARDS[board]
  const scale = Math.max(
    roomScale(viewport),
    Math.min(viewport.width / (target.width * 1.1), viewport.height / (target.height * 1.4)),
  )
  return clampCamera({
    scale,
    x: viewport.width / 2 - (target.x + target.width / 2) * scale,
    y: viewport.height / 2 + viewport.height * 0.06 - (target.y + target.height / 2) * scale,
  }, viewport)
}

export function isDrag(startX: number, startY: number, x: number, y: number): boolean {
  return Math.hypot(x - startX, y - startY) > DRAG_THRESHOLD
}
