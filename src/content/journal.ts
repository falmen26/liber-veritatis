import { characters } from './characters.ts'
import { abbey } from './abbey.ts'

export const evidenceNotes: Readonly<Record<string, { title: string; description: string }>> = {
  'torn-parchment': { title: 'Torn parchment', description: 'Found beside the bell rope. Its edges are stained with wax.' },
}
export const decisionNotes: Readonly<Record<string, string>> = {
  ...Object.fromEntries(abbey.locations.map(place => ['travel-' + place.id, 'Went to the ' + place.title.toLowerCase() + '.'])),
  ...Object.fromEntries(characters.flatMap(c=>[c.id,c.id+'--guarded',c.id+'--reconciliation'].map(id=>['talk-'+id,'Spoke with '+c.name+'.']))),
  'return-conversation': 'Concluded the conversation.',
  'wait-watch': 'Waited until the next watch.',
  'request-permission': 'Received permission to enter the sacristy.',
  pray: 'Knelt before the altar.',
  inspect: 'Examined the bell rope.',
  question: 'Questioned the sacristan.',
  accuse: 'Accused the sacristan without proof.',
  restrain: 'Withheld an unsupported accusation.',
  retract: 'Retracted the accusation and apologized.',
  leave: 'Left the chapel.',
}
