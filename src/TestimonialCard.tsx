import type { Testimonial } from './content'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import './testimonial-card.css'

export function TestimonialCard({ testimonial, mini = false, decorative = false, onRead }: { testimonial: Testimonial; mini?: boolean; decorative?: boolean; onRead?: () => void }) {
  const { name, quote, highlight, role, photo, linkedin } = testimonial
  const highlighted = highlight && quote.endsWith(highlight) ? highlight : ''
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  const linkLabel = linkedin?.includes('/in/') ? `View ${name}'s LinkedIn profile` : `View ${name}'s recommendation on LinkedIn`

  return (
    <figure className={`testimonial-card${mini ? ' testimonial-card-mini' : ''}`}>
      <div className="testimonial-body">
        <span className="testimonial-opening" aria-hidden="true">“</span>
        <blockquote className="testimonial-quote">{onRead
          ? <button className="testimonial-quote-button" type="button" onClick={onRead} aria-label={`Read full recommendation from ${name}: ${quote}`}><span className="testimonial-quote-preview">{highlighted ? <>{quote.slice(0, -highlighted.length)}<em>{highlighted}</em></> : quote}</span></button>
          : highlighted ? <>{quote.slice(0, -highlighted.length)}<em>{highlighted}</em></> : quote}</blockquote>
        <figcaption className="testimonial-attribution">
          <span className="testimonial-avatar">
            {photo ? <img src={photo} alt={name} /> : <span aria-hidden="true">{initials}</span>}
          </span>
          <span className="testimonial-person">
            <strong className="testimonial-author">{name}</strong>
            {role && <span className="testimonial-role">{role}</span>}
          </span>
          {linkedin && (decorative
            ? <span className="testimonial-link"><span className="linkedin-mark" aria-hidden="true">in</span> LinkedIn</span>
            : <a className="testimonial-link" href={linkedin} target="_blank" rel="noopener noreferrer" aria-label={linkLabel}><span className="linkedin-mark" aria-hidden="true">in</span> LinkedIn</a>)}
        </figcaption>
      </div>
    </figure>
  )
}
