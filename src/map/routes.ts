/** Journeys and letter routes drawn on the map. Each is tied to the passage or source that narrates it. */
export interface Route {
  id: string
  era: string
  label: string
  kind: 'journey' | 'letter' | 'conquest'
  stops: string[]
  ref?: string
}

export const routes: Route[] = [
  { id: 'abraham', era: 'patriarchs', label: 'Abraham: Ur → Harran → Canaan', kind: 'journey', stops: ['ur', 'haran', 'hebron'], ref: 'Gen 11:31-12:9' },
  { id: 'jacob', era: 'patriarchs', label: 'Jacob’s family into Egypt', kind: 'journey', stops: ['hebron', 'goshen'], ref: 'Gen 46:1-7' },
  { id: 'exodus', era: 'exodus', label: 'Exodus: Egypt → Sinai → Jericho', kind: 'journey', stops: ['goshen', 'sinai', 'moab', 'jericho'], ref: 'Exod 12:37-42' },
  { id: 'samaria-exile', era: 'divided', label: 'Israelites deported to Assyria (722 BC)', kind: 'conquest', stops: ['samaria', 'nineveh'], ref: '2 Kgs 17:5-6' },
  { id: 'sennacherib', era: 'judah', label: 'Sennacherib’s campaign (701 BC)', kind: 'conquest', stops: ['nineveh', 'lachish', 'jerusalem'], ref: '2 Kgs 18:13-17' },
  { id: 'exile', era: 'exile', label: 'Judah taken to Babylon (597 & 586 BC)', kind: 'conquest', stops: ['jerusalem', 'babylon'], ref: '2 Kgs 25:8-11' },
  { id: 'return', era: 'persian', label: 'Return from Babylon under Cyrus', kind: 'journey', stops: ['babylon', 'jerusalem'], ref: 'Ezra 1:1-4' },
  { id: 'nehemiah', era: 'persian', label: 'Nehemiah from Susa', kind: 'journey', stops: ['susa', 'jerusalem'], ref: 'Neh 2:1-11' },
  { id: 'jesus', era: 'jesus', label: 'Bethlehem → Nazareth → Capernaum → Jerusalem', kind: 'journey', stops: ['bethlehem', 'nazareth', 'capernaum', 'jerusalem'], ref: 'Matt 4:12-17' },
  { id: 'paul1', era: 'apostolic', label: 'Paul’s first journey', kind: 'journey', stops: ['antioch', 'salamis', 'lystra', 'antioch'], ref: 'Acts 13:1-14:28' },
  { id: 'paul2', era: 'apostolic', label: 'Paul’s second journey', kind: 'journey', stops: ['antioch', 'tarsus', 'lystra', 'troas', 'philippi', 'thessalonica', 'athens', 'corinth', 'ephesus', 'caesarea'], ref: 'Acts 15:36-18:22' },
  { id: 'paul-rome', era: 'apostolic', label: 'Paul taken to Rome', kind: 'journey', stops: ['caesarea', 'crete', 'rome'], ref: 'Acts 27:1-28:16' },
  { id: 'letter-rom', era: 'apostolic', label: 'Letter: Corinth → Rome (Romans)', kind: 'letter', stops: ['corinth', 'rome'], ref: 'Rom 16:1-2' },
  { id: 'letter-1cor', era: 'apostolic', label: 'Letter: Ephesus → Corinth (1 Corinthians)', kind: 'letter', stops: ['ephesus', 'corinth'], ref: '1 Cor 16:8' },
  { id: 'letter-rev', era: 'apostolic', label: 'Revelation: Patmos → the seven churches', kind: 'letter', stops: ['patmos', 'ephesus', 'smyrna'], ref: 'Rev 1:9-11' },
  { id: 'letter-1clem', era: 'apostolic', label: 'Letter: Rome → Corinth (1 Clement)', kind: 'letter', stops: ['rome', 'corinth'] },
  { id: 'ignatius', era: 'fathers', label: 'Ignatius taken under guard to Rome', kind: 'journey', stops: ['antioch', 'smyrna', 'troas', 'philippi', 'rome'] },
  { id: 'pliny', era: 'fathers', label: 'Letter: Pliny → Emperor Trajan', kind: 'letter', stops: ['bithynia', 'rome'] },
]
