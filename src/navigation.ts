import type { Board } from './camera'
import { projects } from './content'
import type { Project } from './content'

const paths: Record<Board, string> = {
  projects: '/projects',
  testimonials: '/testimonials',
  cv: '/cv',
}

export type Route = Board | Project | 'room' | 'not-found'

export function pathForHome(base = import.meta.env.BASE_URL): string {
  return base
}

export function routeFromPath(path: string, base = import.meta.env.BASE_URL): Route {
  const prefix = base === '/' ? '' : base.replace(/\/$/, '')
  if (prefix && path !== prefix && !path.startsWith(`${prefix}/`)) return 'not-found'
  path = path.slice(prefix.length).replace(/\/+$/, '') || '/'
  if (path === '/') return 'room'
  const project = path.match(/^\/projects\/([^/]+)$/)?.[1]
  if (project && Object.hasOwn(projects, project)) return project as Project
  return (Object.entries(paths).find(([, value]) => value === path)?.[0] as Board | undefined) ?? 'not-found'
}

export function pathForBoard(board: Board, base = import.meta.env.BASE_URL): string {
  return `${base.replace(/\/$/, '')}${paths[board]}`
}

export function pathForProject(project: Project, base = import.meta.env.BASE_URL): string {
  return `${base.replace(/\/$/, '')}/projects/${project}`
}

export function projectFromRoute(route: Route): Project | null {
  return Object.hasOwn(projects, route) ? route as Project : null
}

export function boardFromRoute(route: Route): Board | null {
  if (projectFromRoute(route)) return 'projects'
  return route === 'projects' || route === 'testimonials' || route === 'cv' ? route : null
}

export function storedCenter(state: unknown): number | undefined {
  if (typeof state !== 'object' || state === null || !('roomCenter' in state)) return undefined
  const value = state.roomCenter
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}
