# Kacper Borowiec-Herej — portfolio

A product design portfolio: homepage, case-study pages and an optional blog.
Its layout follows the structure of the unlicensed
[product_portfolio](https://github.com/lisafeets/product_portfolio) template as
a reference only; no template code or assets are used. Portfolio content lives
in `src/portfolio/data.ts`; blog posts go in `src/portfolio/posts.json` and the
Blog section appears only when it is not empty.

The illustrated workspace (formerly the interactive portfolio, "The Three
Boards") lives under `/interactive/` (entry `interactive/index.html`) as an
experiment. It keeps only the testimonials board and links back to the
portfolio; its old project and CV routes show a not-found page. The notes below
describe it.

```sh
npm install
npm run dev
```

Open the local address printed by Vite. Run `npm test` for focused interaction
tests and `npm run build` for a production build. The build generates app-shell
pages for direct portfolio, project and workspace routes. Set `VITE_BASE_PATH` when deploying
under a subdirectory.

## CV

`cv/cv.json` is the master CV. This repository is public, so it holds only text
meant for publication. It feeds the site's title, intro, metadata, contact links and the
role, dates and highlights of the 7N / Darize, Rossmann and Falck pages. After editing it, run
`npm run cv` to rebuild the downloadable PDF (needs Google Chrome; set
`CHROME_PATH` if it is not in `/Applications`) and commit both. `npm test` fails
when the PDF is out of date. Case-study articles stay in `src/case-studies.ts`.

## Illustrated workspace

An illustrated workspace with one interactive testimonials board. The Falck, ZONE and 7N case studies come
from the supplied personal website; Rossmann and MyDarize use supplied project
details and designs. Unverified estimated metrics are
omitted; the myDarize figures (5 days to 1, 40 to 5 minutes, 60% of lost
requests) were supplied by the owner.
Selected testimonials are included; some LinkedIn links are pending.

The approved technical plan and backlog are in `docs/`.

Project notes and the testimonial list live in `src/content.ts`; the imported
case studies live in `src/case-studies.ts`.
Each testimonial can include a role, highlighted closing phrase, photo and LinkedIn URL alongside its quote and name. The room board uses supplied color source images separately from the social editor's existing photos.
Click outside the focused board or activate the header logo to return to the
room. Board content sits over the scanned illustration and
becomes interactive when that board is focused. Drag the surrounding room to
pan while focused; linked testimonial prints open the person's supplied LinkedIn
URL. The board contains seven supplied recommendations; an eighth is pending.

For social images, open `/testimonial-editor.html` on the local Vite server.
The editor saves a draft in that browser and exports 1200×675 or 2400×1350 PNGs;
it does not publish changes to the site and is not included in the production build.
Use approved, verbatim recommendations and verified attribution.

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
