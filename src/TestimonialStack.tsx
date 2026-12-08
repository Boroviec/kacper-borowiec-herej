import { useLayoutEffect, useRef } from 'react'
import type { PointerEvent } from 'react'
import type { Testimonial } from './content'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'

export function TestimonialBoard({ items }: { items: Testimonial[] }) {
  const list = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const element = list.current
    if (!element) return
    let frame = 0
    const revealFocus = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const focused = document.activeElement
        if (!(focused instanceof HTMLElement) || !element.contains(focused) || focused === element) return
        const bounds = element.getBoundingClientRect()
        const target = focused.getBoundingClientRect()
        const scale = bounds.height / element.clientHeight
        if (!scale) return
        if (target.height > bounds.height || target.top < bounds.top) element.scrollTop += (target.top - bounds.top) / scale
        else if (target.bottom > bounds.bottom) element.scrollTop += (target.bottom - bounds.bottom) / scale
      })
    }
    const observer = new ResizeObserver(revealFocus)
    observer.observe(element)
    window.addEventListener('resize', revealFocus)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', revealFocus)
    }
  }, [items.length > 0])

  if (!items.length) return <p className="empty-note">Recommendations will appear here when they are ready to share.</p>

  const resetMotion = () => {
    list.current?.querySelectorAll<HTMLElement>('.testimonial-print').forEach((card) => card.style.removeProperty('--swing'))
  }
  const moveCards = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    event.currentTarget.querySelectorAll<HTMLElement>('.testimonial-print').forEach((card) => {
      const bounds = card.getBoundingClientRect()
      const x = event.clientX - (bounds.left + bounds.width / 2)
      const y = event.clientY - (bounds.top + bounds.height / 2)
      const distance = Math.hypot(Math.max(0, Math.abs(x) - bounds.width / 2), Math.max(0, Math.abs(y) - bounds.height / 2))
      const influence = Math.max(0, 1 - distance / 90)
      card.style.setProperty('--swing', `${Math.max(-1.5, Math.min(1.5, x / 100)) * influence}deg`)
    })
  }

  return (
    <div className="testimonial-list" role="region" aria-label="Testimonials" tabIndex={0} ref={list} onPointerMove={moveCards} onPointerLeave={resetMotion}>
      {Array.from({ length: Math.ceil(items.length / 4) }, (_, row) => (
        <div className="testimonial-row" key={row}>
          <svg className="testimonial-string" viewBox="0 0 400 28" preserveAspectRatio="none" aria-hidden="true"><path d="M 0 2 Q 200 48 400 2" /></svg>
          {items.slice(row * 4, row * 4 + 4).map((item) => <TestimonialPrint key={item.name} item={item} />)}
        </div>
      ))}
    </div>
  )
}

function TestimonialPrint({ item }: { item: Testimonial }) {
  const initials = item.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  const characters = Array.from(item.quote)
  const prefix = characters.slice(0, 32).join('')
  const lastSpace = prefix.lastIndexOf(' ')
  const excerpt = characters.length > 32 && lastSpace >= 16 ? prefix.slice(0, lastSpace) : prefix
  const linkLabel = item.linkedin?.includes('/in/') ? `View ${item.name}'s LinkedIn profile` : `View ${item.name}'s recommendation on LinkedIn`
  const content = <>
    <span className="testimonial-clip" aria-hidden="true" />
    <div className="testimonial-print-photo">
      {item.photo ? <img src={item.photo} alt="" draggable={false} /> : <span aria-hidden="true">{initials}</span>}
    </div>
    <strong className="testimonial-author">{item.name}{item.linkedin && <span className="testimonial-arrow" aria-hidden="true"> ↗</span>}</strong>
    {item.role && <span className="testimonial-role">{item.role}</span>}
    <p className="testimonial-subtitle">{excerpt}{excerpt.length < item.quote.length && '…'}</p>
  </>

  return (
    <article className="testimonial-print" aria-label={`Recommendation from ${item.name}`}>
      {item.linkedin
        ? <a className="testimonial-print-content" href={item.linkedin} target="_blank" rel="noopener noreferrer" aria-label={linkLabel}>{content}</a>
        : <div className="testimonial-print-content">{content}</div>}
    </article>
  )
}
