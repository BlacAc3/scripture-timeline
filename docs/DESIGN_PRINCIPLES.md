# Design principles

The layout applies Japanese design ideas as rules of composition. They add no Japanese text or motifs.

| Principle | Meaning | Where it shows |
|---|---|---|
| **Ma** (interval) | Space and pause are part of the design | `--ma-1…4` layout spacing kept apart from the small `--s-*` component spacing; columns separated by space instead of borders; items arrive one after another (`--beat`) |
| **Kanso** (simplicity) | Remove what isn't needed | One paper tone for all columns; cards with no shadows; confidence shown as a dot and a word, not a filled pill |
| **Fukinsei** (asymmetry) | Balance without symmetry | Three unequal columns (360 / fluid / 410); a short, off-centre brush rule under the era eyebrow |
| **Shibumi** (understated) | Beauty that does not call attention to itself | Hairline borders, muted tints, a faint wash for the current event |
| **Shizen** (naturalness) | Nothing forced or artificial | A faint paper grain on the page; soft, unhurried easing (`--ease-calm`) |
| **Yugen** (subtle depth) | Suggest rather than show everything | A soft fade at the lower edge of each side column hints that more follows |
| **Datsuzoku** (break from routine) | One unexpected moment | Each era title settles from soft to sharp, like ink on paper, and that happens only on era change |
| **Seijaku** (calm) | Stillness | No hover lift, no loading pulse, no shadow jumps; longer, slower transitions |
| **Yohaku no bi** (beauty of empty space) | Leave room around what matters | 62ch reading measure, 1.75–1.9 line height, wide margins in the reader and on the Library and Sources pages |

## Layout principles

| Principle | Source idea | Where it shows |
|---|---|---|
| **Tokonoma** (the alcove) | A room has one place where attention rests, holding only one or two things | The era (centre column) is the focal point. The side columns step back: their headings become small labels, the current event is marked by a single coloured stroke instead of a filled box, and other event titles are a shade quieter |
| **Jo-ha-kyu** (opening, development, swift close) | The three-part tempo of Noh and Japanese performing arts | When an era opens, the centre arrives first, the events follow, and the right column closes the sequence at a quicker beat |
| **Emakimono** (narrative handscroll) | A long scroll read in sections, where position along it is time | The timeline is one quiet ink-toned scroll. Only the era being read is in full colour; the others keep a thin coloured edge |
| **Miegakure** (hide and reveal) | Garden paths screen views so they open gradually | Side columns fade out at their lower edge; the map peeks in below the era text; sources and card details open on demand |
| **Kakemono labels** (fukinsei) | A hanging title slip beside its work | On Library and Sources, each section's name hangs in a narrow column of its own and stays in view while its contents scroll. Page titles and introductions sit side by side in unequal parts |
| **Shibui index** | Understatement | Library entries are an index on paper (a hairline and a short era-coloured stroke), not a wall of boxed cards; the Sources method notes are separated by space, not boxes |

## Dark theme

"Lamplight": warm ink paper with parchment text, and rose and gold accents lightened to keep WCAG AA contrast. It follows the system setting by default; the sun/moon button in the top bar cycles through System, Light and Dark. The choice is applied before first paint, so the page never flashes light.

`prefers-reduced-motion` sets all durations and the stagger beat to zero.

Sources: [Emakimono (Met Museum)](https://www.metmuseum.org/en/essays/japanese-illustrated-handscrolls); [Miegakure (JAANUS)](https://projects.mcah.columbia.edu/jaanus/record/miegakure); [Tokonoma](https://en.wikipedia.org/wiki/Tokonoma); Hisamatsu, *Zen and the Fine Arts*, via [Presentation Zen](https://presentationzen.com/blog/7-japanese-aesthetic-principles-to-change-your-thinking); [Stanford Encyclopedia of Philosophy: Japanese Aesthetics](https://plato.stanford.edu/entries/japanese-aesthetics/); [Ma (negative space)](https://en.wikipedia.org/wiki/Ma_(negative_space)); [Seattle Japanese Garden: Yohaku no bi](https://www.seattlejapanesegarden.org/blog/2016/03/15/yohaku-no-bi-the-beauty-of-empty-space).

## Era layouts: one scroll (default) or three columns

The era page has two layouts. The button beside the theme toggle switches between them, and the choice is saved.

- **One scroll (default).** This is the emakimono taken literally: each era is read as one path. It runs from the title, to a wide map, through each event in turn, to an index of the era, and ends at a threshold that leads into the next era.
  - **Tokonoma:** one alcove at a time. Only the event being read carries the era's colour.
  - **Miegakure:** books, writings and artifacts hang closed in the margin beside the event they belong to. A Bible book goes beside the event nearest to when it was written. An artifact or writing goes beside an event that cites the same book of Scripture, or else beside the nearest event in time (`src/lib/pair.ts`).
    - Each note is one line, a name and a date, and opens in place.
    - The margin names each kind once ("Written about now", "Writings", "Evidence") instead of labelling every note, so a long margin stays readable without being folded.
  - **Kanso in the head:** the title sits in the reading column. The empty margin beside it gives a quiet count of what the era holds, linked to the index at the end.
  - **One line of facts per event:** place, passages and sources share a row beneath the text. A place name is a link: it scrolls up to the map (kept to about 45% of the screen) and selects that pin. A "Back to …" button then returns to the event.
  - **The playhead follows the reader.** Scrolling past an event moves the timeline to its date; reaching the bottom makes the last event current. Dragging the timeline within an era scrolls the page to the matching event. The store records whether the timeline or the page moved the year (`yearFrom`), so the two never chase each other.
- **Three columns.** The original overview, which shows all of an era's content at once.

## Chrome that steps back

- **The timeline dock** is a 56px strip at rest: the year, the era and the colour bands. While it is hovered or focused it grows upward over the page, without moving it, to show the book marks and the legend. Era changes are on the bands and the ←/→ keys, so it has no separate arrow buttons.
- **On a phone** the top bar is one row: the mark, the three pages and search. Dating, 3D, layout, theme and the tour sit in a settings menu that closes on Escape, an outside tap or a new page.
- **The tour** has its own text for each layout and scrolls each step's target into view.

## Kings and the reading plan

- **The kings board is a ledger, not a Gantt chart.** Kings dates each king by the other kingdom ("in the twentieth year of Jeroboam…"), so the board does the same: one row per accession, Israel and Judah facing each other, and the prophets as thin pills on the outer edges. Row height grows a little with the years until the next row, so long reigns look long without short ones becoming unreadable (`src/lib/kingsBoard.ts`).
- **Both chronologies, never one.** The dating control picks Thiele or Galil, and the detail panel always shows both. Ussher-style single dates are not used.
- **Evidence where it touches the line.** A small marker in the year column shows where an outside record names a king. It leads to the record card, and from there to the artifact in its era.
- **The plan adds no content.** It is built from the timeline's events and their passages (`src/lib/plan.ts`), so it stays sourced and in step with the eras. Progress is local; there is no account.
