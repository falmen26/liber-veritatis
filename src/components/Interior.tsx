import { reflection } from '../engine/interior.ts'
import type { InteriorState, SpiritualAct } from '../engine/interior.ts'

const labels: Record<SpiritualAct, string> = {
  devotion: 'A moment of prayer',
  prudence: 'A deliberate act of restraint',
  temptation: 'A temptation encountered',
  resistance: 'A temptation resisted',
  consent: 'A deliberate consent to wrongdoing',
  repentance: 'A resolve to turn away from wrongdoing',
}

export default function Interior({ state }: { state: InteriorState }) {
  return (
    <section className="interior" aria-labelledby="interior-title">
      <h3 id="interior-title">Examination of conscience</h3>
      <p>{reflection(state)}</p>
      <h4>Interior recollections</h4>
      {state.acts.length === 0 ? <p>No recollections recorded.</p> : <ol>{state.acts.map((act, index) => <li key={index}>{labels[act]}</li>)}</ol>}
      <p className="interior-note">These recollections describe authored choices, not the state of your soul. Divine grace is neither scored nor spent.</p>
    </section>
  )
}
