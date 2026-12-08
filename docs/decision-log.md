# Decision log

## Approved creative decisions

- The homepage is an illustration of the owner's workspace with three existing
  black boards for Projects, Testimonials, and CV.
- The site is monochromatic, minimal, personal, and subtly playful. The
  illustration is atmospheric; readable content provides professional evidence.
- The first implementation milestone is a working camera and board-navigation
  prototype using temporary artwork. Validate it before final artwork work.
- No invented project details, testimonials, or outcomes; no MVP 3D, WebGL, or
  listed ambient/game features.

## Approved technical decisions

- Start with Vite, React, and TypeScript in this otherwise empty repository.
- Use a 2D illustration and CSS transforms with a shared scene coordinate
  system, a bounded camera model, and semantic HTML board controls.
- Keep focused content on the original illustrated boards; only project
  articles open as overlays. Focused-room panning preserves the saved room view.
- Omit the homepage introduction for now; revisit content if needed.
- Show a simple CV document preview on the board that opens the PDF, rather
  than fitting the full CV text onto the illustration.
- Store content locally and separately from presentation. Use browser history
  and fixed routes, with static-host app-shell fallback.
- Use an accessible modal for project articles and native HTML for all readable
  professional content. Provide non-gesture alternatives to peeling.
- Show two testimonial notes without scrolling or previous/next arrows. A peel
  draws unseen notes, then restarts the queue without duplicating visible notes; on short screens, a
  quote overlay preserves readability.
- Add focused unit and browser tests as development tooling; use the available
  agent harness for implementation, browser verification, and review.

## Open decisions and dependencies

- The owner requested an illustrated final room based on the photos after the
  camera prototype. The resulting illustration can be refined with feedback.
- Five workspace photos and a CV PDF have been supplied. Name and contact
  details and Rossmann project information come from the CV. Any
  separate visual concept, remaining project articles,
  testimonials, and publication details remain to be confirmed.
- Hosting/domain, direct-route fallback, social preview requirements, analytics
  and privacy approach. No backend or tracking is assumed.
- Final scene proportions and exact camera targets depend on the real artwork;
  the prototype should establish whether the interaction works first.
