import type { Range } from './types'

/**
 * The kings of Israel and Judah, side by side.
 *
 * Reign dates follow two published chronologies, which the app's dating switch chooses between:
 *  - traditional → Edwin R. Thiele, The Mysterious Numbers of the Hebrew Kings (1983)
 *  - scholarly   → Gershon Galil, The Chronology of the Kings of Israel and Judah (1996)
 * Both are as tabulated in Wikipedia's "Kings of Israel and Judah" (columns "Thiele" and "Galil").
 * David and Solomon are not given separately there, so their reigns count back from Rehoboam's
 * accession using the Bible's own forty-year totals (1 Kgs 2:11; 11:42), and are marked as tradition.
 *
 * Years are negative (BC). A one-year reign has from === to.
 */

export type Kingdom = 'united' | 'judah' | 'israel'

export interface Ruler {
  id: string
  name: string
  /** other names the Bible uses */
  alt?: string
  kingdom: Kingdom
  /** the dynasty, as Kings presents the houses */
  house: string
  thiele: Range
  galil: Range
  /** where the Bible tells the reign */
  refs: string[]
  note?: string
}

const r = (from: number, to: number = from): Range => ({ from: -from, to: -to })

export const rulers: Ruler[] = [
  // ── United monarchy ────────────────────────────────────────────────
  { id: 'david', name: 'David', kingdom: 'united', house: 'David', thiele: r(1010, 970), galil: r(1010, 970), refs: ['2 Sam 5:1-5', '1 Kgs 2:10-12'], note: 'Forty years by the Bible’s count (1 Kgs 2:11), counted back from Rehoboam. Not independently dated; the Tel Dan Stele later names his dynasty.' },
  { id: 'solomon', name: 'Solomon', kingdom: 'united', house: 'David', thiele: r(970, 931), galil: r(970, 931), refs: ['1 Kgs 1:32-40', '1 Kgs 11:41-43'], note: 'Forty years by the Bible’s count (1 Kgs 11:42). The kingdom divides at his death.' },

  // ── Judah ─────────────────────────────────────────────────────────
  { id: 'rehoboam', name: 'Rehoboam', kingdom: 'judah', house: 'David', thiele: r(931, 913), galil: r(931, 914), refs: ['1 Kgs 12:1-24', '1 Kgs 14:21-31'] },
  { id: 'abijah', name: 'Abijah', alt: 'Abijam', kingdom: 'judah', house: 'David', thiele: r(913, 911), galil: r(914, 911), refs: ['1 Kgs 15:1-8'] },
  { id: 'asa', name: 'Asa', kingdom: 'judah', house: 'David', thiele: r(911, 870), galil: r(911, 870), refs: ['1 Kgs 15:9-24'] },
  { id: 'jehoshaphat', name: 'Jehoshaphat', kingdom: 'judah', house: 'David', thiele: r(870, 848), galil: r(870, 845), refs: ['1 Kgs 22:41-50'] },
  { id: 'jehoram-j', name: 'Jehoram', alt: 'Joram', kingdom: 'judah', house: 'David', thiele: r(848, 841), galil: r(851, 843), refs: ['2 Kgs 8:16-24'] },
  { id: 'ahaziah-j', name: 'Ahaziah', kingdom: 'judah', house: 'David', thiele: r(841), galil: r(843, 842), refs: ['2 Kgs 8:25-29', '2 Kgs 9:27-29'] },
  { id: 'athaliah', name: 'Athaliah', kingdom: 'judah', house: 'Omri', thiele: r(841, 835), galil: r(842, 835), refs: ['2 Kgs 11:1-20'], note: 'The only queen to rule in her own right: Ahab’s daughter (or sister), who seized the throne of Judah.' },
  { id: 'joash-j', name: 'Joash', alt: 'Jehoash', kingdom: 'judah', house: 'David', thiele: r(835, 796), galil: r(835, 802), refs: ['2 Kgs 12:1-21'] },
  { id: 'amaziah', name: 'Amaziah', kingdom: 'judah', house: 'David', thiele: r(796, 767), galil: r(805, 776), refs: ['2 Kgs 14:1-22'] },
  { id: 'uzziah', name: 'Uzziah', alt: 'Azariah', kingdom: 'judah', house: 'David', thiele: r(767, 740), galil: r(788, 736), refs: ['2 Kgs 15:1-7'] },
  { id: 'jotham', name: 'Jotham', kingdom: 'judah', house: 'David', thiele: r(740, 732), galil: r(758, 742), refs: ['2 Kgs 15:32-38'], note: 'Ran the kingdom while his father Uzziah was ill (2 Kgs 15:5), so some reckonings overlap the two reigns.' },
  { id: 'ahaz', name: 'Ahaz', kingdom: 'judah', house: 'David', thiele: r(732, 716), galil: r(742, 726), refs: ['2 Kgs 16:1-20'] },
  { id: 'hezekiah', name: 'Hezekiah', kingdom: 'judah', house: 'David', thiele: r(716, 687), galil: r(726, 697), refs: ['2 Kgs 18:1-12', '2 Kgs 18:13-19:37', '2 Kgs 20:1-21'] },
  { id: 'manasseh', name: 'Manasseh', kingdom: 'judah', house: 'David', thiele: r(687, 643), galil: r(697, 642), refs: ['2 Kgs 21:1-18'] },
  { id: 'amon', name: 'Amon', kingdom: 'judah', house: 'David', thiele: r(643, 641), galil: r(642, 640), refs: ['2 Kgs 21:19-26'] },
  { id: 'josiah', name: 'Josiah', kingdom: 'judah', house: 'David', thiele: r(641, 609), galil: r(640, 609), refs: ['2 Kgs 22:1-20', '2 Kgs 23:1-30'] },
  { id: 'jehoahaz-j', name: 'Jehoahaz', kingdom: 'judah', house: 'David', thiele: r(609), galil: r(609), refs: ['2 Kgs 23:31-34'] },
  { id: 'jehoiakim', name: 'Jehoiakim', kingdom: 'judah', house: 'David', thiele: r(609, 598), galil: r(609, 598), refs: ['2 Kgs 23:34-24:7'] },
  { id: 'jehoiachin', name: 'Jehoiachin', alt: 'Jeconiah', kingdom: 'judah', house: 'David', thiele: r(598), galil: r(598, 597), refs: ['2 Kgs 24:8-17', '2 Kgs 25:27-30'] },
  { id: 'zedekiah', name: 'Zedekiah', kingdom: 'judah', house: 'David', thiele: r(597, 586), galil: r(597, 586), refs: ['2 Kgs 24:18-20', '2 Kgs 25:1-7'] },

  // ── Israel ────────────────────────────────────────────────────────
  { id: 'jeroboam-i', name: 'Jeroboam I', kingdom: 'israel', house: 'Jeroboam', thiele: r(931, 910), galil: r(931, 909), refs: ['1 Kgs 12:20-33', '1 Kgs 14:19-20'] },
  { id: 'nadab', name: 'Nadab', kingdom: 'israel', house: 'Jeroboam', thiele: r(910, 909), galil: r(909, 908), refs: ['1 Kgs 15:25-31'] },
  { id: 'baasha', name: 'Baasha', kingdom: 'israel', house: 'Baasha', thiele: r(909, 886), galil: r(908, 885), refs: ['1 Kgs 15:32-34', '1 Kgs 16:1-7'] },
  { id: 'elah', name: 'Elah', kingdom: 'israel', house: 'Baasha', thiele: r(886, 885), galil: r(885, 884), refs: ['1 Kgs 16:8-14'] },
  { id: 'zimri', name: 'Zimri', kingdom: 'israel', house: 'Zimri', thiele: r(885), galil: r(884), refs: ['1 Kgs 16:15-20'], note: 'Reigned seven days (1 Kgs 16:15).' },
  { id: 'tibni', name: 'Tibni', kingdom: 'israel', house: 'Tibni', thiele: r(885, 880), galil: r(884, 880), refs: ['1 Kgs 16:21-22'], note: 'A rival claimant while Omri fought for the throne. Galil gives him no reign of his own; the bar shows the years of the contest.' },
  { id: 'omri', name: 'Omri', kingdom: 'israel', house: 'Omri', thiele: r(885, 874), galil: r(884, 873), refs: ['1 Kgs 16:23-28'] },
  { id: 'ahab', name: 'Ahab', kingdom: 'israel', house: 'Omri', thiele: r(874, 853), galil: r(873, 852), refs: ['1 Kgs 16:29-34', '1 Kgs 22:34-40'] },
  { id: 'ahaziah-i', name: 'Ahaziah', kingdom: 'israel', house: 'Omri', thiele: r(853, 852), galil: r(852, 851), refs: ['1 Kgs 22:51-53', '2 Kgs 1:1-18'] },
  { id: 'joram-i', name: 'Joram', alt: 'Jehoram', kingdom: 'israel', house: 'Omri', thiele: r(852, 841), galil: r(851, 842), refs: ['2 Kgs 3:1-3', '2 Kgs 9:14-26'] },
  { id: 'jehu', name: 'Jehu', kingdom: 'israel', house: 'Jehu', thiele: r(841, 814), galil: r(842, 815), refs: ['2 Kgs 9:1-13', '2 Kgs 10:28-36'] },
  { id: 'jehoahaz-i', name: 'Jehoahaz', kingdom: 'israel', house: 'Jehu', thiele: r(814, 798), galil: r(819, 804), refs: ['2 Kgs 13:1-9'] },
  { id: 'jehoash-i', name: 'Jehoash', alt: 'Joash', kingdom: 'israel', house: 'Jehu', thiele: r(798, 782), galil: r(805, 790), refs: ['2 Kgs 13:10-25'] },
  { id: 'jeroboam-ii', name: 'Jeroboam II', kingdom: 'israel', house: 'Jehu', thiele: r(782, 753), galil: r(790, 750), refs: ['2 Kgs 14:23-29'] },
  { id: 'zechariah-k', name: 'Zechariah', kingdom: 'israel', house: 'Jehu', thiele: r(753), galil: r(750, 749), refs: ['2 Kgs 15:8-12'], note: 'Reigned six months (2 Kgs 15:8).' },
  { id: 'shallum', name: 'Shallum', kingdom: 'israel', house: 'Shallum', thiele: r(752), galil: r(749), refs: ['2 Kgs 15:13-15'], note: 'Reigned one month (2 Kgs 15:13).' },
  { id: 'menahem', name: 'Menahem', kingdom: 'israel', house: 'Menahem', thiele: r(752, 742), galil: r(749, 738), refs: ['2 Kgs 15:16-22'] },
  { id: 'pekahiah', name: 'Pekahiah', kingdom: 'israel', house: 'Menahem', thiele: r(742, 740), galil: r(738, 736), refs: ['2 Kgs 15:23-26'] },
  { id: 'pekah', name: 'Pekah', kingdom: 'israel', house: 'Pekah', thiele: r(740, 732), galil: r(736, 732), refs: ['2 Kgs 15:27-31'] },
  { id: 'hoshea', name: 'Hoshea', kingdom: 'israel', house: 'Hoshea', thiele: r(732, 722), galil: r(732, 722), refs: ['2 Kgs 17:1-6'], note: 'Samaria falls to Assyria at the end of his reign, and the northern kingdom ends.' },
]

