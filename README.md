# Scripture in History

An interactive timeline of the Bible and the church, from Abraham (c. 2000 BC) to the King James Bible (1611).

- **Timeline:** drag the bar at the bottom, or press ← / →, to move through 15 eras.
- **Each era shows:**
  - what happened, with dates, places and sources;
  - which Bible books were written then, with traditional and scholarly dating;
  - early Christian, Jewish and Roman writings, such as the Didache, 1 Clement, Ignatius, Josephus, Tacitus and Pliny;
  - museum artifacts that anchor the period, such as the Tel Dan stele, Sennacherib's prism and the Gallio inscription.
- **Scripture:** the whole Bible is built in. Click any reference, like `Acts 18:12`, to open it in the reader, in the WEB or KJV (or the NIV, see below).
- **Search:** <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> searches eras, events, books and writings, and every verse.
- **3D:** a map of places and journeys, a "river of time", and simple models of key artifacts. Switch 3D off in the top bar for a fast 2D map.
- **Kings of Israel and Judah:** the two royal lines side by side as a ledger, one row per accession, with the prophets who spoke in each reign. Dates follow Thiele (1983) or Galil (1996), switched with the same dating control, and co-regencies are marked. Six records from outside the Bible that name these kings (Kurkh Monolith, Black Obelisk, Mesha and Tel Dan steles, Sennacherib's prism, the Babylonian Chronicle) sit at their year and link to the artifact.
- **Reading plan:** "Read the story in historical order" walks the timeline's own events, from Abraham to the end of the apostolic age (34 steps), with their passages. Progress is saved in the browser. In the reader, a bar shows the step, steps through its passages and marks it read. The reader also lists the events a chapter tells.
- **Sources & method:** a page that explains how sure each claim is and lists the full bibliography.

## Run it

```bash
pnpm install      # once
npm run dev       # or: pnpm dev  →  http://localhost:5173
```

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Validates all data, type-checks, and builds to `dist/` |
| `npm run preview` | Serves the built site |
| `npm run validate` | Data checks only: every claim sourced, every Scripture ref resolves |
| `npm run check:links` | Checks every source URL |
| `npm run check:excerpts` | Confirms each quoted ancient text matches its cited translation |
| `npm run check:claims` | Spot-checks 20 claims against their sources |
| `npm run fetch:bible` | Re-downloads the WEB and KJV text into `public/bible/` |
| `npm test` | Unit tests (how notes are paired with events, which event is current) |
| `npm run test:e2e` | Browser tests against a running dev server: the main reading flows in both layouts and on a phone, then an axe accessibility audit in both themes. Needs Chromium; set `BASE_URL` and `CHROMIUM` if they are not `http://localhost:5173/` and `/usr/bin/chromium` |

## The NIV (optional)

The World English Bible and King James Version are public domain and bundled in full.
The NIV is © Biblica, Inc., so it is **not** bundled.

- **Without a key:** the NIV tab offers a link to the passage on BibleGateway.
- **To read the NIV inside the app:**
  1. Get a free key at <https://scripture.api.bible>. The NIV must be available on your plan.
  2. Copy `.env.example` to `.env.local` and fill in `VITE_APIBIBLE_KEY` and `VITE_APIBIBLE_NIV_ID`.
  3. Restart `npm run dev`.

The key ends up in the browser bundle, so only use it for personal or local builds. Don't deploy it publicly.

## How the content is checked

- Every event, book, writing and artifact cites at least one source. The build fails if one doesn't.
- Dates carry a confidence tag:
  - **Attested:** dated artifact or contemporary record
  - **Consensus:** broad scholarly agreement
  - **Debated:** serious disagreement
  - **Tradition:** church or synagogue tradition
- Where traditional and scholarly dates differ, both are shown.

See [docs/SOURCES_AUDIT.md](docs/SOURCES_AUDIT.md) for the latest link, excerpt and claim checks.

## Project layout

```
src/
  data/        eras, events, books, writings, evidence, places, kings, sources (typed, hand-researched)
  bible/       reference parser, text loader, NIV adapter, verse-search worker
  components/  timeline dock, era view, cards, reader, search, library, kings, reading plan, sources page, tour
  lib/         layout logic: event pairing, the kings ledger, the reading plan
  map/         2D map (SVG), pins and routes
  three/       3D scenes (map, river of time, artifacts) and the screen-space label overlay
  styles/      tokens.css (design tokens), app.css
scripts/       data validation, Bible download, link / excerpt / claim checks
tests/         unit tests (*.test.ts) and browser tests (e2e/)
public/bible/  WEB and KJV, one JSON file per book
```

## Licences

- **Bible text:** WEB and KJV are public domain, sourced from [midvash/bible-data](https://github.com/midvash/bible-data).
- **Early church quotations:** public-domain 19th-century translations (ANF/NPNF via New Advent, Whiston's Josephus, Church & Brodribb's Tacitus).
- **Map coastlines:** Natural Earth (public domain).
- **3D artifact models:** simplified illustrations made in code, not scans.
