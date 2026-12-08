import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { testimonials } from './content'
import type { Testimonial } from './content'
import { TestimonialCard } from './TestimonialCard'

const STORAGE_KEY = 'testimonial-image-draft-v1'
const PAPER = '#f4f2eb'
type Draft = { testimonial: Testimonial; accent: string; background: string }
const initialDraft: Draft = { testimonial: { ...testimonials[5] }, accent: '#373831', background: '#242522' }

export function contrast(first: string, second: string) {
  const luminance = (hex: string) => {
    const values = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255)
      .map((value) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
    return values[0] * .2126 + values[1] * .7152 + values[2] * .0722
  }
  const [a, b] = [luminance(first), luminance(second)].sort((x, y) => y - x)
  return (a + .05) / (b + .05)
}

export function validLinkedIn(value: string) {
  if (!value) return true
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && (url.hostname === 'linkedin.com' || url.hostname.endsWith('.linkedin.com')) && /^\/in\/[^/]+(?:\/|$)/i.test(url.pathname)
  } catch {
    return false
  }
}

export function TestimonialEditor() {
  const [draft, setDraft] = useState<Draft>(initialDraft)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [exporting, setExporting] = useState(false)
  const [overflow, setOverflow] = useState(false)
  const [scale, setScale] = useState(1)
  const [resolution, setResolution] = useState('1')
  const viewport = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const photoInput = useRef<HTMLInputElement>(null)
  const { testimonial, accent, background } = draft

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed: unknown = JSON.parse(saved)
        if (typeof parsed === 'object' && parsed !== null && 'testimonial' in parsed && 'accent' in parsed && 'background' in parsed &&
            typeof parsed.testimonial === 'object' && parsed.testimonial !== null && 'name' in parsed.testimonial && typeof parsed.testimonial.name === 'string' &&
            'quote' in parsed.testimonial && typeof parsed.testimonial.quote === 'string' &&
            (!('role' in parsed.testimonial) || typeof parsed.testimonial.role === 'string') &&
            (!('highlight' in parsed.testimonial) || typeof parsed.testimonial.highlight === 'string') &&
            (!('photo' in parsed.testimonial) || typeof parsed.testimonial.photo === 'string') &&
            (!('linkedin' in parsed.testimonial) || typeof parsed.testimonial.linkedin === 'string') &&
            typeof parsed.accent === 'string' && /^#[\da-f]{6}$/i.test(parsed.accent) &&
            typeof parsed.background === 'string' && /^#[\da-f]{6}$/i.test(parsed.background)) {
          setDraft({
            testimonial: {
              name: parsed.testimonial.name, quote: parsed.testimonial.quote,
              role: 'role' in parsed.testimonial && typeof parsed.testimonial.role === 'string' ? parsed.testimonial.role : undefined,
              highlight: 'highlight' in parsed.testimonial && typeof parsed.testimonial.highlight === 'string' ? parsed.testimonial.highlight : undefined,
              photo: 'photo' in parsed.testimonial && typeof parsed.testimonial.photo === 'string' ? parsed.testimonial.photo : undefined,
              linkedin: 'linkedin' in parsed.testimonial && typeof parsed.testimonial.linkedin === 'string' ? parsed.testimonial.linkedin : undefined,
            },
            accent: parsed.accent, background: parsed.background,
          })
        } else {
          setError('The saved draft is invalid. The default testimonial is shown instead.')
        }
      }
    } catch {
      setError('The saved draft could not be read. The default testimonial is shown instead.')
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
    } catch {
      setError('The draft could not be saved in this browser. Export or copy your changes before leaving.')
    }
  }, [draft, ready])

  useLayoutEffect(() => {
    const element = viewport.current
    if (!element) return
    const observer = new ResizeObserver(() => setScale(Math.min(1, element.clientWidth / 1200)))
    observer.observe(element)
    setScale(Math.min(1, element.clientWidth / 1200))
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const card = frame.current?.querySelector<HTMLElement>('.testimonial-card')
    if (!card) return
    const check = () => setOverflow(card.scrollHeight > card.clientHeight || card.scrollWidth > card.clientWidth)
    check()
    void document.fonts.ready.then(check)
  }, [draft])

  const update = (key: keyof Testimonial, value: string) => setDraft((current) => ({
    ...current, testimonial: { ...current.testimonial, [key]: value },
  }))
  const accentValid = contrast(accent, PAPER) >= 4.5
  const linkValid = validLinkedIn(testimonial.linkedin ?? '')
  const highlightValid = !testimonial.highlight || testimonial.quote.endsWith(testimonial.highlight)
  const canExport = accentValid && linkValid && highlightValid && !overflow && Boolean(testimonial.name.trim() && testimonial.quote.trim())

  const readPhoto = (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      setError('Choose an image smaller than 5 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') update('photo', reader.result)
    }
    reader.onerror = () => setError('The photo could not be read.')
    reader.readAsDataURL(file)
  }

  const exportImage = async () => {
    if (!frame.current || !canExport) return
    setExporting(true)
    setError('')
    try {
      await document.fonts.load('36px "Instrument Serif"')
      await document.fonts.load('italic 36px "Instrument Serif"')
      await document.fonts.ready
      await Promise.all(Array.from(frame.current.querySelectorAll('img')).map((image) => image.decode()))
      const { toPng } = await import('html-to-image')
      const data = await toPng(frame.current, { width: 1200, height: 675, pixelRatio: Number(resolution) })
      const link = document.createElement('a')
      link.href = data
      link.download = `testimonial-${resolution}x.png`
      link.click()
    } catch (reason) {
      setError(`Could not export the image: ${reason instanceof Error ? reason.message : String(reason)}`)
    } finally {
      setExporting(false)
    }
  }

  return (
    <main className="editor">
      <header><h1>Testimonial image editor</h1><p>Local draft and image export only. Changes do not update the website.</p></header>
      <div className="editor-layout">
        <form className="editor-controls" onSubmit={(event) => event.preventDefault()}>
          <label>Start with a testimonial
            <select defaultValue="" onChange={(event) => {
              const item = testimonials[Number(event.target.value)]
              if (item) setDraft((current) => ({ ...current, testimonial: { ...item } }))
            }}>
              <option value="" disabled>Choose a testimonial</option>
              {testimonials.map((item, index) => <option value={index} key={item.name}>{item.name}</option>)}
            </select>
          </label>
          <label>Quote <textarea value={testimonial.quote} maxLength={200} onChange={(event) => update('quote', event.target.value)} /></label>
          <label>Highlighted closing phrase <input value={testimonial.highlight ?? ''} onChange={(event) => update('highlight', event.target.value)} /></label>
          <label>Name <input value={testimonial.name} maxLength={100} onChange={(event) => update('name', event.target.value)} /></label>
          <label>Role and company <input value={testimonial.role ?? ''} maxLength={100} onChange={(event) => update('role', event.target.value)} /></label>
          <label>LinkedIn profile or recommendation URL <input type="url" value={testimonial.linkedin ?? ''} onChange={(event) => update('linkedin', event.target.value)} /></label>
          <label>Photo <input ref={photoInput} type="file" accept="image/*" onChange={(event) => readPhoto(event.target.files?.[0])} /></label>
          <button type="button" onClick={() => { update('photo', ''); if (photoInput.current) photoInput.current.value = '' }}>Remove photo</button>
          <fieldset><legend>Accent colour</legend><div className="editor-colours">
            {['#373831', '#000000', '#555650'].map((colour) => <button key={colour} type="button" className="editor-swatch" style={{ background: colour }} aria-label={`Set accent to ${colour}`} aria-pressed={accent === colour} onClick={() => setDraft((current) => ({ ...current, accent: colour }))} />)}
            <label>Custom <input type="color" value={accent} onChange={(event) => setDraft((current) => ({ ...current, accent: event.target.value }))} /></label>
          </div></fieldset>
          <fieldset><legend>Background colour</legend><div className="editor-colours">
            {['#242522', '#494a45', '#d2d0c8'].map((colour) => <button key={colour} type="button" className="editor-swatch" style={{ background: colour }} aria-label={`Set background to ${colour}`} aria-pressed={background === colour} onClick={() => setDraft((current) => ({ ...current, background: colour }))} />)}
            <label>Custom <input type="color" value={background} onChange={(event) => setDraft((current) => ({ ...current, background: event.target.value }))} /></label>
          </div></fieldset>
          <label>PNG resolution <select value={resolution} onChange={(event) => setResolution(event.target.value)}><option value="1">1200 × 675</option><option value="2">2400 × 1350 (2×)</option></select></label>
          {!accentValid && <p className="editor-error">Choose an accent with at least 4.5:1 contrast against the paper.</p>}
          {!linkValid && <p className="editor-error">Enter a LinkedIn profile or recommendation URL, or leave it empty.</p>}
          {!highlightValid && <p className="editor-error">The highlighted phrase must match the end of the quote.</p>}
          {(!testimonial.name.trim() || !testimonial.quote.trim()) && <p className="editor-error">Name and quote are required.</p>}
          {overflow && <p className="editor-error">The content does not fit the image. Shorten the text before exporting.</p>}
          {error && <p className="editor-error" role="alert">{error}</p>}
          <button type="button" disabled={!canExport || exporting} onClick={() => void exportImage()}>{exporting ? 'Exporting…' : 'Download PNG'}</button>
        </form>
        <section className="editor-preview" aria-label="Image preview">
          <p>Image preview · 1200 × 675</p>
          <div className="editor-viewport" ref={viewport} style={{ height: 675 * scale }}>
            <div className="editor-preview-scale" style={{ transform: `scale(${scale})` }}>
              <div className="export-frame" ref={frame} style={{ '--testimonial-accent': accentValid ? accent : initialDraft.accent, background } as CSSProperties}>
                <div className="export-sheet"><TestimonialCard testimonial={testimonial} /></div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
