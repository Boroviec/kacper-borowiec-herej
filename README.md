# The Three Boards

An illustrated workspace with three interactive boards. The CV and contact
details come from the supplied PDF. The Falck, ZONE and 7N case studies come
from the supplied personal website; Rossmann uses the CV's project description,
and MyDarize uses the supplied case study. Unverified estimated metrics are
omitted; the supplied 70% adoption figure and safeguard passage are confirmed.
Selected testimonials are included; some LinkedIn links are pending.

```sh
npm install
npm run dev
```

Open the local address printed by Vite. Run `npm test` for focused interaction
tests and `npm run build` for a production build. The build generates app-shell
pages for direct board and project routes. Set `VITE_BASE_PATH` when deploying
under a subdirectory.

The approved technical plan and backlog are in `docs/`.

Project notes and the testimonial list live in `src/content.ts`; the imported
case studies live in `src/case-studies.ts`.
Each testimonial can include a role, highlighted closing phrase, photo and LinkedIn URL alongside its quote and name.
Click outside a focused board or activate the header logo to return to the room,
or select another visible
board to switch directly. Board content sits on the original illustration and
becomes interactive when that board is focused. Drag the surrounding room to
pan while focused; select a testimonial quote to read it and browse the full
collection, or use Next to peel to another recommendation. The CV sheet links
to its PDF and download.

For social images, open `/testimonial-editor.html` on the local Vite server.
The editor saves a draft in that browser and exports 1200×675 or 2400×1350 PNGs;
it does not publish changes to the site and is not included in the production build.
Use approved, verbatim recommendations and verified attribution.

The peel sound is an edited excerpt of [“Sticky Note.mp3” by Keegan_Miner](https://freesound.org/people/Keegan_Miner/sounds/474580/), released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

## Development harness

Read [AGENTS.md](AGENTS.md) and [harness/WORKFLOW.md](harness/WORKFLOW.md); see
[HARNESS-README.md](HARNESS-README.md) for its contract and limitations. Codex
uses the AGENTS instruction entry point, Copilot also has
`.github/copilot-instructions.md`, and `CLAUDE.md` imports the same contract.
Adapter presence does not prove a provider automatically loaded instructions.

Verify the application with `npm install`, `npm test` and `npm run build`. Verify
the harness from the repository root:

```sh
sh harness/verify.sh
```

The harness check does not test application behavior or prove that remote CI ran.
