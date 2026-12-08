import type { Choice, Scene, Story } from '../engine/narrative.ts'

import { encounterChoices, encounterScenes } from '../engine/persona.ts'
import { characters } from './characters.ts'
import { abbey } from './abbey.ts'
import { travelChoices } from '../engine/world.ts'

const inspect: Choice = { id: 'inspect', label: 'Examine the bell rope', timeCost: 2, next: 'inspect', condition: { kind: 'missingEvidence', evidence: 'torn-parchment' }, effects: [{ kind: 'evidence', evidence: 'torn-parchment' }, { kind: 'item', id: 'torn-parchment', delta: 1 }] }
const leave: Choice = { id: 'leave', label: 'Leave the chapel', timeCost: 1, next: 'ending' }

function explore(location:string, scene:string): Choice[] {
  return [...encounterChoices(characters,location),...travelChoices(abbey,location),{id:'wait-watch',label:'Wait until the next watch',next:scene,timeCost:1}]
}
const places: Record<string, Scene> = Object.fromEntries(abbey.locations.filter(place => !['bell-tower','gate'].includes(place.id)).map(place => {
  const choices: Choice[] = explore(place.id,place.scene)
  if (place.id === 'chapel') choices.unshift(inspect)
  if (place.id === 'chapter-house') choices.unshift({id:'request-permission',label:'Ask permission to enter the sacristy',next:place.scene,timeCost:1,condition:{kind:'missingDecision',id:'request-permission'}})
  return [place.scene, {title:place.title,text:place.text,choices}]
}))

export const silentBell: Story = {
  start: 'opening',
  scenes: {
    ...places,
    ...Object.assign({},...abbey.locations.filter(place=>!['bell-tower','gate'].includes(place.id)).map(place=>encounterScenes(characters,place.id,place.scene))),
    opening: {
      title: 'The Silent Bell',
      text: 'The monastery bell has not sounded. Beyond the cloister, a solitary candle burns in the chapel. Something is amiss.',
      choices: [
        { id: 'pray', label: 'Kneel and pray', timeCost: 1, next: 'prayer', effects: [{ kind: 'grace', delta: 1 }, { kind: 'interior', act: 'devotion' }] },
        inspect,
        { id: 'question', label: 'Question the sacristan', timeCost: 1, next: 'question' },
      ],
    },
    prayer: { title: 'A Moment of Devotion', text: 'You kneel before the altar. For a moment, the weight of uncertainty gives way to silence.', choices: [inspect, leave] },
    inspect: { title: 'An Unsettling Discovery', text: 'Beside the bell rope lies a fragment of torn parchment. Its edges are stained with wax. You take the fragment with you.', choices: [leave] },
    question: { title: 'The Sacristan', text: 'The sacristan lowers his gaze. “Brother, there are matters better left undisturbed.”', choices: [inspect, leave, { id: 'accuse', label: 'Accuse him of lying despite having no proof', next: 'accusation', timeCost: 1, effects: [{kind:'interior',act:'temptation'},{kind:'interior',act:'consent'}] }, { id: 'restrain', label: 'Resist the urge to accuse him without proof', next: 'restraint', timeCost: 1, effects: [{kind:'interior',act:'temptation'},{kind:'interior',act:'resistance'},{kind:'interior',act:'prudence'}] }] },
    accusation: { title: 'A Rash Accusation', text: 'Your words outrun your knowledge. The sacristan recoils. You know you have spoken without proof.', choices: [{id:'retract',label:'Retract the accusation and apologize',next:'retraction',timeCost:1,effects:[{kind:'interior',act:'repentance'}]}, leave] },
    restraint: { title: 'Measured Silence', text: 'You withhold your accusation. Reluctance to speak is not proof of wrongdoing.', choices: [inspect, leave] },
    retraction: { title: 'Words Withdrawn', text: 'You withdraw your accusation and apologize. The hurt cannot simply be undone, but you resolve to proceed with greater care.', choices: [inspect, leave] },
    ending: { title: 'The Investigation Begins', text: 'You leave the chapel, knowing that its silence conceals something.', evidenceText: { evidence: 'torn-parchment', text: 'The parchment may hold the first answer. Your investigation has begun.' }, choices: explore('cloister','loc-cloister') },
  },
}
