import type { Board } from './camera'

const ROOM_BASE: string = import.meta.env.VITE_ROOM_BASE

export type RoomBoard = Extract<Board, 'testimonials'>

const paths: Record<RoomBoard, string> = {
  testimonials: '/testimonials',
}

export type Route = RoomBoard | 'room' | 'not-found'

export function pathForHome(base = ROOM_BASE): string {
  return base
}

export function routeFromPath(path: string, base = ROOM_BASE): Route {
  const prefix = base === '/' ? '' : base.replace(/\/$/, '')
  if (prefix && path !== prefix && !path.startsWith(`${prefix}/`)) return 'not-found'
  path = path.slice(prefix.length).replace(/\/+$/, '') || '/'
  if (path === '/') return 'room'
  return (Object.entries(paths).find(([, value]) => value === path)?.[0] as RoomBoard | undefined) ?? 'not-found'
}

export function pathForBoard(board: RoomBoard, base = ROOM_BASE): string {
  return `${base.replace(/\/$/, '')}${paths[board]}`
}

export function boardFromRoute(route: Route): RoomBoard | null {
  return route === 'testimonials' ? route : null
}

export function storedCenter(state: unknown): number | undefined {
  if (typeof state !== 'object' || state === null || !('roomCenter' in state)) return undefined
  const value = state.roomCenter
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}
