export const evidenceNotes: Readonly<Record<string, { title: string; description: string }>> = {
  'torn-parchment': { title: 'Torn parchment', description: 'Found beside the bell rope. Its edges are stained with wax.' },
}
export const decisionNotes: Readonly<Record<string, string>> = {
  pray: 'Knelt before the altar.',
  inspect: 'Examined the bell rope.',
  question: 'Questioned the sacristan.',
  accuse: 'Accused the sacristan without proof.',
  restrain: 'Withheld an unsupported accusation.',
  retract: 'Retracted the accusation and apologized.',
  leave: 'Left the chapel.',
}
