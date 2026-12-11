// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Portfolio, pageFromPath } from './Portfolio'
import type { Post } from './data'

const post: Post = { slug: 'first', title: 'First post', date: '2026-12-09', summary: 'Summary', paragraphs: ['Body'] }

describe('portfolio', () => {
  let container: HTMLDivElement
  let root: Root

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  })

  const render = (path: string, posts: Post[] = []) => act(() => root.render(<Portfolio path={path} posts={posts} />))
  const link = (name: string) => Array.from(container.querySelectorAll('a')).find((a) => a.textContent?.includes(name))

  it('shows positioning, CV download and links to projects and the workspace', () => {
    render('/')
    expect(container.querySelector('h1')?.textContent).toContain('Product Manager')
    const cv = link('Download CV')!
    expect(cv.getAttribute('href')).toMatch(/\.pdf$/)
    expect(cv.hasAttribute('download')).toBe(true)
    expect(link('Darize / My7N / AgentHub')?.getAttribute('href')).toBe('/projects/darize')
    const projectTitles = Array.from(container.querySelectorAll('#projects .project-row h3')).map((h) => h.textContent)
    expect(projectTitles).toEqual(['Darize / My7N / AgentHub', 'Rossmann', 'Falck'])
    expect(container.textContent).not.toContain('Featured project')
    const vibe = Array.from(container.querySelectorAll('h3')).find((h) => h.textContent === 'Vibe coded projects')
    expect(vibe?.nextElementSibling?.querySelector('h3')?.textContent).toBe('Life Calendar')
    expect(link('Workspace')?.getAttribute('href')).toBe('/interactive/')
    expect(link('Blog')).toBeUndefined()
  })

  it('cycles the role after Product, pauses on request and keeps a stable accessible name', () => {
    vi.useFakeTimers()
    try {
      render('/')
      const h1 = container.querySelector('h1')!
      const word = () => container.querySelector('.role-word')?.textContent
      expect(word()).toBe('Manager')
      expect(h1.querySelector('.visually-hidden')?.textContent).toBe('Product Manager')
      act(() => vi.advanceTimersByTime(2000))
      expect(word()).toBe('Vibe Coder')
      act(() => vi.advanceTimersByTime(4000))
      expect(word()).toBe('Manager')
      const toggle = container.querySelector<HTMLButtonElement>('.role-toggle')!
      act(() => toggle.click())
      expect(toggle.getAttribute('aria-pressed')).toBe('true')
      act(() => vi.advanceTimersByTime(6000))
      expect(word()).toBe('Manager')
    } finally {
      vi.useRealTimers()
    }
  })

  it('shows a static role without a pause control when reduced motion is preferred', () => {
    vi.useFakeTimers()
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce') }))
    try {
      render('/')
      act(() => vi.advanceTimersByTime(6000))
      expect(container.querySelector('.role-word')?.textContent).toBe('Manager')
      expect(container.querySelector('.role-toggle')).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })

  it('renders the Darize case study page with both existing studies', () => {
    render('/projects/darize/')
    const headings = Array.from(container.querySelectorAll('h2')).map((h) => h.textContent)
    expect(headings).toContain('At a glance')
    expect(headings.some((h) => h?.includes('AI-assisted CV import'))).toBe(true)
    expect(headings).toContain('Self Invoicing Platform')
  })

  it('maps legacy project links and reports unknown pages', () => {
    expect(pageFromPath('/projects/falk', [], '/')).toMatchObject({ kind: 'project', project: { slug: 'falck' } })
    expect(pageFromPath('/projects/unknown', [], '/')).toEqual({ kind: 'not-found' })
    expect(pageFromPath('/site/', [], '/site/')).toEqual({ kind: 'home' })
  })

  it('shows the blog only when posts exist', () => {
    render('/', [post])
    expect(link('Blog')?.getAttribute('href')).toBe('/#blog')
    expect(link('First post')?.getAttribute('href')).toBe('/blog/first')
    render('/blog/first', [post])
    expect(container.querySelector('h1')?.textContent).toBe('First post')
  })
})
