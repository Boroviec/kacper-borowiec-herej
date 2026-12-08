import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { BOARDS, INITIAL_CENTER, ROOM, boardCamera, clampCamera, isDrag, roomCamera, roomCenter } from './camera'
import type { Board, Camera, Viewport } from './camera'
import { boardFromRoute, pathForBoard, pathForHome, pathForProject, projectFromRoute, routeFromPath, storedCenter } from './navigation'
import { projects, testimonials } from './content'
import type { Project } from './content'
import { CvPreview, CvDownload, CvSheet } from './CvPreview'
import { ProjectDialog } from './ProjectDialog'
import { TestimonialBoard } from './TestimonialStack'
import { RoomArt } from './RoomArt'
import '@fontsource/caveat/latin-600.css'
import './style.css'

const boardContent: Record<Board, { label: string }> = {
  projects: { label: 'Projects' },
  testimonials: { label: 'Testimonials' },
  cv: { label: 'CV' },
}

export function App() {
  const stage = useRef<HTMLElement>(null)
  const cameraElement = useRef<HTMLDivElement>(null)
  const boardRefs = useRef<Partial<Record<Board, HTMLButtonElement | null>>>({})
  const projectRefs = useRef<Partial<Record<Project, HTMLButtonElement | null>>>({})
  const boardHeadingRef = useRef<HTMLHeadingElement>(null)
  const logoRef = useRef<HTMLAnchorElement>(null)
  const drag = useRef<{ id: number; x: number; y: number; camera: Camera; moved: boolean } | null>(null)
  const suppressClick = useRef(false)
  const restoringFocus = useRef(false)
  const cameraTransitions = useRef(new Set<EventTarget>())
  const [viewport, setViewport] = useState<Viewport>({ width: window.innerWidth, height: window.innerHeight })
  const [route, setRoute] = useState(() => routeFromPath(window.location.pathname))
  const routeRef = useRef(route)
  routeRef.current = route
  const [center, setCenter] = useState(() => storedCenter(history.state) ?? INITIAL_CENTER)
  const [boardOffset, setBoardOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [cameraMoving, setCameraMoving] = useState(false)
  const lastBoard = useRef<Board | null>(null)
  const boardScales = useRef<Partial<Record<Board, number>>>({})
  const activeBoard = boardFromRoute(route)
  const project = projectFromRoute(route)
  const [previousActiveBoard, setPreviousActiveBoard] = useState(activeBoard)
  const [renderedBoards, setRenderedBoards] = useState<Board[]>(() => activeBoard ? [activeBoard] : [])
  const [revealedBoards, setRevealedBoards] = useState<Board[]>([])
  if (previousActiveBoard !== activeBoard) {
    setPreviousActiveBoard(activeBoard)
    if (activeBoard) {
      setRenderedBoards((boards) => boards.includes(activeBoard) ? boards : [...boards, activeBoard])
    }
  }
  const baseCamera = activeBoard ? boardCamera(viewport, activeBoard) : roomCamera(viewport, center)
  const camera = activeBoard ? clampCamera({ ...baseCamera, x: baseCamera.x + boardOffset }, viewport) : baseCamera

  const focusRoom = useCallback(() => {
    restoringFocus.current = true
    if (lastBoard.current) boardRefs.current[lastBoard.current]?.focus({ preventScroll: true })
    else logoRef.current?.focus({ preventScroll: true })
    restoringFocus.current = false
  }, [])

  useLayoutEffect(() => {
    if (activeBoard) boardScales.current[activeBoard] = camera.scale
  }, [activeBoard, camera.scale])

  useLayoutEffect(() => {
    const element = stage.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      setViewport({ width: entry.contentRect.width, height: entry.contentRect.height })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const element = cameraElement.current
    if (!element) return
    const handleTransition = (event: TransitionEvent) => {
      const target = event.target
      if (!(target instanceof HTMLElement) ||
        (target !== element && !target.classList.contains('scene')) ||
        (event.propertyName !== 'transform' && event.propertyName !== 'zoom')) return
      if (event.type === 'transitionrun') cameraTransitions.current.add(target)
      else cameraTransitions.current.delete(target)
      setCameraMoving(cameraTransitions.current.size > 0)
    }
    element.addEventListener('transitionrun', handleTransition)
    element.addEventListener('transitionend', handleTransition)
    element.addEventListener('transitioncancel', handleTransition)
    return () => {
      element.removeEventListener('transitionrun', handleTransition)
      element.removeEventListener('transitionend', handleTransition)
      element.removeEventListener('transitioncancel', handleTransition)
      cameraTransitions.current.clear()
    }
  }, [])

  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      const next = routeFromPath(window.location.pathname)
      const previousProject = projectFromRoute(routeRef.current)
      const nextBoard = boardFromRoute(next)
      setCenter(storedCenter(event.state) ?? INITIAL_CENTER)
      setBoardOffset(0)
      setRoute(next)
      if (next === 'room') {
        requestAnimationFrame(focusRoom)
      } else if (next === 'projects' && previousProject) {
        requestAnimationFrame(() => projectRefs.current[previousProject]?.focus())
      } else if (nextBoard && !projectFromRoute(next)) {
        lastBoard.current = nextBoard
        requestAnimationFrame(() => boardHeadingRef.current?.focus({ preventScroll: true }))
      }
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [focusRoom])

  useEffect(() => {
    document.title = project ? `${projects[project].name} — The Three Boards` : activeBoard ? `${boardContent[activeBoard].label} — The Three Boards` : route === 'not-found' ? 'Page not found — The Three Boards' : 'The Three Boards'
  }, [route, project, activeBoard])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setRenderedBoards((boards) => boards.filter((board) => board === activeBoard))
      setRevealedBoards((boards) => boards.filter((board) => board === activeBoard))
    }, 850)
    return () => window.clearTimeout(timer)
  }, [activeBoard])

  useLayoutEffect(() => {
    if (!activeBoard || revealedBoards.includes(activeBoard)) return
    const frame = requestAnimationFrame(() => {
      setRevealedBoards((boards) => boards.includes(activeBoard) ? boards : [...boards, activeBoard])
    })
    return () => cancelAnimationFrame(frame)
  }, [activeBoard, revealedBoards])

  const openBoard = useCallback((board: Board, keyboard: boolean) => {
    if (suppressClick.current && !keyboard) {
      suppressClick.current = false
      return
    }
    suppressClick.current = false
    history.replaceState({ ...history.state, roomCenter: center }, '', window.location.href)
    history.pushState({ roomCenter: center }, '', pathForBoard(board))
    lastBoard.current = board
    setBoardOffset(0)
    setRoute(board)
    requestAnimationFrame(() => boardHeadingRef.current?.focus({ preventScroll: true }))
  }, [center])

  const returnToRoom = () => {
    history.pushState({ roomCenter: center }, '', pathForHome())
    setBoardOffset(0)
    setRoute('room')
    requestAnimationFrame(focusRoom)
  }

  const openProject = (selected: Project) => {
    history.pushState({ roomCenter: center, fromProjects: true }, '', pathForProject(selected))
    setRoute(selected)
  }

  const closeProject = useCallback(() => {
    if (history.state?.fromProjects === true) {
      history.back()
      return
    }
    const previous = projectFromRoute(routeRef.current)
    history.replaceState({ roomCenter: center }, '', pathForBoard('projects'))
    setRoute('projects')
    if (previous) requestAnimationFrame(() => projectRefs.current[previous]?.focus())
  }, [center])

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if ((!activeBoard && route !== 'room') || event.button !== 0) return
    if ((event.target as HTMLElement).closest('.board-detail')) return
    suppressClick.current = false
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, camera, moved: false }
  }

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const current = drag.current
    if (!current || current.id !== event.pointerId) return
    if (!current.moved && isDrag(current.x, current.y, event.clientX, event.clientY)) {
      current.moved = true
      setDragging(true)
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    if (!current.moved) return
    const next = clampCamera({ ...current.camera, x: current.camera.x + event.clientX - current.x }, viewport)
    if (activeBoard) {
      setBoardOffset(next.x - baseCamera.x)
      return
    }
    const nextCenter = roomCenter(next, viewport)
    setCenter(nextCenter)
    history.replaceState({ ...history.state, roomCenter: nextCenter }, '', window.location.href)
  }

  const onPointerEnd = (event: React.PointerEvent<HTMLElement>) => {
    if (drag.current?.id !== event.pointerId) return
    suppressClick.current = drag.current.moved
    drag.current = null
    setDragging(false)
  }

  const onRoomClick = (event: React.MouseEvent<HTMLElement>) => {
    if (!activeBoard || project || cameraMoving) return
    const target = event.target as HTMLElement
    if (target.closest('.board, .board-detail, .header')) return
    if (suppressClick.current && event.detail !== 0) {
      suppressClick.current = false
      return
    }
    returnToRoom()
  }

  return (
    <main className="app" onClick={onRoomClick}>
      <div inert={project !== null}>
      <header className="header">
        <a ref={logoRef} className="wordmark" href={pathForHome()} aria-label={route === 'room' ? 'The Room' : 'The Room, return to room'} onClick={(event) => {
          if (route === 'room') { event.preventDefault(); return }
          event.preventDefault()
          returnToRoom()
        }}>THE ROOM<span className="wordmark-dot">.</span></a>
        <div className="header-right">
          <a href="https://www.linkedin.com/in/kacperborowiec/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
          <a href="mailto:kacperborowiec@gmail.com">Email ↗</a>
        </div>
      </header>

      <section
        className={`stage ${dragging ? 'is-dragging' : ''}`}
        ref={stage}
        aria-label="Illustrated workspace"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      >
        <div
          className={`camera${dragging ? ' camera-dragging' : ''}${cameraMoving ? ' camera-moving' : ''}`}
          ref={cameraElement}
          style={{ '--camera-x': `${camera.x}px`, '--camera-y': `${camera.y}px` } as CSSProperties}
        >
        <div
          className={`scene${dragging ? ' scene-dragging' : ''}`}
          style={{
            width: ROOM.width,
            height: ROOM.height,
            '--camera-x': `${camera.x}px`,
            '--camera-y': `${camera.y}px`,
            '--camera-scale': camera.scale,
          } as CSSProperties}
        >
          <RoomArt />
          {(Object.keys(BOARDS) as Board[]).map((board) => {
            const box = BOARDS[board]
            const content = boardContent[board]
            const available = board !== activeBoard
            return (
              <button
                key={board}
                ref={(element) => { boardRefs.current[board] = element }}
                type="button"
                className={`board board-${board} ${!available ? 'board-hidden' : ''}`}
                style={{ left: box.x, top: box.y, width: box.width, height: box.height }}
                onClick={(event) => openBoard(board, event.detail === 0)}
                onFocus={(event) => {
                  if (restoringFocus.current || !event.currentTarget.matches(':focus-visible')) return
                  const left = camera.x + box.x * camera.scale
                  const right = left + box.width * camera.scale
                  if (left < 0 || right > viewport.width) {
                    if (activeBoard) {
                      const next = clampCamera({ ...camera, x: viewport.width / 2 - (box.x + box.width / 2) * camera.scale }, viewport)
                      setBoardOffset(next.x - baseCamera.x)
                      return
                    }
                    const nextCenter = roomCenter(roomCamera(viewport, box.x + box.width / 2), viewport)
                    setCenter(nextCenter)
                    history.replaceState({ ...history.state, roomCenter: nextCenter }, '', window.location.href)
                  }
                }}
                disabled={!available}
                tabIndex={available ? 0 : -1}
                aria-label={`Explore ${content.label}`}
                aria-hidden={!available}
              >
                <span className="board-name">{content.label}</span>
                {board === 'projects' && (
                  <span className="board-preview board-preview-projects" aria-hidden="true">
                    {(Object.keys(projects) as Project[]).map((item) => (
                      <span className="preview-project-note" key={item}>
                        {projects[item].logo
                          ? <img className={`preview-project-logo${item === 'zone' ? ' preview-project-logo-zone' : ''}`} src={projects[item].logo} alt="" />
                          : <span className="preview-project-mark">{projects[item].name}</span>}
                        <span>{projects[item].subtitle}</span>
                      </span>
                    ))}
                  </span>
                )}
                {board === 'testimonials' && (
                  <span className="board-preview board-preview-testimonials" aria-hidden="true">
                    {testimonials.slice(0, 2).map((item) => (
                      <span className="preview-testimonial-note" key={item.name}>
                        <span className="preview-testimonial-opening">“</span>
                        <span className="preview-testimonial-quote">{item.quote}</span>
                        <span className="preview-testimonial-footer">
                          <span className="preview-testimonial-avatar">{item.photo && <img src={item.photo} alt="" />}</span>
                          <span className="preview-testimonial-name">{item.name}</span>
                          {item.linkedin && <span className="preview-testimonial-link">in</span>}
                        </span>
                        <span className="preview-testimonial-corner" />
                      </span>
                    ))}
                  </span>
                )}
                {board === 'cv' && (
                  <span className="board-preview board-preview-cv" aria-hidden="true">
                    <span className="preview-cv-sheet"><CvSheet /></span>
                  </span>
                )}
              </button>
            )
          })}
          {renderedBoards.map((board) => (
            <section
              key={board}
              className={`board-detail board-detail-${board}${board === activeBoard ? ' board-detail-active' : ''}${board === activeBoard && revealedBoards.includes(board) ? ' board-detail-visible' : ''}`}
              style={{ left: BOARDS[board].x, top: BOARDS[board].y, width: BOARDS[board].width, height: BOARDS[board].height, '--screen-pixel': `${1 / (board === activeBoard ? camera.scale : boardScales.current[board] ?? camera.scale)}px` } as CSSProperties}
              aria-labelledby={`board-title-${board}`}
              aria-hidden={board !== activeBoard}
              inert={board !== activeBoard}
              onFocusCapture={(event) => {
                if (event.target.matches(':focus-visible')) setBoardOffset(0)
              }}
            >
              <div className="board-detail-header">
                <h1 id={`board-title-${board}`} ref={board === activeBoard ? boardHeadingRef : undefined} tabIndex={-1}>{boardContent[board].label}</h1>
                {board === 'cv' && <CvDownload />}
              </div>
              {board === 'projects' && (
                <div className="project-notes" aria-label="Projects">
                  {(Object.keys(projects) as Project[]).map((item) => (
                    <button className="project-note" key={item} type="button" aria-label={`${projects[item].name}: ${projects[item].subtitle}`} ref={(element) => { projectRefs.current[item] = element }} onClick={() => openProject(item)}>
                      {projects[item].logo
                        ? <img className={`project-note-logo${item === 'zone' ? ' project-note-logo-zone' : ''}`} src={projects[item].logo} alt="" />
                        : <span className="project-note-mark">{projects[item].name}</span>}
                      <span className="project-note-subtitle">
                        {projects[item].subtitle.split('/').map((part, index) => (
                          <Fragment key={index}>{index > 0 && <>/<wbr /></>}{part}</Fragment>
                        ))}
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {board === 'testimonials' && <TestimonialBoard items={testimonials} scale={board === activeBoard ? camera.scale : boardScales.current[board] ?? camera.scale} />}
              {board === 'cv' && <CvPreview />}
            </section>
          ))}
        </div>
        </div>
      </section>

      {route === 'room' && (
        <>
          <div className="room-hint" aria-hidden="true"><span>←</span> DRAG TO EXPLORE <span>→</span></div>
          <div className="scene-caption" aria-hidden="true"><span>FIG. 01</span> &nbsp; A WORKSPACE</div>
        </>
      )}

      {route === 'not-found' && (
        <div className="board-ui">
          <div className="board-message"><p className="eyebrow">NOT FOUND</p><p>This page does not exist.</p></div>
        </div>
      )}
      </div>
      {project && <ProjectDialog project={project} onClose={closeProject} />}
    </main>
  )
}
