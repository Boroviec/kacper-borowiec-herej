import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Testimonial } from './content'
import { TestimonialCard } from './TestimonialCard'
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

export function TestimonialBoard({ items, scale = 1, active = true }: { items: Testimonial[]; scale?: number; active?: boolean }) {
  const [deck, setDeck] = useState<Deck>(() => ({
    visible: items.slice(0, 2).map((_, index) => index),
    remaining: items.length === 1 ? [0] : items.slice(2).map((_, index) => index + 2),
    peeling: items.slice(0, 2).map(() => null),
  }))
  const deckRef = useRef(deck)
  const [reading, setReading] = useState<number | null>(null)

  useEffect(() => {
    if (!active) setReading(null)
  }, [active])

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
  }

  if (items.length === 0) {
    return <p className="empty-note">Recommendations will appear here when they are ready to share.</p>
  }

  return (
    <>
      <div className="testimonial-list" role="region" aria-label="Testimonials">
        <p className="testimonial-hint">Select a quote to read · Next for more</p>
        {deck.visible.map((item, slot) => {
          const next = items.length === 2
            ? deck.peeling.some((value) => value !== null) ? null : deck.visible[1 - slot]
            : deck.remaining[0] ?? null
          const underneath = deck.peeling[slot] ?? next
          return (
            <TestimonialStack key={slot} current={items[item]} scale={scale}
              underneath={underneath === null ? null : items[underneath]}
              peeling={deck.peeling[slot] !== null} canPeel={next !== null}
              onPeel={() => peel(slot)} onFinish={() => finishPeel(slot)} onRead={() => setReading(item)} />
          )
        })}
      </div>
      {active && reading !== null && <TestimonialDialog items={items} index={reading} onNavigate={setReading} onClose={() => setReading(null)} />}
    </>
  )
}

function TestimonialStack({ current, underneath, scale, peeling, canPeel, onPeel, onFinish, onRead }: {
  current: Testimonial
  underneath: Testimonial | null
  scale: number
  peeling: boolean
  canPeel: boolean
  onPeel: () => void
  onFinish: () => void
  onRead: () => void
}) {
  const [offset, setOffset] = useState(0)
  const pointer = useRef<{ id: number; x: number } | null>(null)
  const suppressClick = useRef(false)
  const finishRef = useRef(onFinish)
  const [note, compact] = useCompactNote(current, scale)
  const [underNote, underCompact] = useCompactNote(underneath, scale)
  finishRef.current = onFinish

  useEffect(() => {
    if (!peeling) return
    const timer = window.setTimeout(() => finishRef.current(), 700)
    return () => window.clearTimeout(timer)
  }, [peeling])

  return (
    <section className="testimonial-stack" aria-label={`Recommendation from ${current.name}`}>
      {underneath && (
        <div ref={underNote} className={`testimonial-note testimonial-note-under${underCompact ? ' is-compact' : ''}`} aria-hidden="true">
          <TestimonialCard testimonial={underneath} mini decorative />
          <span className="testimonial-read">Read quote</span>
        </div>
      )}
      <div
        ref={note}
        className={`testimonial-note${compact ? ' is-compact' : ''}${peeling ? ' is-peeling' : ''}${canPeel && !peeling ? ' can-peel' : ''}`}
        style={peeling || offset === 0 ? undefined : { transform: `translateX(${offset / scale}px) rotate(${offset / 35}deg)` }}
        onAnimationEnd={(event) => {
          if (event.animationName === 'testimonial-peel') onFinish()
        }}
        onPointerDown={(event) => {
          if (event.button !== 0 || (event.target as HTMLElement).closest('a, button') || !canPeel || peeling) return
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
          if (canPeel && !peeling) onPeel()
        }}
      >
        <TestimonialCard testimonial={current} mini onRead={onRead} />
        <button type="button" className="testimonial-read" onClick={onRead} aria-label={`Read recommendation from ${current.name}`}>Read quote</button>
        <button type="button" className="testimonial-peel" onClick={onPeel}
          aria-label={`Next recommendation after ${current.name}`}
          aria-disabled={!canPeel || peeling}>Next <span aria-hidden="true">→</span></button>
      </div>
    </section>
  )
}

function useCompactNote(item: Testimonial | null, scale: number) {
  const note = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)

  useLayoutEffect(() => {
    setCompact(false)
  }, [item, scale])

  useLayoutEffect(() => {
    const element = note.current
    if (!element || !item || compact) return
    const body = element.querySelector<HTMLElement>('.testimonial-body')
    const quote = element.querySelector<HTMLElement>('.testimonial-quote')
    if (!body || !quote || getComputedStyle(quote).display === 'none') return
    const check = () => {
      const bottomPadding = parseFloat(getComputedStyle(element).paddingBottom) || 0
      if (body.scrollHeight > element.clientHeight - bottomPadding ||
          body.scrollWidth > element.clientWidth) {
        setCompact(true)
      }
    }
    check()
    let cancelled = false
    void document.fonts?.ready.then(() => { if (!cancelled) check() })
    return () => { cancelled = true }
  }, [item, scale, compact])

  return [note, compact] as const
}

function TestimonialDialog({ items, index, onNavigate, onClose }: {
  items: Testimonial[]
  index: number
  onNavigate: (index: number) => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const closeRef = useRef(onClose)
  const current = items[index]
  closeRef.current = onClose

  useEffect(() => {
    content.current?.scrollTo?.(0, 0)
  }, [index])

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const app = document.querySelector<HTMLElement>('.app')
    if (app) app.inert = true
    close.current?.focus()
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeRef.current()
      } else if (event.key === 'Tab' && dialog.current) {
        const focusable = Array.from(dialog.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex="0"]'))
        if (event.shiftKey && document.activeElement === focusable[0]) {
          event.preventDefault()
          focusable[focusable.length - 1]?.focus()
        } else if (!event.shiftKey && document.activeElement === focusable[focusable.length - 1]) {
          event.preventDefault()
          focusable[0]?.focus()
        }
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('keydown', handleKey)
      if (app) app.inert = false
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])

  return createPortal(
    <div className="dialog-backdrop" onClick={(event) => event.stopPropagation()}>
      <div className="testimonial-dialog" role="dialog" aria-modal="true" aria-label={`Recommendation from ${current.name}`} ref={dialog}>
        <div className="dialog-bar">
          <span>Kind words <span className="testimonial-count">{String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span></span>
          <button ref={close} type="button" onClick={onClose} aria-label="Close recommendation">Close <span aria-hidden="true">×</span></button>
        </div>
        <div className="testimonial-dialog-content" ref={content} tabIndex={0} aria-live="polite" aria-atomic="true">
          <TestimonialCard testimonial={current} />
        </div>
        {items.length > 1 && (
          <nav className="testimonial-navigation" aria-label="Browse recommendations">
            <button type="button" onClick={() => onNavigate((index - 1 + items.length) % items.length)}>
              <span aria-hidden="true">←</span> Previous
            </button>
            <span>More kind words</span>
            <button type="button" onClick={() => onNavigate((index + 1) % items.length)}>
              Next <span aria-hidden="true">→</span>
            </button>
          </nav>
        )}
      </div>
    </div>,
    document.body,
  )
}
