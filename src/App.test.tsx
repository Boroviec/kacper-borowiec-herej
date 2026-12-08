// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from './App'
import { BOARDS, INITIAL_CENTER } from './camera'
import { TestimonialBoard } from './TestimonialStack'
import { TestimonialCard } from './TestimonialCard'
import { contrast, validLinkedIn } from './TestimonialEditor'
import { testimonials } from './content'

class TestPointerEvent extends MouseEvent {
  pointerId: number
  constructor(type: string, init: MouseEventInit & { pointerId: number }) {
    super(type, init)
    this.pointerId = init.pointerId
  }
}

describe('room interaction', () => {
  let container: HTMLDivElement
  let root: Root

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
    vi.stubGlobal('PointerEvent', TestPointerEvent)
    vi.stubGlobal('innerWidth', 390)
    vi.stubGlobal('innerHeight', 844)
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    window.history.replaceState(null, '', '/')
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    act(() => root.render(<App />))
  })

  afterEach(() => {
    act(() => root.unmount())
    container.remove()
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('navigates to a board and restores the room state through history', () => {
    const projects = container.querySelector<HTMLButtonElement>('.board-projects')!
    act(() => projects.click())
    expect(window.location.pathname).toBe('/projects')
    expect(container.querySelector('[aria-label="MyDarize: Consultant attraction/retention platform"]')).not.toBeNull()
    act(() => {
      window.history.replaceState({ roomCenter: 1000 }, '', '/')
      window.dispatchEvent(new PopStateEvent('popstate', { state: { roomCenter: 1000 } }))
    })
    expect(container.querySelector('.room-hint')).not.toBeNull()
    expect(container.querySelector<HTMLButtonElement>('.board-projects')?.disabled).toBe(false)
  })

  it('does not navigate on a drag and still accepts a keyboard activation afterwards', () => {
    const stage = container.querySelector<HTMLElement>('.stage')!
    const projects = container.querySelector<HTMLButtonElement>('.board-projects')!
    stage.setPointerCapture = () => {}
    act(() => {
      projects.dispatchEvent(new TestPointerEvent('pointerdown', { bubbles: true, clientX: 100, clientY: 400, pointerId: 1 }))
      stage.dispatchEvent(new TestPointerEvent('pointermove', { bubbles: true, clientX: 150, clientY: 400, pointerId: 1 }))
      stage.dispatchEvent(new TestPointerEvent('pointerup', { bubbles: true, clientX: 150, clientY: 400, pointerId: 1 }))
      projects.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    })
    expect(window.location.pathname).toBe('/')
    expect(window.history.state.roomCenter).not.toBe(INITIAL_CENTER)
    act(() => projects.click())
    expect(window.location.pathname).toBe('/projects')
  })

  it('switches boards directly and returns to the saved room view on an outside click', () => {
    const stage = container.querySelector<HTMLElement>('.stage')!
    stage.setPointerCapture = () => {}
    act(() => {
      stage.dispatchEvent(new TestPointerEvent('pointerdown', { bubbles: true, clientX: 100, clientY: 400, pointerId: 1 }))
      stage.dispatchEvent(new TestPointerEvent('pointermove', { bubbles: true, clientX: 150, clientY: 400, pointerId: 1 }))
      stage.dispatchEvent(new TestPointerEvent('pointerup', { bubbles: true, clientX: 150, clientY: 400, pointerId: 1 }))
    })
    const savedCenter = window.history.state.roomCenter
    act(() => container.querySelector<HTMLButtonElement>('.board-projects')!.click())
    act(() => container.querySelector<HTMLButtonElement>('.board-testimonials')!.click())
    expect(window.location.pathname).toBe('/testimonials')
    expect(container.querySelector('.board-detail-testimonials')).not.toBeNull()
    act(() => container.querySelector<HTMLButtonElement>('.board-cv')!.click())
    expect(window.location.pathname).toBe('/cv')
    act(() => container.querySelector<HTMLElement>('.scene')!.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })))
    expect(window.location.pathname).toBe('/')
    expect(window.history.state.roomCenter).toBe(savedCenter)
  })

  it('keeps outgoing board content inert while it fades and cleans up after rapid switches', () => {
    vi.useFakeTimers()
    act(() => container.querySelector<HTMLButtonElement>('.board-projects')!.click())
    const projects = container.querySelector<HTMLElement>('.board-detail-projects')!
    const projectScale = projects.style.getPropertyValue('--screen-pixel')
    act(() => container.querySelector<HTMLButtonElement>('.board-testimonials')!.click())
    expect(projects.hasAttribute('inert')).toBe(true)
    expect(projects.getAttribute('aria-hidden')).toBe('true')
    expect(projects.style.getPropertyValue('--screen-pixel')).toBe(projectScale)
    expect(container.querySelector<HTMLElement>('.board-detail-testimonials')?.hasAttribute('inert')).toBe(false)
    act(() => container.querySelector<HTMLButtonElement>('.board-projects')!.click())
    expect(container.querySelector('.board-detail-projects')).toBe(projects)
    expect(projects.hasAttribute('inert')).toBe(false)
    expect(container.querySelector<HTMLElement>('.board-detail-testimonials')?.hasAttribute('inert')).toBe(true)
    act(() => vi.advanceTimersByTime(850))
    expect(container.querySelector('.board-detail-testimonials')).toBeNull()
    expect(container.querySelector('.board-detail-projects')).toBe(projects)
    act(() => container.querySelector<HTMLAnchorElement>('.wordmark')!.click())
    expect(projects.hasAttribute('inert')).toBe(true)
    act(() => vi.advanceTimersByTime(850))
    expect(container.querySelector('.board-detail-projects')).toBeNull()
    vi.useRealTimers()
  })

  it('places board content on the corresponding illustration coordinates', () => {
    act(() => container.querySelector<HTMLButtonElement>('.board-projects')!.click())
    const detail = container.querySelector<HTMLElement>('.board-detail-projects')!
    expect(detail.parentElement?.classList.contains('scene')).toBe(true)
    expect(detail.style.left).toBe(`${BOARDS.projects.x}px`)
    expect(detail.style.top).toBe(`${BOARDS.projects.y}px`)
    expect(detail.style.width).toBe(`${BOARDS.projects.width}px`)
    expect(detail.style.height).toBe(`${BOARDS.projects.height}px`)
    expect(container.querySelectorAll('.project-note')).toHaveLength(5)
    expect(container.querySelectorAll('.project-note-logo[alt=""]')).toHaveLength(4)
    expect(Array.from(container.querySelectorAll('.project-note')).map((note) => note.textContent)).toEqual([
      'Uber for Ambulance',
      'Consultant attraction/retention platform',
      'Inventory management system',
      'Air quality app',
      '7NTime reporting & self-invoicing',
    ])
    expect(container.querySelector('.project-note')?.getAttribute('aria-label')).toBe('Falck: Uber for Ambulance')
    const myDarize = container.querySelectorAll<HTMLButtonElement>('.project-note')[1]
    expect(myDarize.querySelector('.project-note-subtitle')?.textContent).toBe('Consultant attraction/retention platform')
    expect(myDarize.querySelector('.project-note-subtitle wbr')).not.toBeNull()
  })

  it('keeps camera translation independent from scene zoom', () => {
    act(() => container.querySelector<HTMLButtonElement>('.board-projects')!.click())
    const scene = container.querySelector<HTMLElement>('.scene')!
    const camera = scene.parentElement!
    expect(camera.classList.contains('camera')).toBe(true)
    for (const axis of ['x', 'y']) {
      expect(camera.style.getPropertyValue(`--camera-${axis}`)).toBe(scene.style.getPropertyValue(`--camera-${axis}`))
    }
  })

  it('does not close the board while its camera is moving', () => {
    act(() => container.querySelector<HTMLButtonElement>('.board-projects')!.click())
    const scene = container.querySelector<HTMLElement>('.scene')!
    const camera = scene.parentElement!
    const transition = (type: string, target: HTMLElement, property: string) => {
      const event = new Event(type, { bubbles: true })
      Object.defineProperty(event, 'propertyName', { value: property })
      act(() => target.dispatchEvent(event))
    }
    transition('transitionrun', camera, 'transform')
    transition('transitionrun', scene, 'zoom')
    expect(camera.classList.contains('camera-moving')).toBe(true)
    act(() => scene.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })))
    expect(window.location.pathname).toBe('/projects')
    transition('transitionend', camera, 'transform')
    expect(camera.classList.contains('camera-moving')).toBe(true)
    transition('transitioncancel', scene, 'zoom')
    expect(camera.classList.contains('camera-moving')).toBe(false)
    act(() => scene.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })))
    expect(window.location.pathname).toBe('/')
  })

  it('keeps board labels simple and uses the logo to return to the room', () => {
    const board = container.querySelector<HTMLButtonElement>('.board-projects')!
    expect(board.querySelector('.board-name')?.textContent).toBe('Projects')
    act(() => board.click())
    expect(container.querySelector('.board-detail-header')?.textContent).toBe('Projects')
    expect(container.textContent).not.toContain('Back to the room')
    const logo = container.querySelector<HTMLAnchorElement>('.wordmark')!
    expect(logo.getAttribute('aria-label')).toBe('The Room, return to room')
    act(() => logo.click())
    expect(window.location.pathname).toBe('/')
  })

  it('shows non-interactive object previews on the room boards', () => {
    const board = container.querySelector<HTMLButtonElement>('.board-projects')!
    const preview = board.querySelector<HTMLElement>('.board-preview-projects')!
    expect(preview.getAttribute('aria-hidden')).toBe('true')
    expect(preview.children).toHaveLength(5)
    expect(preview.querySelectorAll('.preview-project-logo')).toHaveLength(4)
    expect(Array.from(preview.children).map((note) => note.textContent)).toEqual(['Uber for Ambulance', 'Consultant attraction/retention platform', 'Inventory management system', 'Air quality app', '7NTime reporting & self-invoicing'])
    expect(board.querySelectorAll('button, a')).toHaveLength(0)
    expect(container.querySelectorAll('.preview-testimonial-note')).toHaveLength(4)
    expect(container.querySelector('.preview-testimonial-quote')?.textContent).toBe(testimonials[0].quote)
    expect(container.querySelector('.board-preview-testimonials')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelectorAll('.preview-testimonial-corner, .preview-testimonial-link')).toHaveLength(0)
    expect(container.querySelector<HTMLImageElement>('.preview-cv-sheet .cv-sheet')?.src).toContain('cv-mockup')
    act(() => board.click())
    expect(container.querySelectorAll('.project-note')).toHaveLength(5)
  })

  it('does not close or switch boards when a gesture is a drag', () => {
    act(() => container.querySelector<HTMLButtonElement>('.board-projects')!.click())
    const stage = container.querySelector<HTMLElement>('.stage')!
    const next = container.querySelector<HTMLButtonElement>('.board-testimonials')!
    const scene = container.querySelector<HTMLElement>('.scene')!
    const originalX = scene.style.getPropertyValue('--camera-x')
    const savedCenter = window.history.state.roomCenter
    stage.setPointerCapture = () => {}
    act(() => {
      next.dispatchEvent(new TestPointerEvent('pointerdown', { bubbles: true, clientX: 100, clientY: 400, pointerId: 1 }))
      stage.dispatchEvent(new TestPointerEvent('pointermove', { bubbles: true, clientX: 150, clientY: 400, pointerId: 1 }))
      stage.dispatchEvent(new TestPointerEvent('pointerup', { bubbles: true, clientX: 150, clientY: 400, pointerId: 1 }))
      next.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    })
    expect(window.location.pathname).toBe('/projects')
    expect(scene.style.getPropertyValue('--camera-x')).not.toBe(originalX)
    expect(window.history.state.roomCenter).toBe(savedCenter)
  })

  it('opens a shareable project article and closes back to its board', async () => {
    act(() => container.querySelector<HTMLButtonElement>('.board-projects')!.click())
    act(() => container.querySelectorAll<HTMLButtonElement>('.project-note')[2].click())
    expect(window.location.pathname).toBe('/projects/rossmann')
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain('promotional gift')
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Close article')
    const article = container.querySelector<HTMLElement>('.article-content')!
    act(() => article.focus())
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    act(() => document.dispatchEvent(tab))
    expect(tab.defaultPrevented).toBe(true)
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Close article')
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await new Promise((resolve) => setTimeout(resolve, 30))
    })

    expect(window.location.pathname).toBe('/projects')
    expect(container.querySelector('[role="dialog"]')).toBeNull()
    expect(container.querySelectorAll('.project-note')).toHaveLength(5)
  })

  it('opens the MyDarize case study with its supplied illustrations', () => {
    act(() => container.querySelector<HTMLButtonElement>('.board-projects')!.click())
    act(() => container.querySelectorAll<HTMLButtonElement>('.project-note')[1].click())
    expect(window.location.pathname).toBe('/projects/mydarize')
    const article = container.querySelector<HTMLElement>('.article-content')!
    expect(article.textContent).toContain('AI-assisted CV import in myDarize')
    expect(article.textContent).toContain('Automating setup and importing a draft')
    expect(article.querySelectorAll('img')).toHaveLength(6)
  })

  it('opens a direct article URL and follows browser history back to projects', () => {
    act(() => {
      window.history.replaceState(null, '', '/projects/falk')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain('Patients had no way to track their ambulance')
    act(() => {
      window.history.replaceState(null, '', '/projects')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    expect(container.querySelector('[role="dialog"]')).toBeNull()
    expect(container.querySelectorAll('.project-note')).toHaveLength(5)
  })

  it.each([
    ['zone', 'ZONE — Improving Air Quality in Poland', 'Understanding users in the field'],
    ['time-reporting', 'Self Invoicing Platform', 'Mapping the whole process first'],
  ])('opens the %s case study from its shareable URL', (slug, title, section) => {
    act(() => {
      window.history.replaceState(null, '', `/projects/${slug}`)
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    const dialog = container.querySelector('[role="dialog"]')!
    expect(dialog.querySelector('h2')?.textContent).toBe(title)
    expect(dialog.textContent).toContain(section)
    expect(dialog.querySelectorAll('.article-images img').length).toBeGreaterThan(0)
    act(() => container.querySelector<HTMLButtonElement>('[aria-label="Close article"]')!.click())
    expect(window.location.pathname).toBe('/projects')
  })

  it('returns focus to the new project note after closing its case study', async () => {
    act(() => container.querySelector<HTMLButtonElement>('.board-projects')!.click())
    const note = container.querySelector<HTMLButtonElement>('[aria-label="ZONE: Air quality app"]')!
    act(() => note.click())
    expect(window.location.pathname).toBe('/projects/zone')
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await new Promise((resolve) => setTimeout(resolve, 30))
    })
    expect(window.location.pathname).toBe('/projects')
    expect(document.activeElement).toBe(note)
  })

  it('closes a directly loaded article without reopening it on Back', () => {
    act(() => {
      window.history.replaceState(null, '', '/projects/falk')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    act(() => container.querySelector<HTMLButtonElement>('[aria-label="Close article"]')!.click())
    expect(window.location.pathname).toBe('/projects')
    expect(window.history.state.fromProjects).toBeUndefined()
    expect(container.querySelector('[role="dialog"]')).toBeNull()
  })

  it('shows the supplied CV and a real PDF download', () => {
    act(() => container.querySelector<HTMLButtonElement>('.board-cv')!.click())
    const download = container.querySelector<HTMLAnchorElement>('.cv-download')!
    expect(download.getAttribute('href')).toContain('.pdf')
    expect(download.hasAttribute('download')).toBe(true)
    const open = container.querySelector<HTMLAnchorElement>('.cv-preview')!
    expect(open.getAttribute('href')).toBe(download.getAttribute('href'))
    expect(open.target).toBe('_blank')
    expect(open.getAttribute('aria-label')).toContain('CV PDF')
    const mockup = open.querySelector<HTMLImageElement>('.cv-sheet')!
    expect(mockup.src).toBe(container.querySelector<HTMLImageElement>('.preview-cv-sheet .cv-sheet')?.src)
    expect(mockup.alt).toBe('')
  })

  it('shows supplied testimonials without inventing missing links or photos', () => {
    act(() => container.querySelector<HTMLButtonElement>('.board-testimonials')!.click())
    expect(container.textContent).toContain('Krzysztof Krzeszowski')
    expect(container.textContent).toContain('Tomasz Kowacki')
    const stacks = container.querySelectorAll<HTMLElement>('.testimonial-stack')
    expect(stacks).toHaveLength(4)
    const fronts = container.querySelectorAll<HTMLElement>('.testimonial-note:not(.testimonial-note-under)')
    expect(fronts[0].querySelector('.testimonial-print-photo img')).not.toBeNull()
    const link = fronts[0].querySelector<HTMLAnchorElement>('.testimonial-link')!
    expect(link.href).toBe('https://www.linkedin.com/in/krzysztof-krzeszowski-6046781/')
    expect(link.querySelector('.linkedin-mark')).toBeNull()
    expect(link.textContent).toBe('LinkedIn ↗')
    expect(link.closest('.testimonial-print-person')).not.toBeNull()
    expect(fronts[0].querySelector('.testimonial-print-photo img')?.getAttribute('alt')).toBe('')
    expect(fronts[1].querySelector<HTMLImageElement>('.testimonial-print-photo img')?.src).toContain('tomasz-kowacki')
    expect(fronts[1].querySelector('.testimonial-link')).toBeNull()
    expect(testimonials.find((item) => item.name === 'Joanna Zabawa-Kalinowska')?.photo).toContain('joanna-zabawa-kalinowska')
    expect(testimonials).toHaveLength(7)
  })

  it('renders testimonial attribution, a highlighted ending and an accurately labelled profile link', () => {
    act(() => root.render(<TestimonialCard testimonial={{
      name: 'Test Person', quote: 'A thoughtful recommendation.', highlight: 'recommendation.',
      role: 'Designer @Example', linkedin: 'https://www.linkedin.com/in/test-person/',
    }} />))
    const figure = container.querySelector('figure')!
    expect(figure.querySelector('blockquote')?.textContent).toBe('A thoughtful recommendation.')
    expect(figure.querySelector('blockquote em')?.textContent).toBe('recommendation.')
    expect(figure.querySelector('figcaption')?.textContent).toContain('Designer @Example')
    expect(figure.querySelector('.testimonial-avatar span')?.getAttribute('aria-hidden')).toBe('true')
    const link = figure.querySelector('a')!
    expect(link.getAttribute('aria-label')).toBe("View Test Person's LinkedIn profile")
    expect(link.rel).toBe('noopener noreferrer')
  })

  it('omits absent testimonial links and ignores a highlight that is not the closing phrase', () => {
    act(() => root.render(<TestimonialCard testimonial={{ name: 'Test Person', quote: 'A complete quote.', highlight: 'missing' }} />))
    expect(container.querySelector('blockquote')?.textContent).toBe('A complete quote.')
    expect(container.querySelector('blockquote em')).toBeNull()
    expect(container.querySelector('.testimonial-link')).toBeNull()
  })

  it('validates LinkedIn profiles and accent contrast for social export', () => {
    expect(validLinkedIn('')).toBe(true)
    expect(validLinkedIn('https://www.linkedin.com/in/example/details/recommendations/')).toBe(true)
    expect(validLinkedIn('https://www.linkedin.com/')).toBe(false)
    expect(validLinkedIn('https://linkedin.com.example.test/in/example')).toBe(false)
    expect(contrast('#555650', '#f4f2eb')).toBeGreaterThanOrEqual(4.5)
    expect(contrast('#eeeeee', '#f4f2eb')).toBeLessThan(4.5)
  })

  it('reserves unseen testimonials during concurrent peels and cycles without duplicates', () => {
    const items = [
      { name: 'Test A', quote: 'First test quote', photo: '/test-a.jpg', linkedin: 'https://example.test/a' },
      { name: 'Test B', quote: 'Second test quote', photo: '/test-b.jpg', linkedin: 'https://example.test/b' },
      { name: 'Test C', quote: 'Third test quote', photo: '/test-c.jpg', linkedin: 'https://example.test/c' },
      { name: 'Test D', quote: 'Fourth test quote', photo: '/test-d.jpg', linkedin: 'https://example.test/d' },
      { name: 'Test E', quote: 'Fifth test quote', photo: '/test-e.jpg', linkedin: 'https://example.test/e' },
      { name: 'Test F', quote: 'Sixth test quote' },
      { name: 'Test G', quote: 'Seventh test quote' },
    ]
    act(() => root.render(<TestimonialBoard items={items} scale={2} />))
    const stacks = container.querySelectorAll<HTMLElement>('.testimonial-stack')
    const note = stacks[0].querySelector<HTMLElement>('.testimonial-note:not(.testimonial-note-under)')!
    expect(stacks[0].querySelector('.testimonial-note-under')?.textContent).toBe('')
    expect(stacks[0].querySelector('.testimonial-note-under')?.getAttribute('aria-hidden')).toBe('true')
    expect(stacks[0].querySelector('.testimonial-note-under button, .testimonial-note-under a')).toBeNull()
    expect(stacks[0].querySelector('.testimonial-peel')?.textContent).toBe('Next →')
    expect(stacks[0].querySelector('.testimonial-peel')?.getAttribute('aria-label')).toBe('Next recommendation after Test A')
    const finish = (element: HTMLElement) => {
      const event = new Event('animationend', { bubbles: true })
      Object.defineProperty(event, 'animationName', { value: 'testimonial-peel' })
      act(() => element.dispatchEvent(event))
    }
    note.setPointerCapture = () => {}
    act(() => {
      note.dispatchEvent(new TestPointerEvent('pointerdown', { bubbles: true, clientX: 100, pointerId: 1 }))
      note.dispatchEvent(new TestPointerEvent('pointermove', { bubbles: true, clientX: 120, pointerId: 1 }))
    })
    expect(note.style.transform).toContain('translateX(10px)')
    act(() => {
      note.dispatchEvent(new TestPointerEvent('pointerup', { bubbles: true, clientX: 160, pointerId: 1 }))
      note.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
      stacks[1].querySelector<HTMLButtonElement>('.testimonial-peel')!.click()
      stacks[1].querySelector<HTMLButtonElement>('.testimonial-peel')!.click()
    })
    expect(note.classList.contains('is-peeling')).toBe(true)
    expect(stacks[0].textContent).toContain('First test quote')
    expect(stacks[1].textContent).toContain('Second test quote')
    finish(note)
    finish(stacks[1].querySelector<HTMLElement>('.testimonial-note:not(.testimonial-note-under)')!)
    expect(stacks[0].textContent).toContain('Fifth test quote')
    expect(stacks[1].textContent).toContain('Sixth test quote')
    expect(stacks[0].querySelector('.testimonial-note-under')?.textContent).toBe('')
    act(() => {
      note.click()
      stacks[1].querySelector<HTMLButtonElement>('.testimonial-peel')!.click()
    })
    expect(stacks[1].querySelector('.testimonial-note:not(.testimonial-note-under)')?.classList.contains('is-peeling')).toBe(false)
    finish(note)
    expect(stacks[0].textContent).toContain('Seventh test quote')
    expect(stacks[1].textContent).toContain('Sixth test quote')
    const seen: string[] = []
    for (let i = 0; i < 6; i++) {
      expect(stacks[0].querySelector('.testimonial-peel')?.getAttribute('aria-disabled')).toBe('false')
      act(() => note.click())
      finish(note)
      const current = note.querySelector('.testimonial-author')!.textContent!
      expect(current).not.toBe('Test D')
      seen.push(current)
    }
    expect(seen).toEqual(['Test A', 'Test B', 'Test E', 'Test A', 'Test B', 'Test G'])
    act(() => root.render(<TestimonialBoard items={[]} />))
    expect(container.textContent).toContain('Recommendations will appear here')
    act(() => root.render(<TestimonialBoard key="single" items={items.slice(0, 1)} />))
    expect(container.querySelectorAll('.testimonial-note-under')).toHaveLength(1)
    const single = container.querySelector<HTMLElement>('.testimonial-note:not(.testimonial-note-under)')!
    const singleNext = container.querySelector<HTMLButtonElement>('.testimonial-peel')!
    act(() => singleNext.click())
    finish(single)
    expect(single.querySelector('.testimonial-author')?.textContent).toBe('Test A')
    expect(singleNext.getAttribute('aria-disabled')).toBe('false')
  })

  it('keeps two-item stacks peelable by swapping their notes', () => {
    act(() => root.render(<TestimonialBoard items={testimonials.slice(0, 2)} />))
    const stacks = container.querySelectorAll<HTMLElement>('.testimonial-stack')
    const first = stacks[0].querySelector<HTMLElement>('.testimonial-note:not(.testimonial-note-under)')!
    act(() => {
      stacks[0].querySelector<HTMLButtonElement>('.testimonial-peel')!.click()
      stacks[1].querySelector<HTMLButtonElement>('.testimonial-peel')!.click()
    })
    const event = new Event('animationend', { bubbles: true })
    Object.defineProperty(event, 'animationName', { value: 'testimonial-peel' })
    act(() => first.dispatchEvent(event))
    expect(Array.from(container.querySelectorAll('.testimonial-note:not(.testimonial-note-under) .testimonial-author')).map((node) => node.textContent))
      .toEqual([testimonials[1].name, testimonials[0].name])
    expect(stacks[1].querySelector('.testimonial-peel')?.getAttribute('aria-disabled')).toBe('false')
  })

  it('expands and collapses the full quote inline without opening a dialog', () => {
    act(() => container.querySelector<HTMLButtonElement>('.board-testimonials')!.click())
    const note = container.querySelector<HTMLElement>('.testimonial-note:not(.testimonial-note-under)')!
    const quote = note.querySelector<HTMLElement>('blockquote')!
    expect(testimonials[0].quote.startsWith(quote.textContent!.replace(/…$/, ''))).toBe(true)
    const expand = note.querySelector<HTMLButtonElement>('.testimonial-expand')!
    expect(expand.getAttribute('aria-expanded')).toBe('false')
    act(() => { expand.focus(); expand.click() })
    expect(quote.textContent).toBe(testimonials[0].quote)
    expect(expand.getAttribute('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(expand)
    act(() => expand.click())
    expect(expand.getAttribute('aria-expanded')).toBe('false')
    expect(note.querySelector('.testimonial-link')?.getAttribute('aria-label')).toBe("View Krzysztof Krzeszowski's LinkedIn profile")
    note.setPointerCapture = vi.fn()
    act(() => {
      quote.dispatchEvent(new TestPointerEvent('pointerdown', { bubbles: true, pointerId: 1 }))
      quote.click()
    })
    expect(note.setPointerCapture).not.toHaveBeenCalled()
    expect(document.querySelector('[role="dialog"]')).toBeNull()
    expect(note.classList.contains('is-peeling')).toBe(false)
    expect(window.location.pathname).toBe('/testimonials')
    expect(container.querySelector('.testimonial-list')?.getAttribute('tabindex')).toBe('0')
  })

  it('uses the same camera for testimonial and project transitions', () => {
    const scene = container.querySelector<HTMLElement>('.scene')!
    const camera = scene.parentElement!
    act(() => container.querySelector<HTMLButtonElement>('.board-testimonials')!.click())
    expect(scene.parentElement).toBe(camera)
    expect(scene.classList.contains('scene-testimonials')).toBe(false)
    act(() => container.querySelector<HTMLButtonElement>('.board-projects')!.click())
    expect(scene.classList.contains('scene-testimonials')).toBe(false)
    expect(scene.parentElement).toBe(camera)
  })

  it('preserves long unbroken and highlighted quotes inline', () => {
    const quote = `Start ${'unbroken'.repeat(100)} end`
    act(() => root.render(<TestimonialBoard items={[{ name: 'Test Person', quote, highlight: 'end', linkedin: 'https://linkedin.com/in/test' }]} />))
    const note = container.querySelector<HTMLElement>('.testimonial-note:not(.testimonial-note-under)')!
    act(() => note.querySelector<HTMLButtonElement>('.testimonial-expand')!.click())
    expect(note.querySelector('blockquote')?.textContent).toBe(quote)
    expect(note.querySelector('blockquote em')?.textContent).toBe('end')
    expect(note.querySelector('.testimonial-link')?.getAttribute('href')).toBe('https://linkedin.com/in/test')
  })

  it('uses initials without a photo and resets the expanded state for the next print', () => {
    const items = Array.from({ length: 5 }, (_, index) => ({
      name: `Person ${index}`, quote: `Recommendation ${index}: ${'word '.repeat(20)}`,
    }))
    act(() => root.render(<TestimonialBoard items={items} />))
    const stack = container.querySelector<HTMLElement>('.testimonial-stack')!
    const note = stack.querySelector<HTMLElement>('.testimonial-note:not(.testimonial-note-under)')!
    expect(note.querySelector('.testimonial-print-photo')?.textContent).toBe('P0')
    expect(note.querySelector('.testimonial-link')).toBeNull()
    act(() => note.querySelector<HTMLButtonElement>('.testimonial-expand')!.click())
    expect(note.querySelector('blockquote')?.textContent).toBe(items[0].quote)
    act(() => stack.querySelector<HTMLButtonElement>('.testimonial-peel')!.click())
    const event = new Event('animationend', { bubbles: true })
    Object.defineProperty(event, 'animationName', { value: 'testimonial-peel' })
    act(() => note.dispatchEvent(event))
    expect(note.querySelector('.testimonial-author')?.textContent).toBe(items[4].name)
    expect(note.querySelector('.testimonial-expand')?.getAttribute('aria-expanded')).toBe('false')
    expect(note.querySelector('blockquote')?.textContent).not.toBe(items[4].quote)
  })

  it('keeps short quotes intact and does not split emoji in long excerpts', () => {
    const short = { name: 'Short Quote', quote: 'A complete quote.' }
    const long = { name: 'Long Quote', quote: `Start ${'😀'.repeat(70)}` }
    act(() => root.render(<TestimonialBoard items={[short, long]} />))
    const notes = container.querySelectorAll<HTMLElement>('.testimonial-note:not(.testimonial-note-under)')
    expect(notes[0].querySelector('blockquote')?.textContent).toBe(short.quote)
    expect(notes[0].querySelector('.testimonial-expand')).toBeNull()
    const excerpt = notes[1].querySelector('blockquote')!.textContent!.slice(0, -1)
    expect(long.quote.startsWith(excerpt)).toBe(true)
    expect(excerpt.endsWith('😀')).toBe(true)
    act(() => notes[1].querySelector<HTMLButtonElement>('.testimonial-expand')!.click())
    expect(notes[1].querySelector('blockquote')?.textContent).toBe(long.quote)
  })

  it('finishes a peel if the animation completion event is missed', () => {
    vi.useFakeTimers()
    act(() => root.render(<TestimonialBoard items={testimonials.slice(0, 5)} />))
    act(() => container.querySelector<HTMLButtonElement>('.testimonial-peel')!.click())
    expect(container.querySelector('.testimonial-note:not(.testimonial-note-under) .testimonial-author')?.textContent).toBe(testimonials[0].name)
    act(() => vi.advanceTimersByTime(700))
    expect(container.querySelector('.testimonial-note:not(.testimonial-note-under) .testimonial-author')?.textContent).toBe(testimonials[4].name)
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('keeps focus on Next and announces the new author after a peel', () => {
    act(() => root.render(<TestimonialBoard items={testimonials.slice(0, 5)} />))
    const next = container.querySelector<HTMLButtonElement>('.testimonial-peel')!
    next.scrollIntoView = vi.fn()
    const note = container.querySelector<HTMLElement>('.testimonial-note:not(.testimonial-note-under)')!
    act(() => { next.focus(); next.click() })
    const event = new Event('animationend', { bubbles: true })
    Object.defineProperty(event, 'animationName', { value: 'testimonial-peel' })
    act(() => note.dispatchEvent(event))
    expect(document.activeElement).toBe(next)
    expect(next.scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' })
    expect(container.querySelector('[role="status"]')?.textContent).toBe(`Recommendation from ${testimonials[4].name}`)
    expect(next.getAttribute('aria-label')).toBe(`Next recommendation after ${testimonials[4].name}`)
  })

  it('swaps immediately with reduced motion while retaining Next focus', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }))
    act(() => root.render(<TestimonialBoard items={testimonials.slice(0, 5)} />))
    const next = container.querySelector<HTMLButtonElement>('.testimonial-peel')!
    act(() => { next.focus(); next.click() })
    expect(container.querySelector('.testimonial-note:not(.testimonial-note-under) .testimonial-author')?.textContent).toBe(testimonials[4].name)
    expect(document.activeElement).toBe(next)
    expect(container.querySelector('.is-peeling')).toBeNull()
  })
})
