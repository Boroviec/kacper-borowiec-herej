import { useEffect, useState } from 'react'
import { caseStudies } from '../case-studies'
import { caseStudyProjects, interactive, moreProjects, posts as defaultPosts, profile, projects } from './data'
import type { PortfolioProject, Post } from './data'

const legacySlugs: Record<string, string> = { mydarize: 'darize', 'time-reporting': 'darize', falk: 'falck' }

type Page = { kind: 'home' } | { kind: 'project'; project: PortfolioProject } | { kind: 'post'; post: Post } | { kind: 'not-found' }

export function pageFromPath(path: string, posts: Post[], base = import.meta.env.BASE_URL): Page {
  const prefix = base.replace(/\/$/, '')
  if (prefix && path !== prefix && !path.startsWith(`${prefix}/`)) return { kind: 'not-found' }
  path = path.slice(prefix.length).replace(/\/+$/, '') || '/'
  if (path === '/' || path === '/index.html') return { kind: 'home' }
  const slug = path.match(/^\/projects\/([^/]+)$/)?.[1]
  const project = slug && caseStudyProjects.find((item) => item.slug === (legacySlugs[slug] ?? slug))
  if (project) return { kind: 'project', project }
  const postSlug = path.match(/^\/blog\/([^/]+)$/)?.[1]
  const post = postSlug && posts.find((item) => item.slug === postSlug)
  return post ? { kind: 'post', post } : { kind: 'not-found' }
}

const href = (path = '') => `${import.meta.env.BASE_URL}${path}`

export function Portfolio({ path = window.location.pathname, posts = defaultPosts }: { path?: string; posts?: Post[] }) {
  const page = pageFromPath(path, posts)
  const title = page.kind === 'project' ? page.project.title : page.kind === 'post' ? page.post.title : page.kind === 'not-found' ? 'Page not found' : ''
  document.title = title ? `${title} — ${profile.name}` : `${profile.name} — ${profile.role}`

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="container nav">
          <a className="brand" href={href()}>{profile.name}</a>
          <nav aria-label="Main">
            <a href={`${href()}#projects`}>Projects</a>
            {posts.length > 0 && <a href={`${href()}#blog`}>Blog</a>}
            <a href={profile.cv.href} download={profile.cv.filename}>CV</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
      </header>
      <main id="main">
        {page.kind === 'home' && <Home posts={posts} />}
        {page.kind === 'project' && <ProjectPage project={page.project} />}
        {page.kind === 'post' && <PostPage post={page.post} />}
        {page.kind === 'not-found' && (
          <section className="container page">
            <h1>Page not found</h1>
            <p><a href={href()}>Go to the homepage</a></p>
          </section>
        )}
      </main>
      <footer className="site-footer" id="contact">
        <div className="container">
          <h2>Contact</h2>
          <ul className="contact-links">
            <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
            <li><a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
            <li><a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
          </ul>
        </div>
      </footer>
    </>
  )
}

const GLASSES_TIMING = { nudge: 500, fade: 350 }

