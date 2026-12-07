import type { Choice, Story } from '../engine/narrative.ts'

const inspect: Choice = { id: 'inspect', label: 'Examine the bell rope', timeCost: 2, next: 'inspect', condition: { kind: 'missingEvidence', evidence: 'torn-parchment' }, effects: [{ kind: 'evidence', evidence: 'torn-parchment' }, { kind: 'item', id: 'torn-parchment', delta: 1 }] }
const leave: Choice = { id: 'leave', label: 'Leave the chapel', timeCost: 1, next: 'ending' }

export const silentBell: Story = {
  start: 'opening',
  scenes: {
    opening: {
      title: 'The Silent Bell',
      text: 'The monastery bell has not sounded. Beyond the cloister, a solitary candle burns in the chapel. Something is amiss.',
      choices: [
        { id: 'pray', label: 'Kneel and pray', timeCost: 1, next: 'prayer', effects: [{ kind: 'grace', delta: 1 }] },
        inspect,
        { id: 'question', label: 'Question the sacristan', timeCost: 1, next: 'question' },
      ],
    },
    prayer: { title: 'A Moment of Devotion', text: 'You kneel before the altar. For a moment, the weight of uncertainty gives way to silence.', choices: [inspect, leave] },
    inspect: { title: 'An Unsettling Discovery', text: 'Beside the bell rope lies a fragment of torn parchment. Its edges are stained with wax. You take the fragment with you.', choices: [leave] },
    question: { title: 'The Sacristan', text: 'The sacristan lowers his gaze. “Brother, there are matters better left undisturbed.”', choices: [inspect, leave] },
    ending: { title: 'The Investigation Begins', text: 'You leave the chapel, knowing that its silence conceals something.', evidenceText: { evidence: 'torn-parchment', text: 'The parchment may hold the first answer. Your investigation has begun.' }, choices: [] },
  },
}
