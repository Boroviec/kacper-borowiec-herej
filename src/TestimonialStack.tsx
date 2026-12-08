import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { Testimonial } from './content'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import peelSound from './assets/sticky-note-peel.wav'

type Deck = { visible: number[]; remaining: number[]; peeling: (number | null)[] }

function playPeelSound() {
  try {
    const audio = new Audio(peelSound)
    audio.volume = 0.55
    void audio.play().catch((error: unknown) => console.warn('Could not play peel sound:', error))
  } catch (error) {
    console.warn('Could not play peel sound:', error)
  }
}

export function TestimonialBoard({ items, scale = 1 }: { items: Testimonial[]; scale?: number }) {
  const [deck, setDeck] = useState<Deck>(() => ({
    visible: items.slice(0, 4).map((_, index) => index),
    remaining: items.length === 1 ? [0] : items.slice(4).map((_, index) => index + 4),
    peeling: items.slice(0, 4).map(() => null),
  }))
  const deckRef = useRef(deck)
  const [announcement, setAnnouncement] = useState('')
  const updateDeck = (next: Deck) => {
    deckRef.current = next
    setDeck(next)
  }

  const peel = (slot: number) => {
    const current = deckRef.current
    if (current.peeling[slot] !== null) return
    const replacement = items.length === 2
      ? current.peeling.some((value) => value !== null) ? null : current.visible[1 - slot]
      : current.remaining[0] ?? null
    if (replacement === null) return
    updateDeck({
      ...current,
      remaining: items.length === 2 ? current.remaining : current.remaining.slice(1),
      peeling: current.peeling.map((value, index) => index === slot ? replacement : value),
    })
    playPeelSound()
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) finishPeel(slot)
  }

  const finishPeel = (slot: number) => {
    const current = deckRef.current
    const replacement = current.peeling[slot]
    if (replacement === null) return
    const visible = items.length === 2
      ? [current.visible[1], current.visible[0]]
      : current.visible.map((value, index) => index === slot ? replacement : value)
    const peeling = current.peeling.map((value, index) => index === slot ? null : value)
    let remaining = current.remaining
    if (items.length !== 2 && remaining.length === 0 && peeling.every((value) => value === null)) {
      remaining = items.length === 1 ? [0] : items.map((_, index) => index).filter((index) => !visible.includes(index))
    }
    updateDeck({
      visible,
      remaining,
      peeling,
    })
    setAnnouncement(`Recommendation from ${items[visible[slot]].name}`)
  }

  if (items.length === 0) {
    return <p className="empty-note">Recommendations will appear here when they are ready to share.</p>
  }

  return (
    <div className="testimonial-list" role="region" aria-label="Testimonials" tabIndex={0}>
      <span className="testimonial-announcement" role="status" aria-live="polite">{announcement}</span>
      {deck.visible.map((item, slot) => {
        const next = items.length === 2
          ? deck.peeling.some((value) => value !== null) ? null : deck.visible[1 - slot]
          : deck.remaining[0] ?? null
        const underneath = deck.peeling[slot] ?? next
        return (
          <TestimonialStack key={slot} current={items[item]} scale={scale}
            underneath={underneath === null ? null : items[underneath]}
            peeling={deck.peeling[slot] !== null} canPeel={next !== null}
            onPeel={() => peel(slot)} onFinish={() => finishPeel(slot)} />
        )
      })}
    </div>
  )
}