export const rulerById: Record<string, Ruler> = Object.fromEntries(rulers.map((x) => [x.id, x]))

/**
 * Prophets, placed by the kings the Bible itself names for them. For the writing prophets
 * that is the book's opening verse; for Elijah, Elisha, Jonah and Huldah it is the narrative
 * in Kings. The bar spans those reigns: it says when they were active, not how long.
 */
export interface Prophet {
  id: string
  name: string
  kingdom: 'judah' | 'israel'
  /** ruler ids, as named in `ref` */
  under: string[]
  /** the verse that names the kings */
  ref: string
  /** the book that bears their name, if any (canon id) */
  book?: string
}

export const prophets: Prophet[] = [
  { id: 'elijah', name: 'Elijah', kingdom: 'israel', under: ['ahab', 'ahaziah-i'], ref: '1 Kgs 17:1' },
  { id: 'elisha', name: 'Elisha', kingdom: 'israel', under: ['joram-i', 'jehu', 'jehoahaz-i', 'jehoash-i'], ref: '2 Kgs 13:14' },
  { id: 'jonah', name: 'Jonah', kingdom: 'israel', under: ['jeroboam-ii'], ref: '2 Kgs 14:25', book: 'Jonah' },
  { id: 'amos', name: 'Amos', kingdom: 'israel', under: ['uzziah', 'jeroboam-ii'], ref: 'Amos 1:1', book: 'Amos' },
  { id: 'hosea', name: 'Hosea', kingdom: 'israel', under: ['uzziah', 'jotham', 'ahaz', 'hezekiah', 'jeroboam-ii'], ref: 'Hos 1:1', book: 'Hos' },
  { id: 'isaiah', name: 'Isaiah', kingdom: 'judah', under: ['uzziah', 'jotham', 'ahaz', 'hezekiah'], ref: 'Isa 1:1', book: 'Isa' },
  { id: 'micah', name: 'Micah', kingdom: 'judah', under: ['jotham', 'ahaz', 'hezekiah'], ref: 'Mic 1:1', book: 'Mic' },
  { id: 'zephaniah', name: 'Zephaniah', kingdom: 'judah', under: ['josiah'], ref: 'Zeph 1:1', book: 'Zeph' },
  { id: 'huldah', name: 'Huldah', kingdom: 'judah', under: ['josiah'], ref: '2 Kgs 22:14' },
  { id: 'jeremiah', name: 'Jeremiah', kingdom: 'judah', under: ['josiah', 'jehoiakim', 'zedekiah'], ref: 'Jer 1:2-3', book: 'Jer' },
]

