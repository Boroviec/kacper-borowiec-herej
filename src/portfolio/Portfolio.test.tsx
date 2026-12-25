// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Portfolio, pageFromPath } from './Portfolio'
import { lifeCalendarViewUrl } from './data'
import type { Post } from './data'
import master from '../../cv/cv.json'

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
    expect(container.querySelector('h1')?.textContent).toContain(master.title)
    expect(container.textContent).toContain(master.summary)
    const cv = link('Download CV')!
    expect(cv.getAttribute('href')).toMatch(/\.pdf$/)
    expect(cv.getAttribute('download')).toBe('Kacper_Borowiec-Herej_Senior_Product_Designer.pdf')
    expect(link('Darize')?.getAttribute('href')).toBe('/projects/darize')
    const projectTitles = Array.from(container.querySelectorAll('#projects .project-row h3')).map((h) => h.textContent)
    expect(projectTitles).toEqual(['Darize', 'Rossmann', 'Falck'])
    expect(container.textContent).not.toContain('Featured project')
    const vibe = Array.from(container.querySelectorAll('h3')).find((h) => h.textContent === 'Vibe coded projects')
    expect(vibe?.nextElementSibling?.querySelector('h3')?.textContent).toBe('Life Calendar')
    expect(link('Workspace')?.getAttribute('href')).toBe('/interactive/')
    expect(link('Blog')).toBeUndefined()
  })

  it('cycles the role after Product and keeps a stable accessible name', () => {
    vi.useFakeTimers()
    try {
      render('/')
      const h1 = container.querySelector('h1')!
      const word = () => container.querySelector('.role-word')?.textContent
      expect(word()).toBe('Designer')
      expect(h1.querySelector('.visually-hidden')?.textContent).toBe('Senior Product Designer')
      act(() => vi.advanceTimersByTime(3400))
      expect(word()).toBe('Designer')
      act(() => vi.advanceTimersByTime(100))
      expect(word()).toBe('Manager')
      expect(container.querySelector('.role-exit')?.textContent).toBe('Designer')
      for (const next of ['Owner', 'Builder', 'Designer']) {
        act(() => vi.advanceTimersByTime(1800))
        expect(word()).toBe(next)
      }
      expect(h1.querySelector('.visually-hidden')?.textContent).toBe('Senior Product Designer')
      expect(h1.querySelector('.role-slot')?.closest('[aria-hidden="true"]')).not.toBeNull()
      expect(document.title).toBe(`${master.name} — Senior Product Designer`)
    } finally {
      vi.useRealTimers()
    }
  })

  it('settles on the first role after two rounds and leaves no timer running', () => {
    vi.useFakeTimers()
    try {
      render('/')
      const word = () => container.querySelector('.role-word')?.textContent
      const shown = [word()]
      for (const hold of [3500, 1800, 1800, 1800, 3500, 1800, 1800, 1800]) {
        expect(vi.getTimerCount()).toBe(1)
        act(() => vi.advanceTimersByTime(hold))
        shown.push(word())
      }
      expect(shown).toEqual(['Designer', 'Manager', 'Owner', 'Builder', 'Designer', 'Manager', 'Owner', 'Builder', 'Designer'])
      expect(vi.getTimerCount()).toBe(0)
      act(() => vi.advanceTimersByTime(60_000))
      expect(word()).toBe('Designer')
    } finally {
      vi.useRealTimers()
    }
  })

  it('shows a static role when reduced motion is preferred', () => {
    vi.useFakeTimers()
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce') }))
    try {
      render('/')
      act(() => vi.advanceTimersByTime(6000))
      expect(container.querySelector('.role-word')?.textContent).toBe('Designer')
      expect(container.querySelector('.role-exit')).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })

  it('cuts immediately on consecutive clicks and loops back to the original portrait', () => {
    render('/')
    const button = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Fix the glasses')!
    const shown = () => container.querySelector('.portrait img')!.getAttribute('src')
    const original = shown()
    const live = container.querySelector('[aria-live="polite"]')!
    expect(container.querySelector('.portrait-sparkle')).toBeNull()
    act(() => button.click())
    expect(shown()).not.toBe(original)
    expect(live.textContent).toBe('Now wearing sunset mirrored visor')
    expect(container.querySelectorAll('.portrait img')).toHaveLength(1)
    expect(container.querySelector('.portrait-sparkle')?.getAttribute('aria-hidden')).toBe('true')
    act(() => button.click())
    expect(live.textContent).toBe('Now wearing pixelated deal-with-it shades')
    for (let i = 0; i < 6; i++) act(() => button.click())
    expect(shown()).toBe(original)
    expect(live.textContent).toBe('Now wearing original glasses')
  })

  it('swaps the glasses instantly when reduced motion is preferred', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce') }))
    render('/')
    expect(container.querySelector('[aria-live="polite"]')?.textContent).toBe('')
    const button = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Fix the glasses')!
    act(() => button.click())
    expect(container.querySelectorAll('.portrait img')).toHaveLength(1)
    expect(container.querySelector('[aria-live="polite"]')?.textContent).toBe('Now wearing sunset mirrored visor')
    act(() => button.click())
    expect(container.querySelector('[aria-live="polite"]')?.textContent).toBe('Now wearing pixelated deal-with-it shades')
  })

  it('renders the Darize case study page with both existing studies', () => {
    render('/projects/darize/')
    const headings = Array.from(container.querySelectorAll('h2')).map((h) => h.textContent)
    expect(headings).toContain('At a glance')
    expect(headings).toContain('Presenting candidates to clients 5× faster')
    expect(container.textContent).toContain('from 5 days to 1, within the client’s 24-hour window')
    expect(headings).toContain('Self Invoicing Platform')
  })

  it.each([['darize', '7N / Darize'], ['rossmann', 'Rossmann'], ['falck', 'Falck']])('takes the %s role, dates and highlights from the master CV', (slug, company) => {
    const job = master.jobs.find((item) => item.company === company)!
    render(`/projects/${slug}`)
    const label = container.querySelector('.page > .meta')?.textContent
    expect(label).toContain(job.role)
    expect(label).toContain(job.dates)
    expect(Array.from(container.querySelectorAll('.summary li')).map((li) => li.textContent)).toEqual(job.bullets)
  })

  it('opens every case study with its splash image', () => {
    const pages: [string, string[]][] = [
      ['/projects/darize/', ['5× faster candidate delivery', 'Self invoicing platform']],
      ['/projects/rossmann/', ['Gifts for loyal customers']],
      ['/projects/falck/', ['Uber for Ambulance']],
      ['/projects/life-calendar/', ['Scaffold to live in one day']],
    ]
    for (const [path, headings] of pages) {
      render(path)
      const heroes = Array.from(container.querySelectorAll('.study-hero'))
      expect(heroes).toHaveLength(headings.length)
      heroes.forEach((hero, i) => {
        expect(hero.getAttribute('src')).toContain('splash')
        expect(hero.getAttribute('alt')).toContain(headings[i])
      })
    }
  })

  it('links the Life Calendar card to its case study page', () => {
    render('/')
    const card = Array.from(container.querySelectorAll('.card')).find((c) => c.querySelector('h3')?.textContent === 'Life Calendar')!
    const links = Array.from(card.querySelectorAll('a')).map((a) => [a.textContent, a.getAttribute('href')])
    expect(links).toContainEqual(['Life Calendar', '/projects/life-calendar'])
    expect(links).toContainEqual(['Read case study →', '/projects/life-calendar'])
    expect(links).toContainEqual(['Open calendar (view only) ↗', lifeCalendarViewUrl])
    render('/projects/life-calendar')
    expect(container.querySelector('h1')?.textContent).toBe('Life Calendar')
    const headings = Array.from(container.querySelectorAll('h2')).map((h) => h.textContent)
    expect(headings.some((h) => h?.includes('building Life Calendar with AI coding agents'))).toBe(true)
    expect(container.querySelectorAll('.study-section')).toHaveLength(5)
    const live = link('Open the calendar (view only)')!
    expect(live.getAttribute('href')).toBe(lifeCalendarViewUrl)
    expect(live.getAttribute('target')).toBe('_blank')
    expect(live.getAttribute('rel')).toBe('noopener noreferrer')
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
