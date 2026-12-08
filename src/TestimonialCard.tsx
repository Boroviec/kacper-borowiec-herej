import type { Testimonial } from './content'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import './testimonial-card.css'

export function TestimonialCard({ testimonial, mini = false, decorative = false }: { testimonial: Testimonial; mini?: boolean; decorative?: boolean }) {
  const { name, quote, highlight, role, photo, linkedin } = testimonial
  const highlighted = highlight && quote.endsWith(highlight) ? highlight : ''
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  const linkLabel = linkedin?.includes('/in/') ? `View ${name}'s LinkedIn profile` : `View ${name}'s recommendation on LinkedIn`
  const link = linkedin && (decorative
    ? <span className="testimonial-link">{mini ? 'LinkedIn ↗' : <><span className="linkedin-mark" aria-hidden="true">in</span> LinkedIn</>}</span>
    : <a className="testimonial-link" href={linkedin} target="_blank" rel="noopener noreferrer" aria-label={linkLabel}>{mini ? 'LinkedIn ↗' : <><span className="linkedin-mark" aria-hidden="true">in</span> LinkedIn</>}</a>)

  return (
    <figure className={`testimonial-card${mini ? ' testimonial-card-mini' : ''}`}>
      <div className="testimonial-body">
        <span className="testimonial-opening" aria-hidden="true">“</span>
        <blockquote className="testimonial-quote">{highlighted ? <>{quote.slice(0, -highlighted.length)}<em>{highlighted}</em></> : quote}</blockquote>
        <figcaption className="testimonial-attribution">
          <span className="testimonial-avatar">
            {photo ? <img src={photo} alt={mini ? '' : name} /> : <span aria-hidden="true">{initials}</span>}
          </span>
          <span className="testimonial-person">
            <strong className="testimonial-author">{name}</strong>
            {role && <span className="testimonial-role">{role}</span>}
            {mini && link}
          </span>
          {!mini && link}
        </figcaption>
      </div>
    </figure>
  )
}
