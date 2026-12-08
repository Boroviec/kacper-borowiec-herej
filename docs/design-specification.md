# Design specification

Status: approved technical direction; the room now uses a photo-informed
illustration. Additional project content and some testimonial details are pending.

## Visual direction

An illustrated, high-resolution representation of the owner's real workspace
forms the homepage. Three existing black wall boards are the navigation. The
palette is monochromatic, with generous negative space, minimal typography, and
restrained, personal details. Avoid portfolio grids, SaaS-style components, and
unnecessary decoration. The reference sites inform originality, minimalism,
atmosphere, and interaction, not layouts or assets to copy.

The first camera milestone used temporary artwork. The current illustration is
based on the supplied workspace photographs, retaining the boards, bow,
shelving, worktable, 3D printer, window, and chair. Board labels remain real
HTML aligned to the illustration, not text baked into the image. Notes and
document content are also HTML positioned on the original boards.

## Composition and interaction

- A wide room coordinate system is rendered as a single scalable scene.
  Position semantic board controls in the same coordinate system as the
  artwork, so their hit areas track the artwork at every scale.
- Desktop shows a wide room view; mobile crops that same scene and permits
  horizontal camera movement. Initial mobile framing favours discovering the
  boards while retaining room context.
- Labels on the boards identify their destinations. Hover,
  active and focus states should be subtle but unmistakable. The logo and
  contact links are UI outside the scene.
- On board entry, move and zoom smoothly without excessive travel. When reduced
  motion is requested, transition immediately or with negligible movement.
  Crossfade the room objects into their focused versions and back, keeping
  outgoing content non-interactive during the transition.
  Preserve the previous room framing on return. Clicking the room outside the
  focused board or activating the logo returns to that framing; selecting another
  visible board moves directly to it. Focused-board content remains on the illustrated board rather
  than opening a separate board panel; dragging the surrounding room pans the
  focused view without changing the saved room framing.
- Project notes sit on the first board. Opening one displays a modal article:
  centred and constrained on desktop, full-screen on mobile. The overlay has a
  pure black background, light text, a clear close control and its own vertical scrolling.
- The room view previews five square project notes with their logos or wordmarks and subtitles, two
  hanging testimonial prints and a full-page CV mockup on their respective boards. Previews are non-interactive; the actual
  board contents become interactive when the board is focused.
- Project notes use monochrome treatments of the supplied company logos in both
  the room and focused board views. Focused notes show subtitles and retain
  project names in their accessible labels.
- Testimonials hang as paper photo prints from two curved pencil strings.
  The focused board shows four columns on desktop and reflows on small screens;
  each print has a square color source portrait, verbatim quote excerpt and
  smaller attribution, in that order. Some source portraits already contain
  circular crops; uncropped versions are not available in the repository.
  Excerpts are selected for meaning from the stored quote, not cut to a fixed
  character count; omissions are marked. In the single-column layout every
  print hangs from its own string.
  Prints with supplied LinkedIn URLs are whole-card links; others are static.
  Prints gently respond to nearby mouse movement unless reduced motion is
  requested. The board scrolls rather than clipping content. A separate local editor produces social
  images and does not publish website content.
- Both CV previews use the supplied first-page mockup image. The focused sheet
  opens the PDF, with a separate download.

## Content and responsive constraints

Keep interactive hit areas comfortably usable on touch screens, preserve
contrast against the black boards, and never shrink article or testimonial
text to fit the artwork. Use real text that reflows with font-size and viewport
changes. Test narrow and wide layouts, zoom, long content, keyboard operation,
and reduced motion. The initial prototype must demonstrate that the three boards
are discoverable without introducing bottom navigation.
