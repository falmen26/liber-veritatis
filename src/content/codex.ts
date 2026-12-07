import type { CodexEntry } from '../engine/codex.ts'

export const codexEntries: readonly CodexEntry[] = [
  { id: 'chapel', category: 'Places', title: 'The Chapel', text: 'A place of prayer within the monastery. A solitary candle burns here while the bell remains silent.', unlock: { kind: 'initial' } },
  { id: 'hours', category: 'Traditions', title: 'Canonical Hours', text: 'The daily cycle of communal prayer: Matins, Lauds, Prime, Terce, Sext, None, Vespers and Compline. In this chronicle, actions advance the watches; reading and reflection do not.', unlock: { kind: 'initial' } },
  { id: 'prayer', category: 'Traditions', title: 'Prayer at the Altar', text: 'The vigil offers a moment of devotion amid uncertainty. Prayer is an act of worship, not merely a means to an advantage.', unlock: { kind: 'decision', id: 'pray' } },
  { id: 'sacristan', category: 'People', title: 'The Sacristan', text: 'A sacristan is entrusted with the care of sacred furnishings and preparations for worship. The man questioned in the chapel appears reluctant to speak. His silence alone establishes no guilt.', unlock: { kind: 'decision', id: 'question' } },
  { id: 'parchment', category: 'Discoveries', title: 'The Wax-Stained Parchment', text: 'A fragment of torn parchment found beside the bell rope. Wax stains are visible on its edges. Its origin and meaning remain unknown.', unlock: { kind: 'evidence', id: 'torn-parchment' } },
]