/** Records from outside the Bible that name a king of Israel or Judah. */
export interface Anchor {
  id: string
  /** BC as a negative year */
  year: number
  title: string
  text: string
  rulers: string[]
  /** an artifact already in the timeline, if any */
  evidence?: string
  /** true when the record is itself dated to the year (e.g. a battle in a dated reign) */
  dated: boolean
  sources: string[]
}

export const anchors: Anchor[] = [
  { id: 'qarqar', year: -853, title: 'Battle of Qarqar', text: 'Shalmaneser III’s Kurkh Monolith lists “Ahab the Israelite” among the kings who fought him, with 2,000 chariots. It is the earliest dated mention of a king of Israel, and Thiele uses it to fix Ahab’s last year.', rulers: ['ahab'], dated: true, sources: ['wiki-kurkh', 'thiele'] },
  { id: 'black-obelisk', year: -841, title: 'Jehu’s tribute', text: 'Shalmaneser III’s Black Obelisk shows “Jehu son of Omri” (that is, of Omri’s land) bowing with tribute, in the Assyrian king’s 18th year.', rulers: ['jehu'], dated: true, sources: ['wiki-black-obelisk', 'thiele'] },
  { id: 'mesha-omri', year: -840, title: 'Mesha names Omri', text: 'The king of Moab recalls that “Omri was king of Israel and oppressed Moab many days”, then claims to have thrown off his son’s rule (compare 2 Kgs 3).', rulers: ['omri', 'ahab'], evidence: 'mesha', dated: false, sources: ['louvre-mesha'] },
  { id: 'teldan-house', year: -841, title: 'The “House of David”', text: 'An Aramean king, probably Hazael, boasts of killing a king of Israel and a king of the “House of David”: most read them as Joram and Ahaziah, killed in 841 (2 Kgs 9).', rulers: ['joram-i', 'ahaziah-j'], evidence: 'teldan', dated: false, sources: ['wiki-teldan'] },
  { id: 'sennacherib-701', year: -701, title: 'Sennacherib besieges Jerusalem', text: 'Sennacherib’s annals say he shut up “Hezekiah the Judahite” in Jerusalem “like a bird in a cage”, and list the tribute he sent (2 Kgs 18:13-16).', rulers: ['hezekiah'], evidence: 'taylor', dated: true, sources: ['bm-taylor'] },
  { id: 'chronicle-597', year: -597, title: 'Jerusalem taken', text: 'The Babylonian Chronicle dates Nebuchadnezzar’s capture of Jerusalem to 2 Adar of his 7th year (16 March 597 BC): he seized its king and set up a king of his own choice (2 Kgs 24:10-17).', rulers: ['jehoiachin', 'zedekiah'], evidence: 'babylon-chronicle', dated: true, sources: ['bm-chronicle'] },
]

export const KING_SOURCES = ['wiki-kings', 'thiele', 'galil']

/** The reign under the chosen dating: Thiele for "traditional", Galil for "scholarly". */
export const reign = (x: Ruler, dating: 'traditional' | 'scholarly'): Range => (dating === 'traditional' ? x.thiele : x.galil)
export const CHRONOLOGY_NAME = { traditional: 'Thiele (1983)', scholarly: 'Galil (1996)' } as const

/** When a prophet was active: from the first to the last reign the Bible names. */
export function prophetSpan(p: Prophet, dating: 'traditional' | 'scholarly'): Range {
  const rs = p.under.map((id) => reign(rulerById[id], dating))
  return { from: Math.min(...rs.map((x) => x.from)), to: Math.max(...rs.map((x) => x.to)) }
}
