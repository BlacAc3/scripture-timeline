# Sources audit

How the content in this app was checked, and what the latest check found.
Last run: 20 December 2026.

## What every item must have (enforced at build time)

`pnpm build` runs `scripts/validate-data.ts` first and refuses to build if:

- an era event, Bible book, writing or artifact has no source;
- a source id is cited that does not exist in `src/data/sources.ts`;
- a Scripture reference fails to parse or points past the end of a chapter in the bundled WEB text;
- a date range is reversed, or an item points at an unknown era or place.

Current totals: 15 eras · 57 events · 66 books · 15 writings · 14 artifacts · 94 sources.
One source (`brit-nt-canon`) is listed in the bibliography but not cited by any item.

## Three repeatable checks

| Command | What it does | Latest result |
| --- | --- | --- |
| `pnpm check:links` | Requests every source URL (max 6 at a time) | 81 URLs: 66 ok, 14 blocked to bots (Britannica, British Museum: HTTP 403, they open in a browser), 1 unreachable (see below). 13 sources are printed books with no URL. |
| `pnpm check:excerpts` | Confirms each quoted excerpt of an early writing appears word for word in the public-domain translation it cites | **15 / 15 confirmed** |
| `pnpm check:claims` | Spot-checks 20 factual claims against the pages they cite | **20 / 20 supported** |

### Excerpts (all 15)

Each excerpt is split into overlapping 8-word windows. It passes when at least 80% of the windows are found in the cited page. Small differences are allowed, such as modernised punctuation or a dropped verse number.

| Writing | Passage | Translation checked against |
| --- | --- | --- |
| Didache | 7.1–2 | ANF 7, New Advent |
| 1 Clement | 47.1–3 | ANF 9, New Advent |
| Ignatius | Romans 4 | ANF 1, New Advent |
| Polycarp | Philippians 12.1 | ANF 1, New Advent |
| Martyrdom of Polycarp | 9.3 | ANF 1, New Advent |
| Shepherd of Hermas | Mandate 1 | ANF 2, New Advent (Book 2) |
| Justin Martyr | First Apology 67 | ANF 1, New Advent |
| Irenaeus | Against Heresies 3.1.1 | ANF 1, New Advent |
| Muratorian Fragment | lines 73–80 | earlychristianwritings.com |
| Eusebius | Church History 3.25.1–2 | NPNF2 1, New Advent |
| Creed of Nicaea | — | NPNF2 14, New Advent |
| Athanasius | Festal Letter 39.6 | NPNF2 4, New Advent |
| Josephus | Antiquities 20.9.1 | Whiston, Project Gutenberg |
| Tacitus | Annals 15.44 | Church & Brodribb, Perseus |
| Pliny the Younger | Letters 10.96.7 | earlychristianwritings.com |

### Claims (20 spot-checks)

A claim passes when every key phrase appears in the cited page.

| Item | Claim | Cited page |
| --- | --- | --- |
| Merneptah Stele | Names “Israel”, c. 1208 BC | Wikipedia |
| Tel Dan stele | “House of David”, 9th century BC | Wikipedia |
| Sennacherib’s prism | Hezekiah shut up “like a bird in a cage” | Wikipedia (Taylor prism) |
| Sennacherib’s campaign | 46 Judean towns captured | Wikipedia (Taylor prism) |
| Siloam inscription | Commemorates Hezekiah’s tunnel | Wikipedia |
| Ketef Hinnom amulets | Quote the Priestly Blessing (Num 6) | Wikipedia |
| Lachish letters | Babylonian assault, Azekah signal | Wikipedia |
| Babylonian Chronicle | Jerusalem taken 2 Adar, 597 BC | Wikipedia |
| Pilate stone | Found at Caesarea; names Pilate and the Tiberieum | Wikipedia |
| Gallio (Delphi) inscription | Claudius names Gallio; c. AD 52 | Wikipedia |
| P52 | Fragment of John 18; its date is debated (Nongbri) | Wikipedia |
| Codex Sinaiticus | Fourth-century complete New Testament | Wikipedia |
| Nero’s persecution | Tacitus: Nero blamed the Christians | Perseus (Annals 15.44) |
| Pliny | Christians sing to Christ “as to a god” | Letters 10.96 |
| Athanasius, 367 | Lists the NT books; commends the Didache and Hermas for reading | New Advent |
| Carthage, 397 | Canon list. Its “Epistles of Paul, xiv” include Hebrews, giving the 27-book NT | New Advent |
| Edict of Milan | AD 313, Constantine and Licinius | Wikipedia |
| Gutenberg | Printed Bible, c. 1455 | Wikipedia |
| Tyndale | English NT 1526; executed 1536 | Wikipedia |
| King James Version | Published 1611 | Wikipedia |

## Fixes made during this audit

- **Shepherd of Hermas:** the source link pointed to Book 1 (Visions), but the excerpt quotes Mandate 1. The link now points to Book 2 (Commandments) and the excerpt matches 4 of 4 windows.

## Known limits

- **codexsinaiticus.org** timed out from the audit machine (a network or hosting problem, not a bad URL). It is the official project site, so it stays. The same item also cites the Wikipedia overview.
- **Britannica and the British Museum** block automated requests (HTTP 403). These links were opened by hand and work in a normal browser.
- **Automated checks prove the words are on the cited page, not that the page is right.** That is why primary texts and museum catalogue entries are preferred. Wikipedia is used only for artifact overviews; each such item also cites a primary text, a museum or scholarship. Contested points (authorship, dating) are marked *Debated* or *Tradition* and show both the traditional and the scholarly date.
- **Printed scholarship** (Metzger, Bruce, Brown, Holmes, Chadwick, Finkelstein and others) has no URL and is cited for interpretation, not quotation.
