import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { BOARDS, INITIAL_CENTER, ROOM, boardCamera, clampCamera, isDrag, roomCamera, roomCenter } from './camera'
import type { Board, Camera, Viewport } from './camera'
import { boardFromRoute, pathForBoard, pathForHome, routeFromPath, storedCenter } from './navigation'
import type { RoomBoard } from './navigation'
import { testimonials } from './content'
import { TestimonialBoard } from './TestimonialStack'
import { RoomArt } from './RoomArt'
import '@fontsource/caveat/latin-600.css'
import { useCameraMotion } from './cameraMotion'
import './style.css'

const boardContent: Record<RoomBoard, { label: string }> = {
  testimonials: { label: 'Testimonials' },
}

export function App() {
  const stage = useRef<HTMLElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const boardRefs = useRef<Partial<Record<RoomBoard, HTMLButtonElement | null>>>({})
  const boardHeadingRef = useRef<HTMLHeadingElement>(null)
  const drag = useRef<{ id: number; x: number; y: number; camera: Camera; moved: boolean } | null>(null)
  const suppressClick = useRef(false)
  const restoringFocus = useRef(false)
  const [viewport, setViewport] = useState<Viewport>({ width: window.innerWidth, height: window.innerHeight })
  const [hasDragged, setHasDragged] = useState(false)
  const [route, setRoute] = useState(() => routeFromPath(window.location.pathname))
  const [center, setCenter] = useState(() => storedCenter(history.state) ?? INITIAL_CENTER)
  const [boardOffset, setBoardOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [cameraMoving, setCameraMoving] = useState(false)
  const lastBoard = useRef<RoomBoard | null>(null)
  const boardScales = useRef<Partial<Record<Board, number>>>({})
  const activeBoard = boardFromRoute(route)
  const [previousActiveBoard, setPreviousActiveBoard] = useState(activeBoard)
  const [renderedBoards, setRenderedBoards] = useState<RoomBoard[]>(() => activeBoard ? [activeBoard] : [])
  const [revealedBoards, setRevealedBoards] = useState<RoomBoard[]>([])
  if (previousActiveBoard !== activeBoard) {
    setPreviousActiveBoard(activeBoard)
    if (activeBoard) {
      setRenderedBoards((boards) => boards.includes(activeBoard) ? boards : [...boards, activeBoard])
    }
  }
  const baseCamera = activeBoard ? boardCamera(viewport, activeBoard) : roomCamera(viewport, center)
  const camera = activeBoard ? clampCamera({ ...baseCamera, x: baseCamera.x + boardOffset }, viewport) : baseCamera
  useCameraMotion(scene, camera, viewport, dragging, setCameraMoving)
  const inRoom = route === 'room' && !activeBoard
  const showHint = inRoom && !hasDragged && ROOM.width * camera.scale > viewport.width + 1

  const focusRoom = useCallback(() => {
    restoringFocus.current = true
    boardRefs.current[lastBoard.current ?? 'testimonials']?.focus({ preventScroll: true })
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
    const onPopState = (event: PopStateEvent) => {
      const next = routeFromPath(window.location.pathname)
      const nextBoard = boardFromRoute(next)
      setCenter(storedCenter(event.state) ?? INITIAL_CENTER)
      setBoardOffset(0)
      setRoute(next)
      if (next === 'room') {
        requestAnimationFrame(focusRoom)
      } else if (nextBoard) {
        lastBoard.current = nextBoard
        requestAnimationFrame(() => boardHeadingRef.current?.focus({ preventScroll: true }))
      }
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [focusRoom])

  useEffect(() => {
    document.title = activeBoard ? `${boardContent[activeBoard].label} — Kacper Borowiec-Herej` : route === 'not-found' ? 'Page not found — Kacper Borowiec-Herej' : 'Kacper Borowiec-Herej'
  }, [route, activeBoard])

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

  const openBoard = useCallback((board: RoomBoard, keyboard: boolean) => {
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
      setHasDragged(true)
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
    if (!activeBoard || cameraMoving) return
    const target = event.target as HTMLElement
    if (target.closest('.board, .board-detail, .room-intro, .portfolio-link')) return
    if (suppressClick.current && event.detail !== 0) {
      suppressClick.current = false
      return
    }
    returnToRoom()
  }

  return (
    <main className="app" onClick={onRoomClick}>
      <section
        className={`stage${dragging ? ' is-dragging' : ''}${inRoom ? ' stage-room' : ''}${showHint ? ' stage-peek' : ''}`}
        ref={stage}
        aria-label="Illustrated workspace"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      >
        <div className={`camera${cameraMoving ? ' camera-moving' : ''}`}>
        <div
          ref={scene}
          className="scene"
          style={{
            width: ROOM.width,
            height: ROOM.height,
            '--camera-x': `${camera.x}px`,
            '--camera-y': `${camera.y}px`,
            '--camera-scale': camera.scale,
          } as CSSProperties}
        >
          <RoomArt />
          <div className="room-intro">
            <h1>Hi, I'm Kacper.</h1>
            <p>12 years in digital products. A background in psychology, a passion for technology and an unreasonable number of side projects.</p>
            <p>Welcome to my workspace.</p>
            <a className="room-intro-link" href="https://www.linkedin.com/in/kacperborowiec/" target="_blank" rel="noreferrer">LinkedIn ↗︎</a>
          </div>
          {(Object.keys(boardContent) as RoomBoard[]).map((board) => {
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
                {board === 'testimonials' && (
                  <span className="board-preview board-preview-testimonials" aria-hidden="true">
                    {[0, 1].map((row) => (
                      <span className="preview-testimonial-row" key={row}>
                        <svg className="testimonial-string" viewBox="0 0 400 28" preserveAspectRatio="none"><path d="M 0 2 Q 200 48 400 2" /><path className="testimonial-string-grain" d="M 0 3 Q 200 49 400 3" /></svg>
                        {testimonials.slice(row * 4, row * 4 + 4).map((item) => (
                          <span className="preview-testimonial-note" key={item.name}>
                            <span className="preview-testimonial-photo">{(item.boardPhoto || item.photo) && <img src={item.boardPhoto || item.photo} alt="" />}</span>
                            <span className="preview-testimonial-name">{item.name}</span>
                          </span>
                        ))}
                      </span>
                    ))}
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
              </div>
              {board === 'testimonials' && <TestimonialBoard items={testimonials} />}
            </section>
          ))}
        </div>
        </div>
      </section>

      {route === 'room' && (
        <>
          <div className={`room-hint${showHint ? '' : ' room-hint-hidden'}`} aria-hidden="true"><span>←</span> Drag to explore <span>→</span></div>
          <div className="scene-caption" aria-hidden="true"><span>FIG. 01</span> &nbsp; A WORKSPACE</div>
        </>
      )}

      {route === 'not-found' && (
        <div className="board-ui">
          <div className="board-message"><p className="eyebrow">NOT FOUND</p><p>This page does not exist.</p></div>
        </div>
      )}

      <a className="portfolio-link" href={import.meta.env.BASE_URL}><span aria-hidden="true">←</span> Back to portfolio</a>
    </main>
  )
}