function TestimonialStack({ current, underneath, scale, peeling, canPeel, onPeel, onFinish }: {
  current: Testimonial
  underneath: Testimonial | null
  scale: number
  peeling: boolean
  canPeel: boolean
  onPeel: () => void
  onFinish: () => void
}) {
  const [offset, setOffset] = useState(0)
  const pointer = useRef<{ id: number; x: number } | null>(null)
  const suppressClick = useRef(false)
  const finishRef = useRef(onFinish)
  const nextButton = useRef<HTMLButtonElement>(null)
  const expandButton = useRef<HTMLButtonElement>(null)
  const [expanded, setExpanded] = useState(false)
  const quoteId = useId()
  const { name, quote, highlight, role, photo, linkedin } = current
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  const cutoff = 64
  const characters = Array.from(quote)
  const prefix = characters.slice(0, cutoff).join('')
  const lastSpace = prefix.lastIndexOf(' ')
  const excerpt = characters.length > cutoff && lastSpace >= cutoff / 2 ? prefix.slice(0, lastSpace) : prefix
  const isShortened = excerpt.length < quote.length
  const displayedQuote = expanded || !isShortened ? quote : excerpt
  const highlighted = highlight && displayedQuote.endsWith(highlight) ? highlight : ''
  finishRef.current = onFinish

  useLayoutEffect(() => {
    setExpanded(false)
  }, [current])

  useLayoutEffect(() => {
    if (document.activeElement === nextButton.current) nextButton.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [current, expanded])

  useLayoutEffect(() => {
    if (document.activeElement === expandButton.current) expandButton.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [expanded])

  useEffect(() => {
    if (!peeling) return
    const timer = window.setTimeout(() => finishRef.current(), 450)
    return () => window.clearTimeout(timer)
  }, [peeling])

  return (
    <section className={`testimonial-stack${expanded ? ' is-expanded' : ''}`} aria-label={`Recommendation from ${current.name}`}>
      {underneath && (
        <div className="testimonial-note testimonial-note-under" aria-hidden="true" />
      )}
      <div
        className={`testimonial-note${peeling ? ' is-peeling' : ''}${canPeel && !peeling ? ' can-peel' : ''}`}
        style={peeling || offset === 0 ? undefined : { transform: `translateX(${offset / scale}px) rotate(${offset / 35}deg)` }}
        onAnimationEnd={(event) => {
          if (event.animationName === 'testimonial-peel') onFinish()
        }}
        onPointerDown={(event) => {
          if (event.button !== 0 || (event.target as HTMLElement).closest('a, button, .testimonial-quote') || !canPeel || peeling) return
          suppressClick.current = false
          pointer.current = { id: event.pointerId, x: event.clientX }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          if (pointer.current?.id === event.pointerId) setOffset(Math.max(-120, Math.min(120, event.clientX - pointer.current.x)))
        }}
        onPointerUp={(event) => {
          if (pointer.current?.id !== event.pointerId) return
          if (Math.abs(event.clientX - pointer.current.x) > 40) {
            suppressClick.current = true
            onPeel()
          }
          pointer.current = null
          setOffset(0)
        }}
        onPointerCancel={() => { pointer.current = null; setOffset(0) }}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('a, button')) return
          if (suppressClick.current && event.detail !== 0) {
            suppressClick.current = false
            return
          }
          suppressClick.current = false
          if ((event.target as HTMLElement).closest('.testimonial-quote')) return
          if (canPeel && !peeling) onPeel()
        }}
      >
        <figure className="testimonial-print">
          <div className="testimonial-print-photo">
            {photo ? <img src={photo} alt="" draggable={false} /> : <span aria-hidden="true">{initials}</span>}
          </div>
          <blockquote className="testimonial-quote" id={quoteId}>
            {highlighted ? <>{displayedQuote.slice(0, -highlighted.length)}<em>{highlighted}</em></> : displayedQuote}{!expanded && isShortened && '…'}
          </blockquote>
          <figcaption className="testimonial-print-person">
            <strong className="testimonial-author">{name}</strong>
            {role && <span className="testimonial-role">{role}</span>}
            {linkedin && <a className="testimonial-link" href={linkedin} target="_blank" rel="noopener noreferrer" aria-label={linkedin.includes('/in/') ? `View ${name}'s LinkedIn profile` : `View ${name}'s recommendation on LinkedIn`}>LinkedIn ↗</a>}
          </figcaption>
          {isShortened && <button ref={expandButton} className="testimonial-expand" type="button" aria-expanded={expanded} aria-controls={quoteId} onClick={() => setExpanded(!expanded)}>{expanded ? 'Show less' : 'Read full quote'}</button>}
        </figure>
      </div>
      <button ref={nextButton} type="button" className="testimonial-peel" onClick={onPeel}
        aria-label={`Next recommendation after ${current.name}`}
        aria-disabled={!canPeel || peeling}>Next <span aria-hidden="true">→</span></button>
    </section>
  )
}
