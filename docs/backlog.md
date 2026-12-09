# Implementation backlog and acceptance criteria

Status: the room, board views and CV are implemented. Complete project articles,
some testimonial details and release verification remain outstanding. Tasks can be
independently tested; dependencies are noted explicitly.

## 1. Prototype: room, camera, and board navigation

Use temporary artwork and clearly labelled prototype content. Depends on plan
approval; does not depend on final assets.

Acceptance:
- One wide scene shows three named, semantic board controls and no bottom
  navigation. At a mobile viewport the initial framing makes the boards
  discoverable; desktop presents a wide view.
- A mobile horizontal drag pans the scene and cannot activate a board when it
  exceeds the drag threshold; a tap and keyboard activation open the intended
  board. Panning and resizing never expose space beyond scene bounds.
- Each board selection visibly moves/zooms to its target; returning restores the
  pre-entry room framing, clamped if the viewport changed.
- Room/board URLs, direct entry, back and forward work; direct-entry return uses
  the initial camera. Focus remains visible and reduced-motion mode avoids
  substantial camera animation.
- Automated geometry, gesture and history tests pass; desktop and mobile browser
  verification confirms interaction and discoverability. Physical touch-device
  verification remains outstanding.

## 2. Content model and input preparation

Can be developed after plan approval independently of final artwork. Owner
supplies and approves actual content.

Acceptance:
- Project, testimonial, contact and CV data are separate from
  presentation and have explicit empty states. Only approved source material
  is published; no invented claims, quotes, contact details or PDF links.
- Missing inputs and publication permissions are tracked in the product spec.

## 3. Project articles

Depends on the prototype's board and navigation infrastructure; approved project
content is needed for publication.

Acceptance:
- Three notes open the corresponding article at a unique direct URL. Direct
  loads, close, back and forward resolve to the correct board/article state.
- Desktop uses a centred scrollable dialog; mobile uses a full-screen scrollable
  dialog. Keyboard focus enters and stays within the dialog, Escape and close
  dismiss it, and focus returns appropriately. Long content remains readable.
- Browser tests cover direct links, navigation history, focus and scrolling.
- Falck, ZONE and 7N use the supplied personal website's case studies; Rossmann
  and MyDarize use supplied project details and designs.

## 4. Testimonial stack

Depends on the prototype's board infrastructure; approved testimonials are
needed for publication.

Acceptance:
- Up to two real approved recommendations are shown without scrolling.
  Mouse, touch and keyboard peeling reveals unseen notes, then begins another
  cycle without duplicating visible notes, with animation and gesture-triggered
  sticky-note sound. Short screens provide
  a readable quote overlay. Controls and focus are labelled/visible.
- Empty and single-testimonial states work without broken controls. Reduced
  motion and touch/keyboard interaction are verified.
- Selected testimonials include supplied portraits; missing LinkedIn links remain pending.
- A local-only editor saves drafts and exports social images; it does not change
  public content. Missing roles and original recommendation URLs need verification.

## 5. CV board

Depends on the prototype's board infrastructure; a CV PDF has been supplied and
readable CV text and publication details are needed for release.

Acceptance:
- A document preview attached to the board opens the supplied PDF, with a
  clearly visible working PDF download.
- Narrow mobile view keeps both actions usable. Missing CV/PDF shows an honest
  unavailable state and no dead download link.
- The supplied PDF is integrated; publication details still need confirmation.

## 6. Final illustration and polish

The owner requested a final room design based on the five supplied photos after
the camera prototype. Any separate visual concept is still needed. Does not
block independently testing content components.

Acceptance:
- Final artwork recognisably reflects the supplied workspace while preserving
  the approved monochromatic style and three board locations. Board controls
  stay aligned with the artwork at desktop and mobile sizes.
- Illustration assets are appropriately sized for responsive performance;
  content is real selectable, accessible HTML. Camera and interaction tests
  continue to pass with final scene dimensions.

## 7. Release verification and measurement decision

Depends on tasks 1–6, approved publishable content and a chosen host.

Acceptance:
- Production build and focused automated tests pass. Browser checks cover desktop
  and mobile, keyboard, touch, reduced motion, deep links, history, long content,
  focus, and PDF download. A code review resolves material findings.
- The host serves direct project URLs and assets correctly. Titles and metadata
  are appropriate; social preview behavior is checked against the selected
  hosting/rendering approach.
- The owner approves a privacy-conscious measurement approach or explicitly
  defers analytics; the site does not silently introduce tracking.