function GlassesPortrait() {
  const [motion] = useState(() => typeof window.matchMedia !== 'function' || !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [index, setIndex] = useState(0)
  const [previous, setPrevious] = useState<number | null>(null)
  const [phase, setPhase] = useState<'idle' | 'nudge' | 'fade'>('idle')
  const [announcement, setAnnouncement] = useState('')
  const looks = profile.glasses

  useEffect(() => {
    looks.forEach(({ src }) => { new Image().src = src })
  }, [looks])

  useEffect(() => {
    if (phase === 'idle') return
    const timer = window.setTimeout(() => {
      if (phase === 'nudge') {
        const next = (index + 1) % looks.length
        setPrevious(index)
        setIndex(next)
        setAnnouncement(`Now wearing ${looks[next].label}`)
        setPhase('fade')
      } else {
        setPrevious(null)
        setPhase('idle')
      }
    }, GLASSES_TIMING[phase])
    return () => window.clearTimeout(timer)
  }, [phase, index, looks])

  const fix = () => {
    if (phase !== 'idle') return
    if (motion) return setPhase('nudge')
    const next = (index + 1) % looks.length
    setIndex(next)
    setAnnouncement(`Now wearing ${looks[next].label}`)
  }

  return (
    <div className="portrait-wrap">
      <div className={`portrait${phase === 'nudge' ? ' portrait-nudge' : ''}`}>
        {previous !== null && <img src={looks[previous].src} alt="" aria-hidden="true" width="250" height="250" />}
        <img key={index} className={previous !== null ? 'portrait-fade' : undefined} src={looks[index].src} alt={profile.name} width="250" height="250" />
      </div>
      <button type="button" className="button-secondary" onClick={fix} aria-disabled={phase !== 'idle' || undefined}>Fix the glasses</button>
      <p className="visually-hidden" aria-live="polite">{announcement}</p>
    </div>
  )
}

// The first (primary) role holds longer than the others.
const ROLE_HOLD = { first: 3500, other: 1800 }

function RoleTitle() {
  const [motion] = useState(() => typeof window.matchMedia !== 'function' || !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [{ index, previous }, setRole] = useState<{ index: number; previous: number | null }>({ index: 0, previous: null })
  const words = profile.roleWords
  useEffect(() => {
    if (!motion) return
    const timer = window.setTimeout(
      () => setRole({ index: (index + 1) % words.length, previous: index }),
      index === 0 ? ROLE_HOLD.first : ROLE_HOLD.other,
    )
    return () => window.clearTimeout(timer)
  }, [motion, index, words.length])
  const entering = previous === null ? '' : ' role-enter'
  return (
    <h1>
      {profile.name}
      <span className="role">
        <span className="visually-hidden">{profile.role}</span>
        <span aria-hidden="true">
          Product{' '}
          <span className="role-slot">
            <span key={`in-${index}`} className={`role-word${entering}`}>{words[index]}</span>
            {previous !== null && <span key={`out-${previous}-${index}`} className="role-exit">{words[previous]}</span>}
          </span>
        </span>
      </span>
    </h1>
  )
}

function Home({ posts }: { posts: Post[] }) {
  return (
    <>
      <section className="container intro">
        <div>
          <RoleTitle />
          <p className="lead">{profile.intro}</p>
          <a className="button" href={profile.cv.href} download={profile.cv.filename}>Download CV</a>
        </div>
        <GlassesPortrait />
      </section>

      <section className="container section" id="projects" aria-labelledby="projects-title">
        <h2 id="projects-title">Projects</h2>
        {projects.map((project) => <ProjectRow key={project.title} project={project} />)}
        <h3 className="subheading">Vibe coded projects</h3>
        <div className="cards">{moreProjects.map((project) => <ProjectCard key={project.title} project={project} />)}</div>
      </section>

      <section className="band" aria-labelledby="interactive-title">
        <div className="container band-grid">
          <a className="band-image" href={href('interactive/')} tabIndex={-1} aria-hidden="true">
            <img src={interactive.image.src} alt="" loading="lazy" />
          </a>
          <div>
            <h2 id="interactive-title" className="band-title"><a href={href('interactive/')}>{interactive.title}</a></h2>
            <p>{interactive.summary}</p>
            <a className="text-link" href={href('interactive/')}>Explore <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </section>

      {posts.length > 0 && (
        <section className="container section" id="blog" aria-labelledby="blog-title">
          <h2 id="blog-title">Blog</h2>
          <ul className="posts">
            {posts.map((post) => (
              <li key={post.slug}>
                <a href={href(`blog/${post.slug}`)}>{post.title}</a>
                <p className="meta"><time dateTime={post.date}>{post.date}</time></p>
                <p>{post.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

function ProjectRow({ project }: { project: PortfolioProject }) {
  const link = project.slug ? href(`projects/${project.slug}`) : undefined
  return (
    <article className={`project-row${project.image ? '' : ' project-row-text'}`}>
      {project.image && <img src={project.image.src} alt={project.image.alt} loading="lazy" />}
      <div>
        <h3>{link ? <a href={link}>{project.title}</a> : project.title}</h3>
        <p className="meta">{project.label}</p>
        <p>{project.summary}</p>
        {link && <a className="text-link" href={link}>Read case study <span aria-hidden="true">→</span></a>}
      </div>
    </article>
  )
}

function ProjectCard({ project }: { project: PortfolioProject }) {
  const link = project.slug ? href(`projects/${project.slug}`) : undefined
  return (
    <article className="card">
      <h3>{link ? <a href={link}>{project.title}</a> : project.title}</h3>
      <p className="meta">{project.label}</p>
      <p>{project.summary}</p>
      {link && <p><a className="text-link" href={link}>Read case study <span aria-hidden="true">→</span></a></p>}
      {project.links && (
        <p className="card-links">
          {project.links.map((item) => (
            <a key={item.href} href={item.href} target="_blank" rel="noopener noreferrer">{item.label} <span aria-hidden="true">↗</span></a>
          ))}
        </p>
      )}
    </article>
  )
}

function ProjectPage({ project }: { project: PortfolioProject }) {
  return (
    <article className="container page">
      <p><a className="text-link" href={`${href()}#projects`}><span aria-hidden="true">←</span> All projects</a></p>
      <h1>{project.title}</h1>
      <p className="meta">{project.label}</p>
      <section className="summary" aria-labelledby="summary-title">
        <h2 id="summary-title">At a glance</h2>
        <p>{project.summary}</p>
        {project.highlights && <ul>{project.highlights.map((item) => <li key={item}>{item}</li>)}</ul>}
      </section>
      {project.studies?.map((key) => {
        const study = caseStudies[key]
        if (!study) return null
        return (
          <section className="study" key={key}>
            <h2>{study.title}</h2>
            <p className="meta">{study.role}</p>
            <img className="study-hero" src={study.hero.src} alt={study.hero.alt} />
            {study.prototype && <p><a className="text-link" href={study.prototype} target="_blank" rel="noopener noreferrer">View live prototype <span aria-hidden="true">↗</span></a></p>}
            {study.live && <p><a className="text-link" href={study.live.href} target="_blank" rel="noopener noreferrer">{study.live.label} <span aria-hidden="true">↗</span></a></p>}
            {study.sections.map((section) => (
              <section className="study-section" key={section.title}>
                <p className="kicker">{section.phase}</p>
                <h3>{section.title}</h3>
                <p>{section.body}</p>
                {section.findings && <ul>{section.findings.map((finding) => <li key={finding}>{finding}</li>)}</ul>}
                {section.images && (
                  <div className="study-images">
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
          </section>
        )
      })}
    </article>
  )
}

function PostPage({ post }: { post: Post }) {
  return (
    <article className="container page">
      <p><a className="text-link" href={`${href()}#blog`}><span aria-hidden="true">←</span> All posts</a></p>
      <h1>{post.title}</h1>
      <p className="meta"><time dateTime={post.date}>{post.date}</time></p>
      {post.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </article>
  )
}
