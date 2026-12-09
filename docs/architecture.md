# Minimal architecture proposal

Status: approved technical direction; the photo-informed room, board views,
article overlay, testimonial stack, and CV are implemented.

## Stack and boundaries

Recommend a static client application using Vite, React, and TypeScript. This
offers a small, familiar component model and type-safe interaction state
without a backend or 3D engine. Use CSS transforms for the scene and a
high-resolution illustration asset for the finished room. Keep dependencies
limited to those needed for the app and its tests; use the browser History API
for the small, fixed route set rather than introducing a routing library.

- **Content:** typed local project, testimonial, contact, and CV data separate
  from UI and artwork. Do not commit invented professional content.
- **Scene:** one illustration layer with semantic board controls and focused
  board content positioned in the same scene coordinates. The original boards
  remain visible beneath their content. Future ambient layers can be added
  without changing navigation or camera state.
- **Camera:** a pure camera model computes fit, crop, board targets, pan bounds,
  and clamping from scene and viewport dimensions. Pointer handling distinguishes
  drag from activation. A small animation loop (`src/cameraMotion.ts`) eases
  between cameras, zooming in log space around their shared fixed point, and
  renders each frame with CSS zoom and transforms. Board content reveals are
  timed from the camera duration. Respect reduced motion.
- **Navigation:** a single route/history controller maps URL paths to room,
  board, and article state. Save the room camera in session history state before
  entering a board, restore it on return/back, and supply a deterministic initial
  position for direct links. Handle resize, history navigation, and invalid paths
  explicitly. Closing an article returns to Projects without requiring a prior
  in-app history entry.
- **Content presentation:** accessible modal for articles; semantic, gesture-
  enhanced testimonial stack; responsive CV preview linking to the supplied PDF.

No infrastructure beyond static hosting is required, but the eventual host
must support app-shell fallback for direct project routes and correct asset
paths. Confirm the hosting choice and metadata strategy before deployment.
If route-specific social preview metadata is required, static pre-rendering or
host support may be needed; client-side metadata alone is not reliable for
social crawlers.

## Validation and harness

The original checkout had no tests, scripts, dependencies, or project-specific
agent configuration. Node and npm are available. The available harness supports
repository inspection, command execution, specialist code review, and Orca
browser verification; no existing project automation can be reused. After
approval, use focused automated tests for camera geometry, gesture thresholds,
route/history behavior and content states, plus browser-level keyboard, pointer,
touch, responsive, reduced-motion and modal tests. Use a lightweight test runner
and browser automation as development dependencies when the application is
scaffolded. Verify direct URLs on the intended host or an equivalent fallback
server. Coordinate a code review after implementation.

## Prototype gate

The first milestone used temporary artwork to validate the camera and board
navigation. The owner then requested a final room design illustrated from the
photographs. Some project content and testimonial details remain unavailable;
physical touch-device verification remains outstanding.
