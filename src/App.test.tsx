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

  it('renders only the testimonials board in the room', () => {
    expect(Array.from(container.querySelectorAll('.board'), (board) => board.className)).toEqual(['board board-testimonials '])
    expect(container.querySelector('.board-projects, .board-cv, .project-note, .cv-preview, .cv-download')).toBeNull()
  })

  it('links back to the portfolio homepage from the room, a board and a missing page', () => {
    const link = () => container.querySelector<HTMLAnchorElement>('.portfolio-link')
    expect(link()?.getAttribute('href')).toBe('/')
    expect(link()?.textContent).toContain('Back to portfolio')
    act(() => container.querySelector<HTMLButtonElement>('.board-testimonials')!.click())
    expect(link()?.getAttribute('href')).toBe('/')
    act(() => link()!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })))
    expect(window.location.pathname).toBe('/testimonials')
    act(() => {
      window.history.replaceState(null, '', '/missing')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    expect(link()?.getAttribute('href')).toBe('/')
  })

  it.each(['/projects', '/projects/zone', '/cv'])('treats the removed %s route as not found', (path) => {
    act(() => {
      window.history.replaceState(null, '', path)
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    expect(container.querySelector('.board-message')?.textContent).toContain('This page does not exist.')
    expect(container.querySelector('.board-detail')).toBeNull()
    expect(document.title).toBe('Page not found — Kacper Borowiec-Herej')
  })

  it('navigates to a board and restores the room state through history', () => {
    const board = container.querySelector<HTMLButtonElement>('.board-testimonials')!
    act(() => board.click())
    expect(window.location.pathname).toBe('/testimonials')
    expect(container.querySelector('.board-detail-testimonials .testimonial-list')).not.toBeNull()
    act(() => {
      window.history.replaceState({ roomCenter: 1000 }, '', '/')
      window.dispatchEvent(new PopStateEvent('popstate', { state: { roomCenter: 1000 } }))
    })
    expect(container.querySelector('.room-hint')).not.toBeNull()
    expect(container.querySelector<HTMLButtonElement>('.board-testimonials')?.disabled).toBe(false)
  })

  it('does not navigate on a drag and still accepts a keyboard activation afterwards', () => {
    const stage = container.querySelector<HTMLElement>('.stage')!
    const board = container.querySelector<HTMLButtonElement>('.board-testimonials')!
    stage.setPointerCapture = () => {}
    act(() => {
      board.dispatchEvent(new TestPointerEvent('pointerdown', { bubbles: true, clientX: 100, clientY: 400, pointerId: 1 }))
      stage.dispatchEvent(new TestPointerEvent('pointermove', { bubbles: true, clientX: 150, clientY: 400, pointerId: 1 }))
      stage.dispatchEvent(new TestPointerEvent('pointerup', { bubbles: true, clientX: 150, clientY: 400, pointerId: 1 }))
      board.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    })
    expect(window.location.pathname).toBe('/')
    expect(window.history.state.roomCenter).not.toBe(INITIAL_CENTER)
    act(() => board.click())
    expect(window.location.pathname).toBe('/testimonials')
  })

  it('shows the drag hint only while the room can be dragged and until the first drag', () => {
    const stage = container.querySelector<HTMLElement>('.stage')!
    const hint = container.querySelector<HTMLElement>('.room-hint')!
    expect(hint.classList.contains('room-hint-hidden')).toBe(false)
    expect(stage.classList.contains('stage-room')).toBe(true)
    expect(stage.classList.contains('stage-peek')).toBe(true)
    stage.setPointerCapture = () => {}
    act(() => {
      stage.dispatchEvent(new TestPointerEvent('pointerdown', { bubbles: true, clientX: 100, clientY: 400, pointerId: 1 }))
      stage.dispatchEvent(new TestPointerEvent('pointermove', { bubbles: true, clientX: 150, clientY: 400, pointerId: 1 }))
      stage.dispatchEvent(new TestPointerEvent('pointerup', { bubbles: true, clientX: 150, clientY: 400, pointerId: 1 }))
    })
    expect(hint.classList.contains('room-hint-hidden')).toBe(true)
    expect(stage.classList.contains('stage-peek')).toBe(false)

    act(() => root.unmount())
    vi.stubGlobal('innerWidth', 1448)
    vi.stubGlobal('innerHeight', 900)
    root = createRoot(container)
    act(() => root.render(<App />))
    expect(container.querySelector('.room-hint')?.classList.contains('room-hint-hidden')).toBe(true)
  })

  it('lets the browser scroll vertically only inside an open board', () => {
    act(() => container.querySelector<HTMLButtonElement>('.board-testimonials')!.click())
    expect(container.querySelector('.stage')?.classList.contains('stage-room')).toBe(false)
  })

  it('returns to the saved room view on an outside click', () => {
    vi.useFakeTimers()
    const stage = container.querySelector<HTMLElement>('.stage')!
    stage.setPointerCapture = () => {}
    act(() => {
      stage.dispatchEvent(new TestPointerEvent('pointerdown', { bubbles: true, clientX: 100, clientY: 400, pointerId: 1 }))
      stage.dispatchEvent(new TestPointerEvent('pointermove', { bubbles: true, clientX: 150, clientY: 400, pointerId: 1 }))
      stage.dispatchEvent(new TestPointerEvent('pointerup', { bubbles: true, clientX: 150, clientY: 400, pointerId: 1 }))
    })
    const savedCenter = window.history.state.roomCenter
    act(() => container.querySelector<HTMLButtonElement>('.board-testimonials')!.click())
    expect(window.location.pathname).toBe('/testimonials')
    expect(container.querySelector('.board-detail-testimonials')).not.toBeNull()
    act(() => vi.advanceTimersByTime(2000))
    act(() => container.querySelector<HTMLElement>('.scene')!.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })))
    expect(window.location.pathname).toBe('/')
    expect(window.history.state.roomCenter).toBe(savedCenter)
  })

  it('keeps outgoing board content inert while it fades and cleans up afterwards', () => {
    vi.useFakeTimers()
    act(() => container.querySelector<HTMLButtonElement>('.board-testimonials')!.click())
    const detail = container.querySelector<HTMLElement>('.board-detail-testimonials')!
    const scale = detail.style.getPropertyValue('--screen-pixel')
    act(() => vi.advanceTimersByTime(2000))
    act(() => container.querySelector<HTMLElement>('.scene')!.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })))
    expect(detail.hasAttribute('inert')).toBe(true)
    expect(detail.getAttribute('aria-hidden')).toBe('true')
    expect(detail.style.getPropertyValue('--screen-pixel')).toBe(scale)
    act(() => container.querySelector<HTMLButtonElement>('.board-testimonials')!.click())
    expect(container.querySelector('.board-detail-testimonials')).toBe(detail)
    expect(detail.hasAttribute('inert')).toBe(false)
    act(() => vi.advanceTimersByTime(2000))
    act(() => container.querySelector<HTMLElement>('.scene')!.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })))
    expect(detail.hasAttribute('inert')).toBe(true)
    act(() => vi.advanceTimersByTime(850))
    expect(container.querySelector('.board-detail-testimonials')).toBeNull()
    vi.useRealTimers()
  })

  it('places board content on the corresponding illustration coordinates', () => {
    act(() => container.querySelector<HTMLButtonElement>('.board-testimonials')!.click())
    const detail = container.querySelector<HTMLElement>('.board-detail-testimonials')!
    expect(detail.parentElement?.classList.contains('scene')).toBe(true)
    expect(detail.style.left).toBe(`${BOARDS.testimonials.x}px`)
    expect(detail.style.top).toBe(`${BOARDS.testimonials.y}px`)
    expect(detail.style.width).toBe(`${BOARDS.testimonials.width}px`)
    expect(detail.style.height).toBe(`${BOARDS.testimonials.height}px`)
  })

  it('animates the scene camera to the board and ends on the target', () => {
    vi.useFakeTimers()
    const scene = container.querySelector<HTMLElement>('.scene')!
    act(() => container.querySelector<HTMLButtonElement>('.board-testimonials')!.click())
    const target = scene.style.getPropertyValue('--camera-x')
    act(() => vi.advanceTimersByTime(100))
    const midway = scene.style.transform
    act(() => vi.advanceTimersByTime(2000))
    expect(scene.style.transform).not.toBe(midway)
    expect(scene.style.transform).toBe(`translate3d(${target}, ${scene.style.getPropertyValue('--camera-y')}, 0) scale(${scene.style.getPropertyValue('--camera-scale')})`)
  })

  it('does not close the board while its camera is moving', () => {
    vi.useFakeTimers()
    act(() => container.querySelector<HTMLButtonElement>('.board-testimonials')!.click())
    const scene = container.querySelector<HTMLElement>('.scene')!
    const camera = scene.parentElement!
    expect(camera.classList.contains('camera-moving')).toBe(true)
    act(() => scene.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })))
    expect(window.location.pathname).toBe('/testimonials')
    act(() => vi.advanceTimersByTime(2000))
    expect(camera.classList.contains('camera-moving')).toBe(false)
    act(() => scene.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })))
    expect(window.location.pathname).toBe('/')
  })

  it('keeps board labels simple and offers LinkedIn in the room intro', () => {
    const board = container.querySelector<HTMLButtonElement>('.board-testimonials')!
    expect(board.querySelector('.board-name')?.textContent).toBe('Testimonials')
    act(() => board.click())
    expect(container.querySelector('.board-detail-header')?.textContent).toBe('Testimonials')
    expect(document.title).toBe('Testimonials — Kacper Borowiec-Herej')
    expect(container.textContent).not.toContain('Back to the room')
    expect(container.querySelector('header')).toBeNull()
    expect(container.querySelector('.room-intro-link')?.getAttribute('href')).toBe('https://www.linkedin.com/in/kacperborowiec/')
  })

  it('shows a non-interactive object preview on the room board', () => {
    const board = container.querySelector<HTMLButtonElement>('.board-testimonials')!
    expect(board.querySelectorAll('button, a')).toHaveLength(0)
    expect(container.querySelectorAll('.preview-testimonial-note')).toHaveLength(8)
    expect(container.querySelectorAll('.preview-testimonial-row')).toHaveLength(2)
    expect(container.querySelector('.board-preview-testimonials')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelectorAll('.preview-testimonial-corner, .preview-testimonial-link')).toHaveLength(0)
  })

  it('does not close the board when a gesture is a drag', () => {
    vi.useFakeTimers()
    act(() => container.querySelector<HTMLButtonElement>('.board-testimonials')!.click())
    act(() => vi.advanceTimersByTime(2000))
    const stage = container.querySelector<HTMLElement>('.stage')!
    const scene = container.querySelector<HTMLElement>('.scene')!
    const originalX = scene.style.getPropertyValue('--camera-x')
    const savedCenter = window.history.state.roomCenter
    stage.setPointerCapture = () => {}
    act(() => {
      scene.dispatchEvent(new TestPointerEvent('pointerdown', { bubbles: true, clientX: 100, clientY: 400, pointerId: 1 }))
      stage.dispatchEvent(new TestPointerEvent('pointermove', { bubbles: true, clientX: 150, clientY: 400, pointerId: 1 }))
      stage.dispatchEvent(new TestPointerEvent('pointerup', { bubbles: true, clientX: 150, clientY: 400, pointerId: 1 }))
      scene.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    })
    expect(window.location.pathname).toBe('/testimonials')
    expect(scene.style.getPropertyValue('--camera-x')).not.toBe(originalX)
    expect(window.history.state.roomCenter).toBe(savedCenter)
  })

  it('shows all supplied testimonials in two rows without cycling', () => {
    act(() => container.querySelector<HTMLButtonElement>('.board-testimonials')!.click())
    const rows = container.querySelectorAll('.testimonial-row')
    expect(Array.from(rows, (row) => row.querySelectorAll('.testimonial-print').length)).toEqual([4, 4])
    const cards = container.querySelectorAll<HTMLElement>('.testimonial-print')
    expect(Array.from(cards, (card) => card.querySelector('.testimonial-author')?.firstChild?.textContent)).toEqual(testimonials.map((item) => item.name))
    expect(cards[0].querySelector('img')?.getAttribute('alt')).toBe('')
    expect(cards[0].querySelector('img')?.getAttribute('src')).toBe(testimonials[0].boardPhoto)
    expect(cards[0].querySelector('.testimonial-subtitle')?.nextElementSibling?.className).toBe('testimonial-author')
    expect(cards[0].querySelector('.testimonial-arrow')).toBeNull()
    expect(cards[0].querySelector('a')?.getAttribute('aria-label')).toBe("View Krzysztof Krzeszowski's LinkedIn profile")
    expect(cards[0].querySelector('a')?.getAttribute('href')).toBe(testimonials[0].linkedin)
    expect(cards[0].querySelector('a')?.getAttribute('target')).toBe('_blank')
    expect(cards[0].querySelector('a')?.getAttribute('rel')).toBe('noopener noreferrer')
    expect(cards[1].querySelector('a')).toBeNull()
    expect(container.querySelector('.testimonial-list button')).toBeNull()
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

  it('uses only verbatim excerpts and exposes one link per linked print', () => {
    act(() => root.render(<TestimonialBoard items={testimonials} />))
    const cards = container.querySelectorAll<HTMLElement>('.testimonial-print')
    cards.forEach((card, index) => {
      const excerpt = card.querySelector('.testimonial-subtitle')!.textContent!
      expect(testimonials[index].quote).toContain(excerpt)
      expect(excerpt).toBe(testimonials[index].boardExcerpt)
      expect(card.querySelectorAll('a')).toHaveLength(testimonials[index].linkedin ? 1 : 0)
    })
    expect(container.querySelectorAll('.testimonial-hanger > .testimonial-mobile-string')).toHaveLength(8)
    expect(container.querySelector('.testimonial-list button, .testimonial-list blockquote')).toBeNull()
  })

  it('handles empty, short, unbroken and missing-photo content', () => {
    act(() => root.render(<TestimonialBoard items={[]} />))
    expect(container.querySelector('.empty-note')).not.toBeNull()
    const quote = `Start ${'😀unbroken'.repeat(100)} end`
    act(() => root.render(<TestimonialBoard items={[{ name: 'Test Person', quote, highlight: 'end' }, { name: 'Short Quote', quote: 'Fine.' }]} />))
    const cards = container.querySelectorAll<HTMLElement>('.testimonial-print')
    expect(cards[0].querySelector('.testimonial-print-photo')?.textContent).toBe('TP')
    expect(cards[0].querySelector('a')).toBeNull()
    expect(cards[1].querySelector('.testimonial-subtitle')?.textContent).toBe('Fine.')
    expect(cards[0].querySelector('.testimonial-subtitle')?.textContent).toBe(quote)
    act(() => root.render(<TestimonialBoard items={[{ name: 'Test Person', quote: 'An honest quote.', boardExcerpt: 'fabricated' }]} />))
    expect(container.querySelector('.testimonial-subtitle')?.textContent).toBe('An honest quote.')
  })

  it('reveals the attribution when focusing a card taller than the scroll viewport', () => {
    let frame: FrameRequestCallback | undefined
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { frame = callback; return 1 })
    vi.stubGlobal('cancelAnimationFrame', () => {})
    act(() => root.render(<TestimonialBoard items={testimonials.slice(0, 1)} />))
    const list = container.querySelector<HTMLElement>('.testimonial-list')!
    const link = container.querySelector<HTMLAnchorElement>('.testimonial-print-content')!
    const author = link.querySelector<HTMLElement>('.testimonial-author')!
    const rect = (top: number, bottom: number) => ({ top, bottom, height: bottom - top, left: 0, right: 100, width: 100, x: 0, y: top, toJSON: () => ({}) })
    Object.defineProperty(list, 'clientHeight', { value: 100 })
    vi.spyOn(list, 'getBoundingClientRect').mockReturnValue(rect(0, 100))
    vi.spyOn(link, 'getBoundingClientRect').mockReturnValue(rect(-50, 150))
    vi.spyOn(author, 'getBoundingClientRect').mockReturnValue(rect(120, 140))
    act(() => link.focus())
    expect(frame).toBeDefined()
    act(() => frame!(0))
    expect(list.scrollTop).toBe(40)
  })

  it('animates the camera into the testimonials board like the other boards', () => {
    const scene = container.querySelector<HTMLElement>('.scene')!
    const before = scene.style.transform
    act(() => container.querySelector<HTMLButtonElement>('.board-testimonials')!.click())
    expect(scene.style.transform).toBe(before)
    expect(parseFloat(scene.style.getPropertyValue('--camera-duration'))).toBeGreaterThan(0)
  })

  it('moves cards only for a nearby mouse and resets on leaving', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: false }))
    act(() => root.render(<TestimonialBoard items={testimonials.slice(0, 1)} />))
    const list = container.querySelector<HTMLElement>('.testimonial-list')!
    const card = container.querySelector<HTMLElement>('.testimonial-print')!
    vi.spyOn(card, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100, x: 0, y: 0, toJSON: () => ({}) })
    const move = (pointerType: string) => {
      const event = new TestPointerEvent('pointermove', { bubbles: true, clientX: 100, clientY: 50, pointerId: 1 })
      Object.defineProperty(event, 'pointerType', { value: pointerType })
      act(() => list.dispatchEvent(event))
    }
    move('touch')
    expect(card.style.getPropertyValue('--swing')).toBe('')
    move('mouse')
    expect(card.style.getPropertyValue('--swing')).not.toBe('0deg')
    act(() => list.dispatchEvent(new TestPointerEvent('pointerout', { bubbles: true, pointerId: 1 })))
    expect(card.style.getPropertyValue('--swing')).toBe('')
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }))
    move('mouse')
    expect(card.style.getPropertyValue('--swing')).toBe('')
  })
})
