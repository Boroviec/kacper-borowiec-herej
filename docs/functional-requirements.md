# Functional requirements

Status: room and board navigation, article overlays, the testimonial stack and
CV are implemented; additional project content and testimonial details remain pending.

## Home and camera

- Fill the viewport with one consistent illustrated room. Desktop shows a wide
  view; mobile shows a smaller viewport into the same room. Present the logo
  and email/LinkedIn links outside the room as an accessible persistent
  interface, not as additional objects in the scene.
- Projects, Testimonials, and CV are the only interactive objects in the
  illustrated environment. Their labels, contrast, hover/press feedback,
  and visible keyboard focus communicate interactivity. No bottom navigation.
- On mobile, start with the boards discoverable; horizontal pointer/touch drag
  pans within room boundaries. A movement threshold separates dragging from
  tapping so a drag cannot activate a board. Preserve ordinary vertical scrolling
  for content and do not trap assistive-technology gestures.
- Activating a board moves and zooms the camera to it. The header logo or a
  click outside the board restores the camera position saved when
  entering it. Selecting another visible board switches directly to it.
  Clamp all camera positions to the illustration bounds, including after
  resize. Content becomes interactive on the original illustrated board when
  focused, not on a separate board panel. Dragging the surrounding room pans
  the focused view without changing the saved room framing. Provide
  keyboard-operable board controls and visible focus.
  Reduced-motion mode skips or substantially reduces movement.

## Projects and history

- The Projects board presents independently selectable notes for Falck,
  MyDarize, Rossmann, ZONE and 7N time reporting. Selecting one opens its article above the board.
- Articles have a large centred scrollable overlay on desktop and a full-screen,
  vertically scrollable overlay on mobile. Show approved content only.
- The overlay is an accessible modal: labelled dialog, initial focus, focus
  contained while open, Escape and an explicit close control, and focus returned
  to the invoking note on close. Deep-link entry uses a sensible fallback focus.
- Proposed canonical routes: `/`, `/projects`, `/projects/falk`,
  `/projects/mydarize`, `/projects/rossmann`, `/testimonials`, and `/cv`.
  Direct project links open the appropriate board and article. Board selection,
  article open/close, browser back and forward, and direct loading stay in sync.
  The host must serve the app shell for these routes. A direct load has no
  previous room position, so returning to the room uses the initial camera.
  Browser history restores the prior room camera when it exists in the session.

## Testimonials

- Present up to two independently peelable recommendations in a non-scrolling
  column. A click, tap, mouse drag, touch peel or labelled keyboard control
  reveals an unseen recommendation preloaded underneath from the shared queue, with a peel animation
  and gesture-triggered sound. After the queue is shown, begin another cycle
  without duplicating recommendations currently visible.
  Provide meaningful labels and visible focus, and respect reduced motion.
  When a quote cannot fit at a readable size, provide a readable, dismissible
  quote overlay.
- With no approved recommendations, show an honest empty state rather than a
  fabricated quote or a nonfunctional stack.

## CV

- Present a simple document preview on the board linking to the supplied PDF,
  with a clearly visible separate download link. The PDF supplies the full CV
  for reading and scrolling.
- Until the CV and PDF are provided, show an honest unavailable state and do not
  display a download link to a nonexistent file.

## Accessibility and robustness

- Use semantic controls, meaningful accessible names, visible focus, sufficient
  text and control contrast, and a logical reading and tab order. Pointer
  gestures must have keyboard alternatives. Do not rely on motion or colour
  alone to communicate state.
- Keep camera movement restrained and support `prefers-reduced-motion`.
- Avoid network or backend dependencies for core navigation and reading.
  Provide descriptive page titles and metadata for shareable project routes.
- Count and define measurement events only after a privacy-conscious analytics
  approach is approved; no analytics or tracking is assumed in the prototype.
