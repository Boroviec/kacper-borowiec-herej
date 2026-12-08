import { useId, useLayoutEffect, useRef, useState } from 'react'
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
        if (target.top < bounds.top) element.scrollTop += (target.top - bounds.top) / scale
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

  return (
    <div className="testimonial-list" role="region" aria-label="Testimonials" tabIndex={0} ref={list}>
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
  const [expanded, setExpanded] = useState(false)
  const quoteId = useId()
  const initials = item.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  const characters = Array.from(item.quote)
  const prefix = characters.slice(0, 32).join('')
  const lastSpace = prefix.lastIndexOf(' ')
  const excerpt = characters.length > 32 && lastSpace >= 16 ? prefix.slice(0, lastSpace) : prefix
  const highlighted = item.highlight && item.quote.endsWith(item.highlight) ? item.highlight : ''
  const linkLabel = item.linkedin?.includes('/in/') ? `View ${item.name}'s LinkedIn profile` : `View ${item.name}'s recommendation on LinkedIn`

  return (
    <article className="testimonial-print" aria-label={`Recommendation from ${item.name}`}>
      <span className="testimonial-clip" aria-hidden="true" />
      <div className="testimonial-print-photo">
        {item.photo ? <img src={item.photo} alt="" draggable={false} /> : <span aria-hidden="true">{initials}</span>}
      </div>
      <strong className="testimonial-author">{item.name}</strong>
      {item.role && <span className="testimonial-role">{item.role}</span>}
      <p className="testimonial-subtitle">{excerpt}{excerpt.length < item.quote.length && '…'}</p>
      {item.linkedin && <a className="testimonial-print-link" href={item.linkedin} target="_blank" rel="noopener noreferrer" aria-label={linkLabel}>LinkedIn ↗</a>}
      <button className="testimonial-expand" type="button" aria-expanded={expanded} aria-controls={quoteId} onClick={() => setExpanded(!expanded)}>{expanded ? 'Show less' : 'Read quote'}</button>
      <blockquote id={quoteId} className="testimonial-full-quote" hidden={!expanded}>
        {highlighted ? <>{item.quote.slice(0, -highlighted.length)}<em>{highlighted}</em></> : item.quote}
      </blockquote>
    </article>
  )
}
