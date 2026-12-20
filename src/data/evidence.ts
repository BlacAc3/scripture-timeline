import type { Evidence } from './types'

/** Physical artifacts and manuscripts that anchor the biblical story in time. */
export const evidence: Evidence[] = [
  {
    id: 'merneptah', name: 'Merneptah Stele', date: { from: -1208, to: -1208 }, confidence: 'attested', era: 'exodus', place: 'egypt', model: 'stele',
    housedAt: 'Egyptian Museum, Cairo (JE 31408)',
    significance: 'A black granite victory hymn of Pharaoh Merneptah. Line 27 reads “Israel is laid waste; his seed is not”, the earliest undisputed extra-biblical mention of Israel.',
    refs: ['Judg 1:27-28'], sources: ['wiki-merneptah', 'bas-merneptah'],
  },
  {
    id: 'mesha', name: 'Mesha Stele (Moabite Stone)', date: { from: -840, to: -840 }, confidence: 'attested', era: 'divided', place: 'moab', model: 'stele',
    housedAt: 'Musée du Louvre, Paris (AO 5066)',
    significance: 'King Mesha of Moab celebrates throwing off Israel’s rule. He names Omri, king of Israel, and Israel’s God YHWH.',
    refs: ['2 Kgs 3:4-5'], sources: ['louvre-mesha'],
  },
  {
    id: 'teldan', name: 'Tel Dan Stele', date: { from: -840, to: -800 }, confidence: 'attested', era: 'divided', place: 'dan', model: 'stele',
    housedAt: 'Israel Museum, Jerusalem',
    significance: 'An Aramaic victory inscription found in 1993–94 that mentions the “House of David” (bytdwd), the earliest outside reference to David’s dynasty.',
    refs: ['2 Kgs 9:14-28'], sources: ['wiki-teldan', 'bas-teldan'],
  },
  {
    id: 'taylor', name: 'Sennacherib’s Prism', date: { from: -691, to: -689 }, confidence: 'attested', era: 'judah', place: 'nineveh', model: 'prism',
    housedAt: 'British Museum (Taylor Prism); copies in Chicago and Jerusalem',
    significance: 'The Assyrian annals of the 701 BC campaign. They claim 46 Judean towns captured and Hezekiah shut in Jerusalem “like a bird in a cage”, but they do not claim the city fell.',
    refs: ['2 Kgs 18:13-16', '2 Kgs 19:35-36'], sources: ['bm-taylor', 'brit-assyria'],
  },
  {
    id: 'siloam', name: 'Siloam Tunnel Inscription', date: { from: -705, to: -701 }, confidence: 'attested', era: 'judah', place: 'jerusalem', model: 'inscription',
    housedAt: 'Istanbul Archaeology Museums',
    significance: 'Paleo-Hebrew text describing tunnellers meeting “pick against pick”, matching Hezekiah’s water tunnel.',
    refs: ['2 Kgs 20:20'], sources: ['wiki-siloam'],
  },
  {
    id: 'ketef', name: 'Ketef Hinnom Silver Scrolls', date: { from: -650, to: -587 }, confidence: 'attested', era: 'judah', place: 'jerusalem', model: 'amulet',
    housedAt: 'Israel Museum, Jerusalem',
    significance: 'Two rolled silver amulets bearing the Priestly Blessing: “May YHWH bless you and keep you…”. They are the oldest surviving text paralleling a biblical verse.',
    refs: ['Num 6:24-26'], sources: ['wiki-ketef'],
  },
  {
    id: 'lachish-letters', name: 'Lachish Letters', date: { from: -589, to: -587 }, confidence: 'attested', era: 'judah', place: 'lachish', model: 'tablet',
    housedAt: 'British Museum & Israel Museum',
    significance: 'Ink letters on pottery (ostraca) from a Judean officer during Babylon’s advance. Letter 4 says the signal fires of Azekah can no longer be seen, the same moment Jeremiah 34:7 describes.',
    refs: ['Jer 34:6-7'], sources: ['wiki-lachish-letters'],
  },
  {
    id: 'babylon-chronicle', name: 'Babylonian Chronicle (ABC 5)', date: { from: -597, to: -597 }, confidence: 'attested', era: 'judah', place: 'babylon', model: 'tablet',
    housedAt: 'British Museum (BM 21946)',
    significance: 'A cuneiform chronicle recording that Nebuchadnezzar “seized the city of Judah” on 2 Adar (16 March 597 BC) and appointed a king of his choice.',
    refs: ['2 Kgs 24:10-17'], sources: ['bm-chronicle', 'brit-nebuchadnezzar'],
  },
  {
    id: 'cyrus', name: 'Cyrus Cylinder', date: { from: -539, to: -530 }, confidence: 'attested', era: 'persian', place: 'babylon', model: 'cylinder',
    housedAt: 'British Museum (BM 90920)',
    significance: 'Cyrus’ proclamation after taking Babylon: he returned displaced peoples and their gods to their sanctuaries. It fits the policy described in Ezra 1.',
    refs: ['Ezra 1:1-4', 'Isa 45:1'], sources: ['bm-cyrus', 'brit-cyrus'],
  },
  {
    id: 'isaiah-scroll', name: 'Great Isaiah Scroll (1QIsaᵃ)', date: { from: -150, to: -100 }, confidence: 'attested', era: 'hellenistic', place: 'qumran', model: 'scroll',
    housedAt: 'Shrine of the Book, Israel Museum',
    significance: 'A complete 7.3 m scroll of all 66 chapters of Isaiah, about 1,000 years older than the earliest previously known Hebrew copies. It largely agrees with the later Masoretic text.',
    refs: ['Isa 53:1-12', 'Isa 40:1-8'], sources: ['dss-isaiah', 'dss-library', 'brit-dss'],
  },
  {
    id: 'pilate', name: 'Pilate Stone', date: { from: 26, to: 36 }, confidence: 'attested', era: 'jesus', place: 'caesarea', model: 'inscription',
    housedAt: 'Israel Museum, Jerusalem',
    significance: 'A dedication found at Caesarea in 1961 naming “[Pon]tius Pilatus, [Praef]ectus Iuda[eae]”. It confirms Pilate’s title and office.',
    refs: ['Matt 27:2', 'Luke 3:1'], sources: ['wiki-pilate-stone'],
  },
  {
    id: 'gallio', name: 'Delphi (Gallio) Inscription', date: { from: 52, to: 52 }, confidence: 'attested', era: 'apostolic', place: 'delphi', model: 'inscription',
    housedAt: 'Delphi Archaeological Museum',
    significance: 'A letter of Claudius naming Gallio as proconsul of Achaia. It fixes Paul’s hearing (Acts 18:12) to about AD 51–52 and is the anchor for all of Pauline chronology.',
    refs: ['Acts 18:12-17'], sources: ['wiki-gallio', 'murphy-oconnor'],
  },
  {
    id: 'p52', name: 'Papyrus 52 (Rylands)', date: { from: 125, to: 175 }, confidence: 'debated', era: 'fathers', place: 'egypt', model: 'papyrus',
    housedAt: 'John Rylands Library, Manchester (P.Ryl. 457)',
    significance: 'A credit-card-sized fragment of John 18:31–33, 37–38. It is often dated to about 125, but recent palaeographers allow a range into the late 2nd century. Either way it is among the earliest New Testament manuscripts.',
    refs: ['John 18:31-33', 'John 18:37-38'], sources: ['rylands-p52', 'nongbri-p52'],
  },
  {
    id: 'sinaiticus', name: 'Codex Sinaiticus', date: { from: 330, to: 360 }, confidence: 'consensus', era: 'councils', place: 'sinai-monastery', model: 'codex',
    housedAt: 'British Library (most leaves), Leipzig, St Petersburg, and St Catherine’s Monastery',
    significance: 'The oldest complete New Testament, in Greek on parchment. It also contains the Epistle of Barnabas and part of the Shepherd of Hermas, and the whole of it is digitised online.',
    refs: ['Mark 16:8', 'John 7:53-8:11'], sources: ['sinaiticus', 'wiki-sinaiticus', 'metzger-text'],
  },
]
