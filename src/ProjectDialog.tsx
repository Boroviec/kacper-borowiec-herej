import { useEffect, useRef } from 'react'
import { projects } from './content'
import type { Project } from './content'
import { caseStudies } from './case-studies'

export function ProjectDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const dialog = useRef<HTMLDivElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const content = projects[project]
  const study = caseStudies[project]

  useEffect(() => {
    close.current?.focus()
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
      if (event.key !== 'Tab' || !dialog.current) return
      const focusable = Array.from(dialog.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose, project])

  return (
    <div className="dialog-backdrop">
      <div className="project-dialog" ref={dialog} role="dialog" aria-modal="true" aria-labelledby="project-title">
        <div className="dialog-bar">
          <span>PROJECT / {content.name.toUpperCase()}</span>
          <button ref={close} type="button" onClick={onClose} aria-label="Close article">Close <span aria-hidden="true">×</span></button>
        </div>
        <article className="article-content" tabIndex={0} aria-label={`${content.name} article`}>
          <p className="article-kicker">A closer look / {content.name}</p>
          <h2 id="project-title">{study?.title ?? content.name}</h2>
          <p className="article-lead">{study?.role ?? content.description}</p>
          {study ? (
            <>
              <img className="article-hero" src={study.hero.src} alt={study.hero.alt} />
              {study.prototype && <p><a className="article-prototype" href={study.prototype} target="_blank" rel="noopener noreferrer">View live prototype <span aria-hidden="true">↗</span></a></p>}
              {study.sections.map((section) => (
                <section className="article-section" key={section.title}>
                  <p className="article-kicker">{section.phase}</p>
                  <h3>{section.title}</h3>
                  <p>{section.body}</p>
                  {section.findings && <ul>{section.findings.map((finding) => <li key={finding}>{finding}</li>)}</ul>}
                  {section.images && (
                    <div className={`article-images${section.images.length === 3 ? ' article-images-three' : ''}`}>
                      {section.images.map((image) => (
                        <figure key={image.src}>
                          <a href={image.src} target="_blank" rel="noopener noreferrer" aria-label={`Open image: ${image.alt} (new tab)`}>
                            <img src={image.src} alt={image.alt} loading="lazy" decoding="async" />
                          </a>
                          {image.caption && <figcaption>{image.caption}</figcaption>}
                        </figure>
                      ))}
                    </div>
                  )}
                </section>
              ))}
            </>
          ) : (
            <>
              {content.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {content.paragraphs.length > 0 && <p className="article-source">From the supplied CV. A full project article is coming soon.</p>}
            </>
          )}
        </article>
      </div>
    </div>
  )
}
